import React, { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import Layout from "../../components/admin/Layout.jsx";
import { documentsAPI, profilesAPI } from "../../services/api.js";
import Toast from "../../components/Toast.jsx";
import ConfirmDialog from "../../components/ConfirmDialog.jsx";
import { DocumentListSkeleton } from "../../components/Skeletons";
import { downloadDocument } from "../../utils/downloadDocument";

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const documentTabs = [
  "All Documents",
  "Signed Agreements",
  "Taxes",
  "Annual Statements",
];

const recentUploads = [
  { name: "Investment", category: "cashflow", type: ".xlsx", size: "50kb" },
  {
    name: "Investor Meeting",
    category: "Minutes",
    type: ".docx",
    size: "33kb",
  },
  {
    name: "Serial 1 Project",
    category: "Proposals",
    type: ".ppt",
    size: "5mb",
  },
];

const documentsTabsContent = [
  // All Documents
  [
    {
      description: "Investment",
      category: "signed agreements",
      type: ".xlsx",
      time: "12:30 AM",
      date: "28 Jan 2025",
      size: "50kb",
    },
    {
      description: "Investor meeting minutes",
      category: "Minutes",
      type: ".docx",
      time: "10:40 PM",
      date: "25 Jan 2025",
      size: "33kb",
    },
    {
      description: "Serial 1 Project Proposal",
      category: "Proposals",
      type: ".ppt",
      time: "10:40 PM",
      date: "20 Jan 2025",
      size: "5mb",
    },
    {
      description: "Year Budget",
      category: "Taxes",
      type: ".csv",
      time: "03:29 PM",
      date: "15 Jan 2025",
      size: "2mb",
    },
    {
      description: "Einride new model",
      category: "Images",
      type: ".jpg",
      time: "10:40 PM",
      date: "14 Jan 2025",
      size: "3.6mb",
    },
  ],
  // Signed Agreements
  [
    {
      description: "Investment Contract",
      category: "signed agreements",
      type: ".pdf",
      time: "09:00 AM",
      date: "10 Jan 2025",
      size: "1.2mb",
    },
    {
      // Signed Agreements
      description: "Partnership Agreement",
      category: "signed agreements",
      type: ".docx",
      time: "02:15 PM",
      date: "12 Jan 2025",
      size: "800kb",
    },
  ],
  // Taxes
  [
    {
      description: "Year Budget",
      category: "Taxes",
      type: ".csv",
      time: "03:29 PM",
      date: "15 Jan 2025",
      size: "2mb",
    },
    {
      description: "Quarterly Tax Statement",
      category: "Taxes",
      type: ".xlsx",
      time: "11:00 AM",
      date: "05 Feb 2025",
      size: "1.5mb",
    },
  ],
  // Annual Statements
  [
    {
      description: "Annual Financial Statement",
      category: "Annual Statements",
      type: ".pdf",
      time: "04:00 PM",
      date: "30 Jan 2025",
      size: "2.8mb",
    },
    {
      description: "Audit Report",
      category: "Annual Statements",
      type: ".docx",
      time: "01:30 PM",
      date: "28 Jan 2025",
      size: "1mb",
    },
  ],
];

function AdminDocuments() {
  const navigate = useNavigate();
  const [profilePicture, setProfilePicture] = useState(
    localStorage.getItem("adminProfilePicture") || null
  );
  const [activeTab, setActiveTab] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [formData, setFormData] = useState({
    description: '',
    category: '',
    tab: ''
  });
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [recentDocs, setRecentDocs] = useState([]);
  const [allDocs, setAllDocs] = useState([]);
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [options, setOptions] = useState({ categories: [], types: [], tabs: [] });
  const [toast, setToast] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, docId: null });

  const [investors, setInvestors] = useState([]);

  // Upload-time assignment controls
  const [assignToAllOnUpload, setAssignToAllOnUpload] = useState(false);
  const [selectedInvestorIdsOnUpload, setSelectedInvestorIdsOnUpload] = useState([]);

  // Existing-doc assignment modal
  const [assignmentModal, setAssignmentModal] = useState({
    isOpen: false,
    doc: null,
    loading: false,
    assignToAll: false,
    investorIds: [],
  });

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("cachedUser");
    navigate("/");
  };

  const handleDownload = async (doc) => {
    try {
      await downloadDocument({
        id: doc?.id,
        fileUrl: doc?.file_url,
        fallbackName: doc?.description,
      });
    } catch (err) {
      console.error('Download failed:', err);
      setToast({ message: err?.message || 'Download failed. Please try again.', type: 'error' });
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return alert('Please select a file');

    setUploading(true);
    const uploadData = new FormData();
    uploadData.append('file', file);
    uploadData.append('description', formData.description);
    uploadData.append('category', formData.category);
    uploadData.append('size', file.size);
    uploadData.append('tab', formData.tab);
    uploadData.append('assignToAll', String(assignToAllOnUpload));
    if (!assignToAllOnUpload && selectedInvestorIdsOnUpload.length > 0) {
      uploadData.append('investorIds', selectedInvestorIdsOnUpload.join(','));
    }
    
    const token = localStorage.getItem('accessToken');
    console.log('Uploading:', {
      description: formData.description,
      category: formData.category,
      type: formData.type,
      fileName: file.name
    });

    try {
      const response = await fetch(`${API_URL}/documents/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token || ''}`
        },
        body: uploadData
      });

      if (response.ok) {
        const result = await response.json();
        const newDoc = result;
        // Add to state immediately
        setAllDocs(prev => [newDoc, ...prev]);
        setRecentDocs(prev => [newDoc, ...prev].slice(0, 3));
        setFormData({ description: '', category: '', tab: '' });
        setFile(null);
        setAssignToAllOnUpload(false);
        setSelectedInvestorIdsOnUpload([]);
        document.querySelector('input[type="file"]').value = '';
        setToast({ message: 'Document uploaded successfully', type: 'success' });
      } else {
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          const result = await response.json();
          setToast({ message: `Upload failed: ${result.error || 'Unknown error'}`, type: 'error' });
        } else {
          setToast({ message: `Upload failed: Server error (${response.status})`, type: 'error' });
        }
      }
    } catch (error) {
      console.error('Upload error:', error);
      setToast({ message: `Upload failed: ${error.message}`, type: 'error' });
    } finally {
      setUploading(false);
    }
  };

  const fetchInvestors = async () => {
    try {
      // We need profile UUIDs here, because assignments are keyed by profiles.id (auth user id).
      const profiles = await profilesAPI.getAll();
      const investorsOnly = (profiles || []).filter((p) => (p?.role || '').toLowerCase() === 'investor');
      setInvestors(investorsOnly);
    } catch (e) {
      console.error('Error fetching investors:', e);
      setInvestors([]);
      setToast({ message: `Failed to load investors: ${e.message || e}`, type: 'error' });
    }
  };

  const openAssignModal = async (doc) => {
    setAssignmentModal({
      isOpen: true,
      doc,
      loading: true,
      assignToAll: false,
      investorIds: [],
    });

    try {
      const current = await documentsAPI.getAssignments(doc.id);
      setAssignmentModal((prev) => ({
        ...prev,
        loading: false,
        assignToAll: !!current?.assignToAll,
        investorIds: Array.isArray(current?.investorIds) ? current.investorIds : [],
      }));
    } catch (e) {
      console.error('Failed to load assignments:', e);
      setAssignmentModal((prev) => ({ ...prev, loading: false }));
      setToast({ message: `Failed to load assignments: ${e.message}`, type: 'error' });
    }
  };

  const saveAssignments = async () => {
    const doc = assignmentModal.doc;
    if (!doc?.id) return;

    try {
      setAssignmentModal((prev) => ({ ...prev, loading: true }));
      await documentsAPI.setAssignments(doc.id, {
        assignToAll: assignmentModal.assignToAll,
        investorIds: assignmentModal.investorIds,
      });
      setToast({ message: 'Assignments updated successfully', type: 'success' });
      setAssignmentModal({ isOpen: false, doc: null, loading: false, assignToAll: false, investorIds: [] });
    } catch (e) {
      console.error('Failed to save assignments:', e);
      setToast({ message: `Failed to save assignments: ${e.message}`, type: 'error' });
      setAssignmentModal((prev) => ({ ...prev, loading: false }));
    }
  };

  const fetchRecentDocuments = async () => {
    try {
      // Admin view: fetch all documents including soft-deleted ones,
      // then filter in the UI based on includeDeleted flag.
      const docs = await documentsAPI.getAll({ includeDeleted: true }) || [];
      setAllDocs(docs);
      setRecentDocs(docs.filter(d => !d.deleted).slice(0, 3));
    } catch (error) {
      console.error('Error fetching documents:', error);
    }
  };

  const deleteDocument = async (id) => {
    try {
      await documentsAPI.delete(id);
      // Keep in state but mark as deleted so it disappears from
      // normal views but can be seen when includeDeleted is on.
      setAllDocs(prev => prev.map(doc =>
        doc.id === id ? { ...doc, deleted: true, deleted_at: new Date().toISOString() } : doc
      ));
      setRecentDocs(prev => prev.filter(doc => doc.id !== id));
      setConfirmDialog({ isOpen: false, docId: null });
      setToast({ message: 'Document deleted successfully', type: 'success' });
    } catch (error) {
      console.error('Error deleting document:', error);
      setToast({ message: `Failed to delete document: ${error.message}`, type: 'error' });
    }
  };

  const restoreDocument = async (id) => {
    try {
      await documentsAPI.restore(id);
      setAllDocs(prev => prev.map(doc =>
        doc.id === id ? { ...doc, deleted: false, deleted_at: null } : doc
      ));
      setToast({ message: 'Document restored successfully', type: 'success' });
    } catch (error) {
      console.error('Error restoring document:', error);
      setToast({ message: `Failed to restore document: ${error.message}`, type: 'error' });
    }
  };

  const fetchOptions = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch(`${API_URL}/documents/options`, {
        headers: {
          'Authorization': `Bearer ${token || ''}`
        }
      });
      const data = await response.json();
      setOptions(data);
    } catch (error) {
      console.error('Error fetching options:', error);
    }
  };

  React.useEffect(() => {
    fetchRecentDocuments();
    fetchOptions();
    fetchInvestors();
  }, []);

  const visibleDocs = includeDeleted ? allDocs : allDocs.filter(doc => !doc.deleted);

  return (
    <Layout>
      {/* Rely on Layout for background and padding */}
      <div className="w-full text-gray-900 dark:text-white">
        <div className="max-w-7xl mx-auto">
          <div className="w-full max-w-7xl mx-auto overflow-x-hidden">
            {/* Fetch documents from the backend */}
            <div className="flex flex-wrap gap-1 sm:gap-2 md:gap-2 lg:gap-2 mb-2 sm:mb-4 md:mb-6 lg:mb-8 w-full justify-center md:justify-start">
              {/* Add New Document */}
              <section className="bg-white dark:bg-[#232323] rounded-xl p-4 md:p-6 flex-1 min-w-[280px] max-w-[500px] w-full">
                <div>
                  <h2 className="text-lg md:text-xl font-semibold text-[#D6A354] mb-3 md:mb-4">
                    Add New Document
                  </h2>
                  <form onSubmit={handleUpload} className="mb-3 md:mb-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 mb-3">
                      <input
                        type="text"
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        className="rounded-md p-2 bg-white dark:bg-black text-black dark:text-white border border-gray-300 dark:border-gray-700"
                        placeholder="Description"
                        required
                      />
                      <select 
                        value={formData.category}
                        onChange={(e) => setFormData({...formData, category: e.target.value})}
                        className="rounded-md p-2 bg-white dark:bg-black text-black dark:text-white border border-gray-300 dark:border-gray-700"
                        required
                      >
                        <option value="">Select Category</option>
                        {options.categories?.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        )) || []}
                      </select>
                      <select
                        value={formData.tab}
                        onChange={(e) => setFormData({...formData, tab: e.target.value})}
                        className="rounded-md p-2 bg-white dark:bg-black text-black dark:text-white border border-gray-300 dark:border-gray-700 md:col-span-2"
                        required
                      >
                        <option value="">Select Tab</option>
                        {options.tabs?.map(tab => (
                          <option key={tab} value={tab}>{tab}</option>
                        )) || []}
                      </select>
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                      💡 File type will be automatically detected from the uploaded file
                    </div>
                    <input
                      type="file"
                      onChange={(e) => setFile(e.target.files[0])}
                      className="w-full rounded-md p-2 bg-white dark:bg-black text-black dark:text-white border border-gray-300 dark:border-gray-700 mb-3"
                      required
                    />

                    {/* Assignment */}
                    <div className="mb-3 rounded-md border border-gray-200 dark:border-gray-700 p-3 bg-white/60 dark:bg-black/30">
                      <div className="flex items-center gap-2 mb-2">
                        <input
                          id="assignAllUpload"
                          type="checkbox"
                          checked={assignToAllOnUpload}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setAssignToAllOnUpload(checked);
                            if (checked) setSelectedInvestorIdsOnUpload([]);
                          }}
                          className="rounded border-gray-300 text-[#BD984D] focus:ring-[#BD984D]"
                        />
                        <label htmlFor="assignAllUpload" className="text-sm text-gray-700 dark:text-gray-200">
                          Assign to all investors
                        </label>
                      </div>

                      <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                        Or select specific investors (multi-select).
                      </div>

                      <select
                        multiple
                        disabled={assignToAllOnUpload}
                        value={selectedInvestorIdsOnUpload}
                        onChange={(e) => {
                          const ids = Array.from(e.target.selectedOptions).map((o) => o.value);
                          setSelectedInvestorIdsOnUpload(ids);
                        }}
                        className="w-full rounded-md p-2 bg-white dark:bg-black text-black dark:text-white border border-gray-300 dark:border-gray-700 disabled:opacity-60"
                        style={{ minHeight: 110 }}
                      >
                        {investors.length === 0 ? (
                          <option value="" disabled>
                            No investors found
                          </option>
                        ) : (
                          investors.map((inv) => (
                            <option key={inv.id} value={inv.id}>
                              {inv.name || inv.full_name || inv.email || inv.id}
                            </option>
                          ))
                        )}
                      </select>
                    </div>
                    <button 
                      type="submit"
                      disabled={uploading}
                      className="bg-[#D6A354] text-black font-semibold px-4 md:px-6 py-2 rounded-md shadow hover:scale-105 transition disabled:opacity-50"
                    >
                      {uploading ? 'Uploading...' : 'Upload'}
                    </button>
                  </form>
                </div>
              </section>
              {/* Recent uploads */}
              <section className="bg-white dark:bg-[#232323] rounded-xl p-4 md:p-6 flex-1 min-h-[260px] md:min-h-[340px] min-w-[280px] max-w-[500px] w-full">
                <h2 className="text-lg md:text-xl font-semibold text-[#D6A354] mb-3 md:mb-4">
                  Recent uploads
                </h2>
                {/* Display recent uploads */}
                <ul className="text-[#D6A354]">
                  {recentDocs.length > 0 ? recentDocs.map((doc, idx) => (
                    <li
                      key={idx}
                      className="mb-3 md:mb-4 flex flex-col md:flex-row justify-between items-start md:items-center"
                    >
                      <div>
                        <span className="font-semibold hover:underline cursor-pointer">
                          {doc.description}
                        </span>
                        <div className="text-gray-900 dark:text-white text-xs">{doc.category}</div>
                      </div>
                      <div className="flex gap-2 text-gray-900 dark:text-white text-xs mt-2 md:mt-0">
                        <span>{doc.type}</span>
                        <span>{doc.size ? Math.round(doc.size/1024) + 'KB' : 'N/A'}</span>
                      </div>
                    </li>
                  )) : (
                    <li className="text-gray-500 text-sm">No recent uploads</li>
                  )}
                </ul>
              </section>
            </div>
            {/* Documents List */}
            <motion.section
              className="bg-gradient-to-b from-white to-[#F8F8F8] dark:from-[#121212] dark:to-black rounded-2xl p-4 md:p-6 border border-gray-200 dark:border-gray-800 shadow-sm w-full overflow-x-auto"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.12 }}
            >
              {/* Tabs - match Settings/Documents style for consistency */}
              <div className="w-full mb-3 md:mb-4 border-b border-[#E0E0E0] dark:border-gray-800 pb-2" style={{ scrollbarWidth: 'thin' }}>
                <div className="flex flex-wrap items-center justify-between gap-2 md:gap-4 px-2 md:px-4">
                  <div className="flex flex-wrap justify-center gap-2 md:gap-4">
                    {documentTabs.map((tab, idx) => (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(idx)}
                        className={`px-4 md:px-6 py-2 md:py-3 whitespace-nowrap transition-colors duration-200 text-sm md:text-base ${
                          activeTab === idx
                            ? 'text-[#2C2C2C] dark:text-white bg-[#F0F0F0] dark:bg-[#2a2a2a] border-b-2 border-[#BD984D] font-medium'
                            : 'text-[#666666] dark:text-gray-400 hover:bg-[#F5F5F5] dark:hover:bg-gray-800'
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 text-xs md:text-sm">
                    <label className="flex items-center gap-1 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-[#BD984D] focus:ring-[#BD984D]"
                        checked={includeDeleted}
                        onChange={(e) => setIncludeDeleted(e.target.checked)}
                      />
                      <span className="text-gray-600 dark:text-gray-300">Include deleted</span>
                    </label>
                  </div>
                </div>
              </div>
              {/* Desktop Table */}
              <div className="hidden xl:block overflow-x-auto max-h-[340px] w-full">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-[#D6A354]">
                      {/* Use brand gold across the app */}
                      <style>{``}</style>
                    </tr>
                    <tr className="text-[#BD984D]">
                      <th className="py-2">Description</th>
                      <th className="py-2">Category</th>
                      <th className="py-2">Type</th>
                      <th className="py-2">Time</th>
                      <th className="py-2">Date</th>
                      <th className="py-2">Size</th>
                      <th className="py-2">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleDocs.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((doc, idx) => {
                      const isDeleted = !!doc.deleted;
                      return (
                      <tr
                        key={doc.id || idx}
                        className={`text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 hover:bg-gray-100/70 dark:hover:bg-black/30 transition ${
                          isDeleted ? 'opacity-60 line-through' : ''
                        }`}
                      >
                        <td className="py-2 flex items-center gap-2">
                          <span className="bg-[#F0F0F0] dark:bg-[#232323] p-2 rounded-full border border-[#E0E0E0] dark:border-gray-700">
                            <svg
                              width="18"
                              height="18"
                              fill="#BD984D"
                              viewBox="0 0 24 24"
                            >
                              <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm1 15h-2v-2h2Zm0-4h-2V7h2Z" />
                            </svg>
                          </span>
                          <span className="text-xs flex items-center gap-1">
                            {doc.description}
                            {isDeleted && (
                              <span className="ml-1 inline-flex items-center px-1.5 py-0.5 rounded-full bg-red-100 text-red-600 text-[10px] font-semibold">
                                Deleted
                              </span>
                            )}
                          </span>
                        </td>
                        <td className="py-2">{doc.category}</td>
                        <td className="py-2">{doc.type}</td>
                        <td className="py-2">{doc.time_uploaded}</td>
                        <td className="py-2">{doc.date_uploaded || (doc.created_at ? new Date(doc.created_at).toLocaleDateString() : 'N/A')}</td>
                        <td className="py-2">{doc.size ? Math.round(doc.size/1024) + 'KB' : 'N/A'}</td>
                        <td className="py-2">
                          <div className="flex flex-wrap gap-2">
                            <button
                              onClick={() => handleDownload(doc)}
                              disabled={!doc.file_url}
                              className="border border-[#BD984D] text-[#BD984D] px-4 py-1 rounded-full hover:bg-[#BD984D] hover:text-black transition disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              Download
                            </button>
                            <button
                              onClick={() => openAssignModal(doc)}
                              className="border border-blue-500 text-blue-500 px-4 py-1 rounded-full hover:bg-blue-500 hover:text-white transition"
                            >
                              Assign
                            </button>
                            {isDeleted ? (
                              <button
                                onClick={() => restoreDocument(doc.id)}
                                className="border border-green-500 text-green-500 px-4 py-1 rounded-full hover:bg-green-500 hover:text-white transition"
                              >
                                Undo delete
                              </button>
                            ) : (
                              <button 
                                onClick={() => setConfirmDialog({ isOpen: true, docId: doc.id })}
                                className="border border-red-500 text-red-500 px-4 py-1 rounded-full hover:bg-red-500 hover:text-white transition"
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );})}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="xl:hidden space-y-1 sm:space-y-2 md:space-y-3 max-h-[160px] sm:max-h-[200px] md:max-h-[260px] overflow-y-auto">
                {visibleDocs.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((doc, idx) => {
                  const isDeleted = !!doc.deleted;
                  return (
                  <div
                    key={doc.id || idx}
                    className="bg-gradient-to-b from-white to-[#F8F8F8] dark:from-[#121212] dark:to-black p-4 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm hover:border-[#BD984D] transition"
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <span className="bg-gray-200 dark:bg-[#232323] p-2 rounded-full flex-shrink-0">
                        <svg
                          width="16"
                          height="16"
                          fill="#BD984D"
                          viewBox="0 0 24 24"
                        >
                          <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm1 15h-2v-2h2Zm0-4h-2V7h2Z" />
                        </svg>
                      </span>
                      <div className="flex-1">
                        <h4 className="text-gray-900 dark:text-white font-medium text-sm mb-1">
                          <span className={isDeleted ? 'line-through opacity-70' : ''}>{doc.description}</span>
                        </h4>
                        <p className="text-[#BD984D] text-xs flex items-center gap-1">
                          {doc.category}
                          {isDeleted && (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded-full bg-red-100 text-red-600 text-[10px] font-semibold">
                              Deleted
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-0.5 sm:gap-1 md:gap-2 text-xs mb-1 sm:mb-2 md:mb-3">
                      <div>
                        <span className="text-gray-400">Type:</span>
                        <span className="text-gray-900 dark:text-white ml-1">{doc.type}</span>
                      </div>
                      <div>
                        <span className="text-gray-400">Size:</span>
                        <span className="text-gray-900 dark:text-white ml-1">{doc.size ? Math.round(doc.size/1024) + 'KB' : 'N/A'}</span>
                      </div>
                      <div>
                        <span className="text-gray-400">Time:</span>
                        <span className="text-gray-900 dark:text-white ml-1">{doc.time_uploaded}</span>
                      </div>
                      <div>
                        <span className="text-gray-400">Date:</span>
                        <span className="text-gray-900 dark:text-white ml-1">{doc.date_uploaded || (doc.created_at ? new Date(doc.created_at).toLocaleDateString() : 'N/A')}</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => handleDownload(doc)}
                        disabled={!doc.file_url}
                        className="border border-[#BD984D] text-[#BD984D] px-2 sm:px-3 py-0.5 sm:py-1 rounded-full hover:bg-[#BD984D] hover:text-black transition text-xs disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Download
                      </button>
                      <button
                        onClick={() => openAssignModal(doc)}
                        className="border border-blue-400 text-blue-400 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full hover:bg-blue-400 hover:text-white transition text-xs"
                      >
                        Assign
                      </button>
                      {isDeleted ? (
                        <button 
                          onClick={() => restoreDocument(doc.id)}
                          className="border border-green-400 text-green-400 px-1 sm:px-2 md:px-3 py-0.5 sm:py-1 rounded-full hover:bg-green-400 hover:text-white transition text-xs"
                        >
                          Undo delete
                        </button>
                      ) : (
                        <button 
                          onClick={() => setConfirmDialog({ isOpen: true, docId: doc.id })}
                          className="border border-red-400 text-red-400 px-1 sm:px-2 md:px-3 py-0.5 sm:py-1 rounded-full hover:bg-red-400 hover:text-white transition text-xs"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                );})}
              </div>
              {/* Pagination */}
              <div className="flex flex-wrap justify-center sm:justify-end items-center mt-1 sm:mt-2 md:mt-3 lg:mt-4 gap-0.5 sm:gap-2 md:gap-2">
                <button
                  className={`px-2 py-1 ${currentPage === 1 ? 'text-gray-400 cursor-not-allowed' : 'text-[#BD984D] hover:bg-[#BD984D] hover:text-black'} transition`}
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(currentPage - 1)}
                >
                  &lt; Previous
                </button>
                {Array.from({ length: Math.ceil(allDocs.length / itemsPerPage) }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    className={`px-1 sm:px-2 md:px-3 py-1 rounded transition ${
                      currentPage === page
                        ? "bg-[#BD984D] text-black font-bold"
                        : "bg-gray-200 dark:bg-[#232323] text-[#BD984D] hover:bg-[#BD984D] hover:text-black"
                    }`}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </button>
                ))}
                <button
                  className={`px-2 py-1 ${currentPage >= Math.ceil(allDocs.length / itemsPerPage) ? 'text-gray-400 cursor-not-allowed' : 'text-[#BD984D] hover:bg-[#BD984D] hover:text-black'} transition`}
                  disabled={currentPage >= Math.ceil(visibleDocs.length / itemsPerPage)}
                  onClick={() => setCurrentPage(currentPage + 1)}
                >
                  Next &gt;
                </button>
              </div>
            </motion.section>
          </div>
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
        title="Delete Document"
        message="Are you sure you want to delete this document? This action cannot be undone."
        onConfirm={() => deleteDocument(confirmDialog.docId)}
        onCancel={() => setConfirmDialog({ isOpen: false, docId: null })}
      />

      {/* Assignments Modal */}
      {assignmentModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-xl rounded-xl bg-white dark:bg-[#141414] border border-gray-200 dark:border-gray-700 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-[#BD984D]">Assign Document</h3>
                <div className="text-sm text-gray-600 dark:text-gray-300">
                  {assignmentModal.doc?.description || `Document ${assignmentModal.doc?.id}`}
                </div>
              </div>
              <button
                onClick={() => setAssignmentModal({ isOpen: false, doc: null, loading: false, assignToAll: false, investorIds: [] })}
                className="text-gray-500 hover:text-gray-800 dark:hover:text-white"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <label className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
                <input
                  type="checkbox"
                  checked={assignmentModal.assignToAll}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setAssignmentModal((prev) => ({
                      ...prev,
                      assignToAll: checked,
                      investorIds: checked ? [] : prev.investorIds,
                    }));
                  }}
                  className="rounded border-gray-300 text-[#BD984D] focus:ring-[#BD984D]"
                />
                Assign to all investors
              </label>

              <div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                  Or select specific investors (multi-select).
                </div>
                <select
                  multiple
                  disabled={assignmentModal.assignToAll || assignmentModal.loading}
                  value={assignmentModal.investorIds}
                  onChange={(e) => {
                    const ids = Array.from(e.target.selectedOptions).map((o) => o.value);
                    setAssignmentModal((prev) => ({ ...prev, investorIds: ids }));
                  }}
                  className="w-full rounded-md p-2 bg-white dark:bg-black text-black dark:text-white border border-gray-300 dark:border-gray-700 disabled:opacity-60"
                  style={{ minHeight: 160 }}
                >
                  {investors.length === 0 ? (
                    <option value="" disabled>
                      No investors found
                    </option>
                  ) : (
                    investors.map((inv) => (
                      <option key={inv.id} value={inv.id}>
                        {inv.name || inv.full_name || inv.email || inv.id}
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setAssignmentModal({ isOpen: false, doc: null, loading: false, assignToAll: false, investorIds: [] })}
                className="px-4 py-2 rounded-md border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-black/20"
                disabled={assignmentModal.loading}
              >
                Cancel
              </button>
              <button
                onClick={saveAssignments}
                className="px-4 py-2 rounded-md bg-[#BD984D] text-black font-semibold hover:bg-[#BD984D]/90 disabled:opacity-60"
                disabled={assignmentModal.loading}
              >
                {assignmentModal.loading ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}

export default AdminDocuments;
