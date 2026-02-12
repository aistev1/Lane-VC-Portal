import { useEffect, useState } from 'react';
import { companiesAPI } from '../services/api';
import Toast from './Toast';

const CompaniesCRUD = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', valuation: '' });
  const [toast, setToast] = useState(null);
  const [viewDialog, setViewDialog] = useState({ isOpen: false, company: null, investors: [], loading: false });

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      const data = await companiesAPI.getAll();
      const list = Array.isArray(data) ? data : data || [];
      setCompanies(list);
    } catch (err) {
      setToast({ message: 'Failed to load companies', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCompanies(); }, []);

  const openCreate = () => { setEditing(null); setForm({ name: '', valuation: '' }); };
  const openEdit = (c) => { setEditing(c.id); setForm({ name: c.name || '', valuation: c.valuation || 0 }); };

  const saveCompany = async () => {
    try {
      if (!form.name.trim()) return setToast({ message: 'Name required', type: 'error' });
      if (editing) {
        const updated = await companiesAPI.update(editing, { name: form.name, valuation: Number(form.valuation || 0) });
        setCompanies((prev) => prev.map(p => p.id === editing ? updated : p));
        setToast({ message: 'Company updated', type: 'success' });
      } else {
        const created = await companiesAPI.create({ name: form.name, valuation: Number(form.valuation || 0) });
        setCompanies((prev) => [created, ...prev]);
        setToast({ message: 'Company created', type: 'success' });
      }
      setForm({ name: '', valuation: '' });
      setEditing(null);
    } catch (err) {
      setToast({ message: 'Failed to save company', type: 'error' });
    }
  };

  const deleteCompany = async (id) => {
    if (!confirm('Delete this company?')) return;
    try {
      await companiesAPI.delete(id);
      setCompanies((prev) => prev.filter(c => c.id !== id));
      setToast({ message: 'Company deleted', type: 'success' });
    } catch (err) {
      setToast({ message: 'Failed to delete company', type: 'error' });
    }
  };

  const viewInvestors = async (company) => {
    setViewDialog({ isOpen: true, company, investors: [], loading: true });
    try {
      const res = await companiesAPI.getInvestorsForCompany(company.id);
      // Normalize response shapes: backend may return { company, investors } or an array
      let investorsList = [];
      let companyInfo = res.company || company;

      if (Array.isArray(res)) {
        investorsList = res;
      } else if (res.investors) {
        investorsList = res.investors;
      } else if (res.data && Array.isArray(res.data)) {
        investorsList = res.data;
      } else if (res.investors_list && Array.isArray(res.investors_list)) {
        investorsList = res.investors_list;
      } else if (res && typeof res === 'object') {
        investorsList = res.investors || res.items || [];
      }

      // Normalize each investor item to expected shape used by the modal
      const normalized = (investorsList || []).map((it) => {
        if (it && it.investor) return it;
        return {
          investor: { id: it.id || it.investor_id, name: it.name || it.fullName || it.investorName || '', email: it.email || it.investorEmail || '' },
          totalInvested: it.totalInvested || it.amount_invested || it.investedAmount || 0,
          investments: it.investments || [],
          currentCompanyValuation: it.currentCompanyValuation || company.valuation || 0,
        };
      });

      setViewDialog({ isOpen: true, company: companyInfo, investors: normalized, loading: false });
    } catch (err) {
      setViewDialog({ isOpen: true, company, investors: [], loading: false });
      const msg = err?.message || 'Failed to load investors for this company';
      setToast({ message: msg, type: 'error' });
      console.error('Error loading investors for company:', err);
    }
  };

  return (
    <div className="w-full text-gray-900 dark:text-white">
      <div className="bg-white dark:bg-[#232323] rounded-xl p-4 md:p-6 mb-6">
        <h2 className="text-lg md:text-xl font-semibold text-[#D6A354] mb-4">Portfolio Companies</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input type="text" placeholder="Company name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="p-2 rounded" />
          <input type="number" placeholder="Current valuation ($)" value={form.valuation} onChange={e => setForm({...form, valuation: e.target.value})} className="p-2 rounded" />
          <div className="flex gap-2">
            <button onClick={saveCompany} className="bg-[#D6A354] px-4 py-2 rounded">{editing ? 'Update' : 'Create'}</button>
            <button onClick={openCreate} className="bg-gray-500 text-white px-4 py-2 rounded">Reset</button>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-b from-white to-[#F8F8F8] dark:from-[#121212] dark:to-black rounded-2xl p-4 md:p-6 border border-gray-200 dark:border-gray-800 shadow-sm">
        <h2 className="text-lg md:text-xl font-semibold text-[#BD984D] mb-4">All Companies</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-[#BD984D]">
                <th className="py-2">Name</th>
                <th className="py-2">Current Valuation</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={3}>Loading...</td></tr>
              ) : companies.length === 0 ? (
                <tr><td colSpan={3}>No companies</td></tr>
              ) : companies.map(c => (
                <tr key={c.id} className="border-b">
                  <td className="py-2">{c.name}</td>
                  <td className="py-2">${(c.valuation || 0).toLocaleString()}</td>
                  <td className="py-2">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(c)} className="px-2 py-1 border border-yellow-400 text-yellow-600 rounded">Edit</button>
                      <button onClick={() => viewInvestors(c)} className="px-2 py-1 border border-green-500 text-green-600 rounded">View Investors</button>
                      <button onClick={() => deleteCompany(c.id)} className="px-2 py-1 border border-red-500 text-red-600 rounded">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {viewDialog.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-[#232323] rounded-xl p-6 w-full max-w-2xl mx-4">
            <h3 className="text-lg font-semibold text-[#D6A354] mb-4">Investors for {viewDialog.company?.name}</h3>

            {viewDialog.loading ? (
              <p className="text-gray-600 dark:text-gray-400">Loading investors…</p>
            ) : viewDialog.investors.length === 0 ? (
              <p className="text-gray-600 dark:text-gray-400">No investors assigned to this company.</p>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {viewDialog.investors.map((i, idx) => (
                  <div key={i.investor?.id || `investor-${idx}`} className="p-3 border rounded bg-gray-50 dark:bg-gray-800">
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-medium">{i.investor?.name} {i.investor?.email ? `(${i.investor.email})` : null}</div>
                      </div>
                      <div className="text-sm font-medium text-[#D6A354]">${ (i.totalInvested || 0).toLocaleString() } invested</div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end mt-4">
              <button onClick={() => setViewDialog({ isOpen: false, company: null, investors: [], loading: false })} className="bg-gray-500 text-white px-4 py-2 rounded">Close</button>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default CompaniesCRUD;
