import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Layout from '../../components/admin/Layout';
import { newsAPI, companiesAPI, investorsAPI } from '../../services/api';
import Toast from '../../components/Toast';
import ConfirmDialog from '../../components/ConfirmDialog';
import { TableSkeleton } from '../../components/Skeletons';

const NewsAdmin = () => {
  const [news, setNews] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [investors, setInvestors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, newsId: null });
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    company_id: '',
    link: '',
    assigned_users: []
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [newsData, companiesData, investorsData] = await Promise.all([
        newsAPI.getAll(),
        companiesAPI.getAll(),
        investorsAPI.getAll()
      ]);
      
      setNews(newsData || []);
      setCompanies(Array.isArray(companiesData) ? companiesData : companiesData?.companies || []);
      setInvestors(Array.isArray(investorsData) ? investorsData : investorsData?.investors || []);
    } catch (error) {
      setToast({ message: `Failed to load data: ${error.message}`, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        const updated = await newsAPI.update(editingId, formData);
        setNews(prev => prev.map(item => item.id === editingId ? updated : item));
        setToast({ message: 'News updated successfully', type: 'success' });
      } else {
        const created = await newsAPI.create(formData);
        setNews(prev => [created, ...prev]);
        setToast({ message: 'News created successfully', type: 'success' });
      }
      resetForm();
    } catch (error) {
      setToast({ message: `Failed to save news: ${error.message}`, type: 'error' });
    }
  };

  const handleEdit = (newsItem) => {
    setFormData({
      title: newsItem.title,
      content: newsItem.content,
      company_id: newsItem.company_id || '',
      link: newsItem.link || '',
      assigned_users: newsItem.assigned_users || []
    });
    setEditingId(newsItem.id);
  };

  const handleDelete = async (id) => {
    try {
      await newsAPI.delete(id);
      setNews(prev => prev.filter(item => item.id !== id));
      setToast({ message: 'News deleted successfully', type: 'success' });
      setConfirmDialog({ isOpen: false, newsId: null });
    } catch (error) {
      setToast({ message: `Failed to delete news: ${error.message}`, type: 'error' });
    }
  };

  const resetForm = () => {
    setFormData({ title: '', content: '', company_id: '', link: '', assigned_users: [] });
    setEditingId(null);
  };

  const toggleUserAssignment = (userId) => {
    setFormData(prev => ({
      ...prev,
      assigned_users: prev.assigned_users.includes(userId)
        ? prev.assigned_users.filter(id => id !== userId)
        : [...prev.assigned_users, userId]
    }));
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <Layout>
      <div className="text-gray-900 dark:text-white">
        {/* Add/Edit News Form */}
        <div className="bg-white dark:bg-[#232323] rounded-xl p-6 mb-6">
          <h2 className="text-xl font-semibold text-[#D6A354] mb-4">
            {editingId ? 'Edit News' : 'Add News'}
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="rounded-md p-3 bg-white dark:bg-black text-black dark:text-white border border-gray-300 dark:border-gray-700"
                placeholder="News Title"
                required
              />
              <select
                value={formData.company_id}
                onChange={(e) => setFormData({ ...formData, company_id: e.target.value })}
                className="rounded-md p-3 bg-white dark:bg-black text-black dark:text-white border border-gray-300 dark:border-gray-700"
              >
                <option value="">Select Company (Optional)</option>
                {companies.map(company => (
                  <option key={company.id} value={company.id}>{company.name}</option>
                ))}
              </select>
            </div>
            <textarea
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              className="w-full rounded-md p-3 bg-white dark:bg-black text-black dark:text-white border border-gray-300 dark:border-gray-700 mb-4"
              placeholder="News Content"
              rows={4}
              required
            />
            <input
              type="url"
              value={formData.link}
              onChange={(e) => setFormData({ ...formData, link: e.target.value })}
              className="w-full rounded-md p-3 bg-white dark:bg-black text-black dark:text-white border border-gray-300 dark:border-gray-700 mb-4"
              placeholder="News Link (Optional)"
            />
            
            {/* User Assignment */}
            <div className="mb-4">
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Assign to Users:</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-40 overflow-y-auto">
                {investors.map(investor => (
                  <label key={investor.id} className="flex items-center gap-2 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
                    <input
                      type="checkbox"
                      checked={formData.assigned_users.includes(investor.id)}
                      onChange={() => toggleUserAssignment(investor.id)}
                      className="rounded"
                    />
                    <span className="text-sm">{investor.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="bg-[#D6A354] text-black font-semibold px-6 py-2 rounded-md hover:scale-105 transition"
              >
                {editingId ? 'Update' : 'Create'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-gray-500 text-white px-6 py-2 rounded-md hover:scale-105 transition"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* News List */}
        <div className="bg-gradient-to-b from-white to-[#F8F8F8] dark:from-[#121212] dark:to-black rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
          <h2 className="text-xl font-semibold text-[#BD984D] mb-4">All News</h2>
          
          {loading ? (
            <TableSkeleton rows={3} />
          ) : news.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No news found</div>
          ) : (
            <div className="space-y-4">
              {news.map(newsItem => (
                <motion.div
                  key={newsItem.id}
                  className="bg-white dark:bg-black p-4 rounded-xl border border-gray-200 dark:border-gray-700"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{newsItem.title}</h3>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(newsItem)}
                        className="border border-[#BD984D] text-[#BD984D] px-3 py-1 rounded-lg hover:bg-[#BD984D] hover:text-black transition text-sm"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => setConfirmDialog({ isOpen: true, newsId: newsItem.id })}
                        className="border border-red-400 text-red-400 px-3 py-1 rounded-lg hover:bg-red-400 hover:text-white transition text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <p className="text-gray-600 dark:text-gray-400 mb-2">{newsItem.content}</p>
                  {newsItem.link && (
                    <a 
                      href={newsItem.link} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-500 hover:text-blue-700 text-sm mb-2 block"
                    >
                      Read more →
                    </a>
                  )}
                  <div className="flex justify-between items-center text-sm text-gray-500">
                    <span>
                      {newsItem.companies?.name && `Company: ${newsItem.companies.name}`}
                    </span>
                    <span>
                      Assigned to: {newsItem.assigned_users?.length || 0} users
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
      
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        title="Delete News"
        message="Are you sure you want to delete this news item?"
        onConfirm={() => handleDelete(confirmDialog.newsId)}
        onCancel={() => setConfirmDialog({ isOpen: false, newsId: null })}
      />
    </Layout>
  );
};

export default NewsAdmin;