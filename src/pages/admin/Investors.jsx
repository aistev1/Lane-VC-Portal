import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import Layout from "../../components/admin/Layout.jsx";
import { adminAPI } from "../../services/api";

import { Search, Plus, Trash2, ChevronDown, ChevronUp } from "lucide-react";

const initialInvestors = [
  {
    id: 1,
    name: "Abraham Hwang",
    companies: ["Einride"],
    duration: "8 Months",
    gender: "M",
    email: "ahiram@gmail.com",
    dateAdded: "2024-03-15",
    firstInvestmentDate: "2023-11-01",
    trustees: [{ name: "Elara Hwang", email: "elara@example.com" }],
  },
  {
    id: 2,
    name: "Steven Gerald",
    companies: ["XOS", "Serial 1"],
    duration: "36 Months",
    gender: "M",
    email: "steven@gmail.com",
    dateAdded: "2021-11-20",
    firstInvestmentDate: "2019-08-14",
    trustees: [{ name: "Steven's Trust", email: "legal@gerald.com" }],
  },
  {
    id: 3,
    name: "Jeanie Conrad",
    companies: ["Vanderhall"],
    duration: "12 Months",
    gender: "F",
    email: "jeanie@icloud.com",
    dateAdded: "2023-11-01",
    firstInvestmentDate: "2022-05-10",
    trustees: [],
  },
  {
    id: 4,
    name: "Maryll Hwang",
    companies: ["Serial 1"],
    duration: "23 Months",
    gender: "M",
    email: "maryll@gmail.com",
    dateAdded: "2022-12-25",
    firstInvestmentDate: "2021-12-01",
    trustees: [],
  },
  {
    id: 5,
    name: "Jane Loyd",
    companies: ["Clean Lab", "XOS", "Einride"],
    duration: "5 Months",
    gender: "F",
    email: "jane@icloud.com",
    dateAdded: "2024-06-05",
    firstInvestmentDate: "2024-01-15",
    trustees: [
      { name: "Marcus Loyd", email: "marcus@loyd.com" },
      { name: "Loyd Family Office", email: "office@loyd.com" },
    ],
  },
  // ... (other investors)
];

const emptyInvestor = {
  name: "",
  companies: "", // comma-separated string in the form
  duration: "",
  gender: "M",
  email: "",
  dateAdded: "",
  firstInvestmentDate: "",
  tempPassword: "",
  trustees: [{ name: "", email: "" }],
};

// --- Main Component ---
export default function Investors() {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddModal, setShowAddModal] = useState(false); // used for both add & edit
  const [investors, setInvestors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newInvestor, setNewInvestor] = useState({ ...emptyInvestor });
  const [expandedRow, setExpandedRow] = useState(null); // for trustee dropdowns
  const [expandedCompanyRow, setExpandedCompanyRow] = useState(null); // for company dropdowns
  const itemsPerPage = 8;

  useEffect(() => {
    const isLoggedIn = localStorage.getItem("loggedIn") === "true";
    if (!isLoggedIn) navigate("/");
    
    // Fetch investors from database
    const fetchInvestors = async () => {
      try {
        console.log('🔍 Fetching investors...');
        console.log('🔑 Token exists:', !!localStorage.getItem('accessToken'));
        console.log('🔑 Token preview:', localStorage.getItem('accessToken')?.substring(0, 30) + '...');
        
        const data = await adminAPI.getInvestors();
        console.log('✅ Fetched investors:', data);
        console.log('📊 Investors count:', data?.length);
        setInvestors(data);
      } catch (error) {
        console.error('❌ Failed to fetch investors:', error);
        console.error('❌ Error message:', error.message);
        if ((error.message || '').toLowerCase().includes('unauthorized')) {
          try {
            localStorage.removeItem('accessToken');
            localStorage.setItem('loggedIn', 'false');
          } catch {}
          alert('Session expired. Please log in again.');
          navigate('/');
          return;
        }
        alert(`Failed to load investors: ${error.message}`);
      } finally {
        setLoading(false);
      }
    };
    fetchInvestors();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("auth");
    localStorage.removeItem("loggedIn");
    localStorage.removeItem("role");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userName");
    navigate("/");
  };

  // trustee handlers
  const handleTrusteeChange = (index, field, value) => {
    const trusteesCopy = Array.isArray(newInvestor.trustees) ? [...newInvestor.trustees] : [{ name: "", email: "" }];
    if (!trusteesCopy[index]) trusteesCopy[index] = { name: "", email: "" };
    trusteesCopy[index] = { ...trusteesCopy[index], [field]: value };
    setNewInvestor({ ...newInvestor, trustees: trusteesCopy });
  };

  const addTrustee = () => {
    setNewInvestor({ ...newInvestor, trustees: [...(newInvestor.trustees || []), { name: "", email: "" }] });
  };

  const removeTrustee = (index) => {
    const updatedTrustees = (newInvestor.trustees || []).filter((_, i) => i !== index);
    setNewInvestor({
      ...newInvestor,
      trustees: updatedTrustees.length === 0 ? [{ name: "", email: "" }] : updatedTrustees,
    });
  };

  // stats
  const totalInvestors = investors.length;


  const totalCompanies = [...new Set(investors.flatMap((inv) => inv.companies || []))].length;

  const totalInvestmentAmount = investors.reduce((sum, inv) => sum + (inv.totalInvestment || 0), 0);
  const investorsWithAssets = investors.filter((inv) => {
    const digits = String(inv.duration || "").replace(/\D/g, "");
    const num = digits === "" ? 0 : parseInt(digits, 10);
    return num > 6;
  }).length;


  const filteredInvestors = investors.filter((investor) => {
    const s = String(searchQuery || "").toLowerCase().trim();
    if (!s) return true;
    const matchesName = String(investor.name || "").toLowerCase().includes(s);
    const matchesEmail = String(investor.email || "").toLowerCase().includes(s);
    const matchesDate = String(investor.firstInvestmentDate || investor.dateAdded || "").toLowerCase().includes(s);
    const matchesDuration = String(investor.duration || "").toLowerCase().includes(s);
    const matchesCompany = (Array.isArray(investor.companies)
      ? investor.companies.join(" ").toLowerCase()
      : String(investor.companies || "").toLowerCase()
    ).includes(s);
    const matchesTrustee =
      Array.isArray(investor.trustees) &&
      investor.trustees.some((t) => {
        return (
          String(t.name || "").toLowerCase().includes(s) ||
          String(t.email || "").toLowerCase().includes(s)
        );
      });

    return matchesName || matchesEmail || matchesDate || matchesDuration || matchesCompany || matchesTrustee;
  });

  // pagination
  const totalPages = Math.max(1, Math.ceil(filteredInvestors.length / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentInvestors = filteredInvestors.slice(startIndex, startIndex + itemsPerPage);

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(1);

  }, [totalPages, searchQuery]);

  
  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this investor?")) {
      setInvestors((prev) => prev.filter((inv) => inv.id !== id));
    }
  };

  // Open modal for add
  const openAddModal = () => {
    setNewInvestor({ ...emptyInvestor });
    setShowAddModal(true);
  };

  
  const openEditModal = (investor) => {
    setNewInvestor({
      id: investor.id,
      name: investor.name || "",
      companies: Array.isArray(investor.companies) ? investor.companies.join(", ") : String(investor.companies || ""),
      duration: investor.duration || "",
      gender: investor.gender || "M",
      email: investor.email || "",
      dateAdded: investor.dateAdded || "",
      firstInvestmentDate: investor.firstInvestmentDate || "",
      tempPassword: "",
      trustees: investor.trustees && investor.trustees.length > 0 ? [...investor.trustees] : [{ name: "", email: "" }],
    });
    setShowAddModal(true);
  };

  const handleAddOrEditSubmit = (e) => {
    e.preventDefault();
   
    if (!newInvestor.name || !newInvestor.companies || !newInvestor.email || !newInvestor.firstInvestmentDate) {
      alert("Please fill in all required fields: name, companies, email, and date of first investment.");
      return;
    }

    const prepared = {
      ...newInvestor,
      companies: String(newInvestor.companies)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      trustees: (newInvestor.trustees || []).filter((t) => t.name && t.email),
    };

    if (prepared.id) {
      // edit existing
      setInvestors((prev) => prev.map((inv) => (inv.id === prepared.id ? { ...inv, ...prepared } : inv)));
    } else {
      // add new
      const nextId = investors.length > 0 ? Math.max(...investors.map((i) => i.id)) + 1 : 1;
      setInvestors((prev) => [{ id: nextId, ...prepared }, ...prev]);
    }

    setNewInvestor({ ...emptyInvestor });
    setShowAddModal(false);
  };

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  // trustee dropdown toggle
  const toggleRowExpand = (id) => setExpandedRow((prev) => (prev === id ? null : id));

  // company dropdown toggle
  const toggleCompanyExpand = (id) => setExpandedCompanyRow((prev) => (prev === id ? null : id));

  // Helper components
  const CompanyDisplay = ({ companies }) => {
    const arr = Array.isArray(companies)
      ? companies
      : (companies ? String(companies).split(",").map((s) => s.trim()).filter(Boolean) : []);
    if (arr.length === 0) return <span className="text-gray-500">N/A</span>;
    if (arr.length === 1) return <span>{arr[0]}</span>;
    return (
      <select className="bg-transparent border-none p-0 focus:outline-none focus:ring-0">
        <option>{`${arr.length} Companies`}</option>
        {arr.map((c) => (
          <option key={c} disabled>
            {c}
          </option>
        ))}
      </select>
    );
  };


  const CompanyCell = ({ companies = [], rowId }) => {
    const arr = Array.isArray(companies) ? companies : (companies ? String(companies).split(",").map((s) => s.trim()).filter(Boolean) : []);
    if (arr.length === 0) return <span className="text-gray-500">N/A</span>;

    return (
      <div>
        <div className="flex items-start gap-3">
          <div>
            <div className="text-sm font-semibold text-gray-900 dark:text-white">{arr[0]}</div>
            {arr.length > 1 && <div className="text-xs text-[#BD984D] mt-1">+{arr.length - 1} more</div>}
          </div>

          {arr.length > 1 && (
            <button
              onClick={() => toggleCompanyExpand(rowId)}
              className="ml-2 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-expanded={expandedCompanyRow === rowId}
            >
              {expandedCompanyRow === rowId ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>
          )}
        </div>

        <AnimatePresence>
          {expandedCompanyRow === rowId && arr.length > 1 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.18 }}
              className="mt-2 space-y-2"
            >
              {arr.slice(1).map((c, idx) => (
                <div key={idx} className="pl-4 border-l border-gray-200 dark:border-gray-800">
                  <div className="text-sm font-medium text-gray-900 dark:text-white">{c}</div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  const TrusteeCell = ({ trustees = [], rowId }) => {
    const t = Array.isArray(trustees) ? trustees : [];
    if (t.length === 0) return <span className="text-gray-500">N/A</span>;

    return (
      <div>
        <div className="flex items-start gap-3">
          <div>
            <div className="text-sm font-semibold text-gray-900 dark:text-white">{t[0].name}</div>
            <div className="text-xs text-gray-400">{t[0].email}</div>
          </div>

          {t.length > 1 && (
            <button
              onClick={() => toggleRowExpand(rowId)}
              className="ml-2 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-expanded={expandedRow === rowId}
            >
              {expandedRow === rowId ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>
          )}
        </div>

        <AnimatePresence>
          {expandedRow === rowId && t.length > 1 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.18 }}
              className="mt-2 space-y-2"
            >
              {t.slice(1).map((tt, idx) => (
                <div key={idx} className="pl-4 border-l border-gray-200 dark:border-gray-800">
                  <div className="text-sm font-medium text-gray-900 dark:text-white">{tt.name}</div>
                  <div className="text-xs text-gray-400">{tt.email}</div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <Layout handleLogout={handleLogout}>
      <div className="text-gray-900 dark:text-white">
        {/* Stats */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 mb-5 sm:mb-7"
          initial="hidden"
          animate="show"
          variants={{ hidden: { opacity: 1 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } }}
        >
          <motion.div className="bg-gradient-to-b from-white to-[#F8F8F8] dark:from-[#121212] dark:to-black rounded-2xl p-3 sm:p-4 border border-gray-200 dark:border-gray-800 shadow-sm hover:border-[#BD984D] transition-all duration-300" variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }} transition={{ duration: 0.4 }}>
            <div className="flex items-center gap-2.5 sm:gap-3.5">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
              </div>
              <div>
                <p className="text-gray-400 text-[11px] sm:text-xs mb-0.5">Total Investors</p>
                <p className="text-lg sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white truncate">{totalInvestors}</p>
              </div>
            </div>
          </motion.div>

          <motion.div className="bg-gradient-to-b from-white to-[#F8F8F8] dark:from-[#121212] dark:to-black rounded-2xl p-3 sm:p-4 border border-gray-200 dark:border-gray-800 shadow-sm hover:border-[#BD984D] transition-all duration-300" variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }} transition={{ duration: 0.4, delay: 0.05 }}>
            <div className="flex items-center gap-2.5 sm:gap-3.5">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-[#BD984D]/20 rounded-full flex items-center justify-center flex-shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 sm:w-6 sm:h-6 text-[#BD984D]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
              </div>
              <div>
                <p className="text-gray-400 text-[11px] sm:text-xs mb-0.5">Total Companies</p>
                <p className="text-lg sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white truncate">{totalCompanies}</p>
              </div>
            </div>
          </motion.div>

          <motion.div className="bg-gradient-to-b from-white to-[#F8F8F8] dark:from-[#121212] dark:to-black rounded-2xl p-3 sm:p-4 border border-gray-200 dark:border-gray-800 shadow-sm hover:border-[#BD984D] transition-all duration-300" variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }} transition={{ duration: 0.4, delay: 0.1 }}>
            <div className="flex items-center gap-2.5 sm:gap-3.5">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-pink-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 sm:w-6 sm:h-6 text-pink-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <div>
                <p className="text-gray-400 text-[11px] sm:text-xs mb-0.5">Total Investment</p>
                <p className="text-lg sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white truncate">${(totalInvestmentAmount / 1000000).toFixed(1)}M</p>
              </div>
            </div>
          </motion.div>

          <motion.div className="bg-gradient-to-b from-white to-[#F8F8F8] dark:from-[#121212] dark:to-black rounded-2xl p-3 sm:p-4 border border-gray-200 dark:border-gray-800 shadow-sm hover:border-[#BD984D] transition-all duration-300" variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }} transition={{ duration: 0.4, delay: 0.15 }}>
            <div className="flex items-center gap-2.5 sm:gap-3.5">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-cyan-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 sm:w-6 sm:h-6 text-cyan-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <div>
                
                <p className="text-gray-400 text-[11px] sm:text-xs mb-0.5">Investors With Multiple Assets</p>
                <p className="text-lg sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white truncate">{investorsWithAssets}</p>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* List Section */}
        <motion.div className="bg-gradient-to-b from-white to-[#F8F8F8] dark:from-[#121212] dark:to-black rounded-2xl p-4 sm:p-6 lg:p-8 border border-gray-200 dark:border-gray-800 shadow-sm" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <h2 className="text-xl sm:text-2xl font-semibold text-[#BD984D]">List of Investors</h2>

            <div className="relative w-full sm:w-64">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, email, company, or trustee..."
                className="w-full bg-gray-50 dark:bg-black border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white px-4 py-2.5 rounded-lg focus:outline-none focus:border-[#BD984D] focus:ring-1 focus:ring-[#BD984D] text-sm pl-10"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            </div>

            <button onClick={openAddModal} className="w-full sm:w-auto bg-[#BD984D] text-black px-4 sm:px-5 py-2.5 rounded-lg font-semibold hover:bg-[#a8844a] transition-all duration-300 flex items-center justify-center gap-2 flex-shrink-0">
              <Plus size={20} />
              Add Investor
            </button>
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-300 dark:border-gray-800">
                  <th className="text-left py-4 px-4 text-[#BD984D] font-semibold text-sm">Name</th>
                  <th className="text-left py-4 px-4 text-[#BD984D] font-semibold text-sm">Trustees</th>
                  <th className="text-left py-4 px-4 text-[#BD984D] font-semibold text-sm">Company(s)</th>
                  <th className="text-left py-4 px-4 text-[#BD984D] font-semibold text-sm">Date of First Investment</th>
                  <th className="text-left py-4 px-4 text-[#BD984D] font-semibold text-sm">Edit</th>
                  <th className="text-left py-4 px-4 text-[#BD984D] font-semibold text-sm">Action</th>
                </tr>
              </thead>
              <tbody>
                {currentInvestors.map((investor, idx) => (
                  <tr key={investor.id} className="border-b border-gray-200 dark:border-gray-800 hover:bg-gray-100/70 dark:hover:bg-gray-900/50 transition-colors">
                    {/* Name + Email under */}
                    <td className="py-4 px-4 align-top">
                      <div className="font-semibold text-gray-900 dark:text-white">{investor.name}</div>
                      <div className="text-xs text-gray-400 mt-1">{investor.email}</div>
                    </td>

                    {/* Trustees cell with dropdown */}
                    <td className="py-4 px-4 align-top">
                      <TrusteeCell trustees={investor.trustees} rowId={investor.id} />
                    </td>

                    {/* Companies - animated dropdown */}
                    <td className="py-4 px-4 align-top text-gray-600 dark:text-gray-300">
                      <CompanyCell companies={investor.companies} rowId={investor.id} />
                    </td>

                    {/* Date of first investment */}
                    <td className="py-4 px-4 align-top text-gray-600 dark:text-gray-300">{investor.firstInvestmentDate || investor.dateAdded}</td>

                    {/* Edit */}
                    <td className="py-4 px-4 align-top">
                      <button
                        onClick={() => openEditModal(investor)}
                        className="bg-transparent border border-yellow-600 text-yellow-600 px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-yellow-600 hover:text-black transition-all duration-300"
                      >
                        Edit
                      </button>
                    </td>

                    {/* Delete action */}
                    <td className="py-4 px-4 align-top">
                      <button onClick={() => handleDelete(investor.id)} className="bg-transparent border border-red-500 text-red-500 px-4 py-1.5 rounded-lg text-sm font-semibold hover:bg-red-500 hover:text-white transition-all duration-300">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-4">
            {currentInvestors.map((investor, index) => (
              <div key={investor.id} className="bg-gradient-to-b from-white to-[#F8F8F8] dark:from-[#121212] dark:to-black rounded-2xl p-4 border border-gray-200 dark:border-gray-800 shadow-sm hover:border-[#BD984D] transition-all duration-300">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#BD984D]/20 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-[#BD984D] font-bold text-sm">{String(startIndex + index + 1).padStart(2, "0")}</span>
                    </div>
                    <div>
                      <div className="text-base font-semibold text-gray-900 dark:text-white">{investor.name}</div>
                      <div className="text-xs text-gray-400">{investor.email}</div>
                      <div className="text-sm text-gray-500 mt-1">
                        <CompanyCell companies={investor.companies} rowId={investor.id} />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <button onClick={() => openEditModal(investor)} className="bg-transparent border border-yellow-600 text-yellow-600 px-3 py-1 rounded-lg text-xs font-semibold hover:bg-yellow-600 hover:text-black transition-all duration-300">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(investor.id)} className="bg-transparent border border-red-500 text-red-500 px-3 py-1 rounded-lg text-xs font-semibold hover:bg-red-500 hover:text-white transition-all duration-300">
                      Delete
                    </button>
                  </div>
                </div>

                {/* trustees - collapsed/expand */}
                <div>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs text-gray-500">Trustees</div>
                      <div className="text-sm font-medium text-gray-900 dark:text-white">{(investor.trustees && investor.trustees[0] && investor.trustees[0].name) || "N/A"}</div>
                      <div className="text-xs text-gray-400">{(investor.trustees && investor.trustees[0] && investor.trustees[0].email) || ""}</div>
                    </div>
                    {investor.trustees && investor.trustees.length > 1 && (
                      <button onClick={() => toggleRowExpand(investor.id)} className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                        {expandedRow === investor.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                      </button>
                    )}
                  </div>

                  <AnimatePresence>
                    {expandedRow === investor.id && investor.trustees && investor.trustees.length > 1 && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.18 }} className="mt-2 space-y-2">
                        {investor.trustees.slice(1).map((tt, i) => (
                          <div key={i} className="pl-2 border-l border-gray-200 dark:border-gray-800">
                            <div className="text-sm font-medium text-gray-900 dark:text-white">{tt.name}</div>
                            <div className="text-xs text-gray-400">{tt.email}</div>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm mt-3">
                  <div>
                    <p className="text-gray-500 text-xs mb-1">Date of First Investment</p>
                    <p className="text-gray-900 dark:text-white">{investor.firstInvestmentDate || investor.dateAdded}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs mb-1">Duration</p>
                    <p className="text-gray-900 dark:text-white">{investor.duration}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-2 mt-6 sm:mt-8">
              <button onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1} className="w-full sm:w-auto px-4 py-2 text-gray-400 hover:text-[#BD984D] disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm flex items-center justify-center gap-1">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                Previous
              </button>

              <div className="flex items-center gap-2">
                {[...Array(totalPages)].map((_, i) => (
                  <button key={i + 1} onClick={() => goToPage(i + 1)} className={`w-10 h-10 rounded-lg font-semibold transition-all duration-300 ${currentPage === i + 1 ? "bg-[#BD984D] text-black" : "bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white"}`}>
                    {i + 1}
                  </button>
                ))}
              </div>

              <button onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages} className="w-full sm:w-auto px-4 py-2 text-gray-400 hover:text-[#BD984D] disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm flex items-center justify-center gap-1">
                Next
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              </button>
            </div>
          )}
        </motion.div>

        {/* Add/Edit Modal (reused for edit) */}
        <AnimatePresence>
          {showAddModal && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
              <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20, opacity: 0 }} transition={{ duration: 0.3, ease: "easeOut" }} className="bg-gradient-to-b from-white to-[#F8F8F8] dark:from-[#121212] dark:to-black rounded-2xl p-6 sm:p-8 max-w-2xl w-full border-2 border-[#BD984D] max-h-[90vh] overflow-y-auto shadow-xl">
                <h3 className="text-xl sm:text-2xl font-semibold text-[#BD984D] mb-6">{newInvestor.id ? "Edit Investor" : "Add New Investor"}</h3>

                <form onSubmit={handleAddOrEditSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-gray-900 dark:text-white mb-2 font-medium text-sm">Name *</label>
                      <input type="text" value={newInvestor.name} onChange={(e) => setNewInvestor({ ...newInvestor, name: e.target.value })} className="w-full bg-gray-50 dark:bg-black border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white px-4 py-3 rounded-lg focus:outline-none focus:border-[#BD984D] focus:ring-1 focus:ring-[#BD984D]" placeholder="Enter investor name" />
                    </div>

                    <div>
                      <label className="block text-gray-900 dark:text-white mb-2 font-medium text-sm">Email *</label>
                      <input type="email" value={newInvestor.email} onChange={(e) => setNewInvestor({ ...newInvestor, email: e.target.value })} className="w-full bg-gray-50 dark:bg-black border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white px-4 py-3 rounded-lg focus:outline-none focus:border-[#BD984D] focus:ring-1 focus:ring-[#BD984D]" placeholder="Enter email address" />
                    </div>

                    <div>
                      <label className="block text-gray-900 dark:text-white mb-2 font-medium text-sm">Companies (comma-separated) *</label>
                      <input type="text" value={newInvestor.companies} onChange={(e) => setNewInvestor({ ...newInvestor, companies: e.target.value })} className="w-full bg-gray-50 dark:bg-black border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white px-4 py-3 rounded-lg focus:outline-none focus:border-[#BD984D] focus:ring-1 focus:ring-[#BD984D]" placeholder="e.g., XOS, Einride" />
                    </div>

                    <div>
                      <label className="block text-gray-900 dark:text-white mb-2 font-medium text-sm">Duration</label>
                      <input type="text" value={newInvestor.duration} onChange={(e) => setNewInvestor({ ...newInvestor, duration: e.target.value })} className="w-full bg-gray-50 dark:bg-black border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white px-4 py-3 rounded-lg focus:outline-none focus:border-[#BD984D] focus:ring-1 focus:ring-[#BD984D]" placeholder="e.g., 12 Months" />
                    </div>

                    <div>
                      <label className="block text-gray-900 dark:text-white mb-2 font-medium text-sm">Date of First Investment *</label>
                      <input type="date" value={newInvestor.firstInvestmentDate} onChange={(e) => setNewInvestor({ ...newInvestor, firstInvestmentDate: e.target.value })} className="w-full bg-gray-50 dark:bg-black border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white px-4 py-3 rounded-lg focus:outline-none focus:border-[#BD984D] focus:ring-1 focus:ring-[#BD984D]" />
                    </div>

                    <div>
                      <label className="block text-gray-900 dark:text-white mb-2 font-medium text-sm">Temporary Password</label>
                      <input type="text" value={newInvestor.tempPassword} onChange={(e) => setNewInvestor({ ...newInvestor, tempPassword: e.target.value })} className="w-full bg-gray-50 dark:bg-black border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white px-4 py-3 rounded-lg focus:outline-none focus:border-[#BD984D] focus:ring-1 focus:ring-[#BD984D]" placeholder="Assign a password (optional)" />
                    </div>
                  </div>

                  {/* Trustees */}
                  <div>
                    <h4 className="text-gray-900 dark:text-white font-medium text-sm mb-2">Trustees</h4>
                    <div className="space-y-3 max-h-40 overflow-y-auto pr-2">
                      {(newInvestor.trustees || []).map((trustee, index) => (
                        <div key={index} className="flex flex-col sm:flex-row gap-3 items-center">
                          <input type="text" value={trustee.name} onChange={(e) => handleTrusteeChange(index, "name", e.target.value)} className="w-full bg-gray-50 dark:bg-black border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white px-4 py-3 rounded-lg focus:outline-none focus:border-[#BD984D] focus:ring-1 focus:ring-[#BD984D]" placeholder="Trustee Name" />
                          <input type="email" value={trustee.email} onChange={(e) => handleTrusteeChange(index, "email", e.target.value)} className="w-full bg-gray-50 dark:bg-black border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white px-4 py-3 rounded-lg focus:outline-none focus:border-[#BD984D] focus:ring-1 focus:ring-[#BD984D]" placeholder="Trustee Email" />
                          <button type="button" onClick={() => removeTrustee(index)} className="p-2 text-red-500 hover:bg-red-500/10 rounded-full transition-colors flex-shrink-0">
                            <Trash2 size={18} />
                          </button>
                        </div>
                      ))}
                    </div>

                    <button type="button" onClick={addTrustee} className="text-sm text-[#BD984D] font-semibold hover:underline mt-3 flex items-center gap-1">
                      <Plus size={16} /> Add Another Trustee
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 mt-6">
                    <button type="submit" className="flex-1 bg-[#BD984D] text-black px-6 py-3 rounded-lg font-semibold hover:bg-[#a8844a] transition-all duration-300">
                      {newInvestor.id ? "Save Changes" : "Add Investor"}
                    </button>
                    <button type="button" onClick={() => { setShowAddModal(false); setNewInvestor({ ...emptyInvestor }); }} className="flex-1 bg-transparent border-2 border-[#BD984D] text-[#BD984D] px-6 py-3 rounded-lg font-semibold hover:bg-[#BD984D] hover:text-black transition-all duration-300">
                      Cancel
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}
