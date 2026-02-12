import { useState, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { investorsAPI, companiesAPI } from "../services/api";
import Toast from "./Toast";
import ConfirmDialog from "./ConfirmDialog";
import { TableSkeleton } from "./Skeletons.jsx";
import { BreakdownSection } from "./BreakdownSection";

const InvestorCRUD = () => {
  const { t } = useTranslation();
  const [investors, setInvestors] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    company: "",
    duration: "",
    gender: "",
    email: "",
    password: "",
    durationValue: "",
    durationUnit: "months",
    endDate: "",
    amount_invested: "",
    companyBreakdown: {}, // {companyId: amount}
  });
  const [editingId, setEditingId] = useState(null);
  const [allCompanies, setAllCompanies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    investorId: null,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [companies, setCompanies] = useState([]);
  const [sortOrder, setSortOrder] = useState(null); // 'asc' | 'desc' | null
  const [assignDialog, setAssignDialog] = useState({
    isOpen: false,
    investorId: null,
    investorName: "",
  });
  const [selectedCompanies, setSelectedCompanies] = useState([]);
  const [showAddCompany, setShowAddCompany] = useState(false);
  const [newCompanyName, setNewCompanyName] = useState("");
  const [viewCompaniesDialog, setViewCompaniesDialog] = useState({
    isOpen: false,
    investorId: null,
    investorName: "",
  });
  const [assignedCompanies, setAssignedCompanies] = useState([]);
  const [availableForAdd, setAvailableForAdd] = useState([]);
  const [showAddToInvestor, setShowAddToInvestor] = useState(false);

  const fetchInvestors = async () => {
    try {
      setLoading(true);
      const data = await investorsAPI.getAll();
      const investorsArray = Array.isArray(data)
        ? data
        : data.investors
        ? data.investors
        : [];

      // Fetch assigned companies for each investor
      const investorsWithCompanies = await Promise.all(
        investorsArray.map(async (investor) => {
          try {
            const companiesData = await investorsAPI.getAssignedCompanies(
              investor.id
            );
            const assignedCompanies = Array.isArray(companiesData)
              ? companiesData
              : [];
            const companyNames =
              assignedCompanies.map((c) => c.name).join(", ") || "None";
            return { ...investor, assignedCompanies: companyNames };
          } catch (error) {
            return { ...investor, assignedCompanies: "None" };
          }
        })
      );

      setInvestors(investorsWithCompanies);
    } catch (error) {
      setToast({
        message: `${t("admin.investors.failedCreateInvestor")}: ${
          error.message
        }`,
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanies = async () => {
    try {
      // Get available companies (not assigned to any investor)
      const data = await investorsAPI.getAvailableCompanies();
      const companiesArray = Array.isArray(data) ? data : [];
      setCompanies(companiesArray);
    } catch (error) {
      // Error fetching companies
    }
  };

  const fetchAllCompanies = async () => {
    try {
      const data = await companiesAPI.getAll();
      const companiesArray = Array.isArray(data) ? data : [];
      setAllCompanies(companiesArray);
    } catch (error) {
      console.error("Error fetching all companies:", error);
    }
  };

  const createInvestor = async (e) => {
    e.preventDefault();
    try {
      // Validate password for new investors
      if (!formData.password || formData.password.length < 6) {
        setToast({
          message: t("admin.investors.initialPassword"),
          type: "error",
        });
        return;
      }

      // Build duration string from value and unit, or use end date
      let durationStr = formData.duration;
      if (formData.durationValue && formData.durationUnit) {
        durationStr = `${formData.durationValue} ${formData.durationUnit}`;
      } else if (formData.endDate) {
        durationStr = `Until ${formData.endDate}`;
      }

      // Only send fields that exist in the database + password
      const dataToSend = {
        name: formData.name,
        email: formData.email,
        company: formData.company,
        duration: durationStr,
        gender: formData.gender,
        password: formData.password, // Include password for auth creation
        amount_invested: parseFloat(formData.amount_invested) || 0,
      };

      const newInvestor = await investorsAPI.create(dataToSend);
      setInvestors((prev) => [newInvestor, ...prev]);
      setCurrentPage(1);
      
      // Assign companies with breakdown amounts
      if (Object.keys(formData.companyBreakdown || {}).length > 0) {
        try {
          const companiesWithAmounts = Object.entries(formData.companyBreakdown).map(([companyId, amount]) => ({
            company_id: companyId,
            amount: parseFloat(amount) || 0
          }));
          await investorsAPI.assignCompanies(newInvestor.id, companiesWithAmounts);
        } catch (assignError) {
          console.error('Error assigning companies with breakdown:', assignError);
          setToast({
            message: `Investor created but failed to assign company breakdown: ${assignError.message}`,
            type: "warning",
          });
        }
      }
      
      resetForm();
      setToast({
        message: t("admin.investors.investorCreated"),
        type: "success",
      });
    } catch (error) {
      setToast({
        message: `Failed to create investor: ${error.message}`,
        type: "error",
      });
    }
  };

  const updateInvestor = async (e) => {
    e.preventDefault();
    try {
      // Build duration string from value and unit, or use end date
      let durationStr = formData.duration;
      if (formData.durationValue && formData.durationUnit) {
        durationStr = `${formData.durationValue} ${formData.durationUnit}`;
      } else if (formData.endDate) {
        durationStr = `Until ${formData.endDate}`;
      }

      // Only send fields that exist in the database
      const dataToSend = {
        name: formData.name,
        email: formData.email,
        company: formData.company,
        duration: durationStr,
        gender: formData.gender,
        amount_invested: parseFloat(formData.amount_invested) || 0,
      };

      const updatedInvestor = await investorsAPI.update(editingId, dataToSend);
      setInvestors((prev) =>
        prev.map((inv) => (inv.id === editingId ? updatedInvestor : inv))
      );
      
      // Assign companies with breakdown amounts
      if (Object.keys(formData.companyBreakdown || {}).length > 0) {
        try {
          const companiesWithAmounts = Object.entries(formData.companyBreakdown).map(([companyId, amount]) => ({
            company_id: companyId,
            amount: parseFloat(amount) || 0
          }));
          await investorsAPI.assignCompanies(editingId, companiesWithAmounts);
        } catch (assignError) {
          console.error('Error assigning companies with breakdown:', assignError);
          setToast({
            message: `Investor updated but failed to assign company breakdown: ${assignError.message}`,
            type: "warning",
          });
        }
      }
      
      resetForm();
      setToast({
        message: t("admin.investors.investorUpdated"),
        type: "success",
      });
    } catch (error) {
      setToast({
        message: t("admin.investors.failedUpdateInvestor"),
        type: "error",
      });
    }
  };

  const deleteInvestor = async (id) => {
    try {
      await investorsAPI.delete(id);
      setInvestors((prev) => prev.filter((inv) => inv.id !== id));
      setConfirmDialog({ isOpen: false, investorId: null });
      setToast({
        message: t("admin.investors.investorDeleted"),
        type: "success",
      });
    } catch (error) {
      setToast({ message: "Failed to delete investor", type: "error" });
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      company: "",
      duration: "",
      gender: "",
      email: "",
      password: "",
      durationValue: "",
      durationUnit: "months",
      endDate: "",
      amount_invested: "",
      companyBreakdown: {},
    });
    setEditingId(null);
  };

  const editInvestor = (investor) => {
    // Parse duration if it exists
    let durationValue = "";
    let durationUnit = "months";
    let endDate = "";

    if (investor.duration) {
      const durationMatch = investor.duration.match(
        /^(\d+)\s+(months?|years?)$/i
      );
      if (durationMatch) {
        durationValue = durationMatch[1];
        durationUnit = durationMatch[2].toLowerCase().replace(/s$/, "") + "s";
      } else if (investor.duration.startsWith("Until ")) {
        endDate = investor.duration.replace("Until ", "");
      }
    }

    setFormData({
      name: investor.name || "",
      company: investor.company || "",
      duration: investor.duration || "",
      gender: investor.gender || "",
      email: investor.email || "",
      durationValue,
      durationUnit,
      endDate,
      amount_invested: investor.amount_invested || "",
      companyBreakdown: {},
    });
    setEditingId(investor.id);
  };

  const openAssignDialog = async (investor) => {
    setAssignDialog({
      isOpen: true,
      investorId: investor.id,
      investorName: investor.name,
    });
    setSelectedCompanies([]);

    try {
      // Get currently assigned companies for this investor
      const assignedCompanies = await investorsAPI.getAssignedCompanies(
        investor.id
      );
      const assignedIds = assignedCompanies.map((c) => c.id);
      setSelectedCompanies(assignedIds);

      // Get all companies since multiple investors can be assigned to same company
      const allCompanies = await investorsAPI.getAvailableCompanies();

      // Remove duplicates if any company is already assigned to this investor
      const uniqueCompanies = allCompanies
        .filter((company) => !assignedIds.includes(company.id))
        .concat(assignedCompanies);
      setCompanies(uniqueCompanies);
    } catch (error) {
      console.error("Error fetching companies:", error);
    }
  };

  const assignCompanies = async () => {
    try {
      await investorsAPI.assignCompanies(
        assignDialog.investorId,
        selectedCompanies
      );
      setToast({
        message: `Companies assigned to ${assignDialog.investorName}`,
        type: "success",
      });
      setAssignDialog({ isOpen: false, investorId: null, investorName: "" });
      setSelectedCompanies([]);
      fetchInvestors();
    } catch (error) {
      setToast({ message: "Failed to assign companies", type: "error" });
    }
  };

  const toggleCompanySelection = (companyId) => {
    setSelectedCompanies((prev) =>
      prev.includes(companyId)
        ? prev.filter((id) => id !== companyId)
        : [...prev, companyId]
    );
  };

  const addNewCompany = async () => {
    if (!newCompanyName.trim()) return;
    try {
      const newCompany = await companiesAPI.create({
        name: newCompanyName,
        valuation: 0,
      });
      setCompanies((prev) => [...prev, newCompany]);
      setNewCompanyName("");
      setShowAddCompany(false);
      setToast({ message: "Company added successfully", type: "success" });
    } catch (error) {
      setToast({ message: "Failed to add company", type: "error" });
    }
  };

  const openViewCompaniesDialog = async (investor) => {
    setViewCompaniesDialog({
      isOpen: true,
      investorId: investor.id,
      investorName: investor.name,
    });
    try {
      const assigned = await investorsAPI.getAssignedCompanies(investor.id);
      const available = await investorsAPI.getAvailableCompanies();

      // Enrich assigned companies with invested amounts for this investor
      const enriched = await Promise.all(
        (assigned || []).map(async (company) => {
          try {
            const res = await companiesAPI.getInvestorsForCompany(company.id);
            const match = (res.investors || []).find((it) => it.investor.id === investor.id);
            return {
              ...company,
              investedAmount: match ? match.totalInvested : 0,
              valuationAtInvestment: match ? (match.investments?.[0]?.valuationAtInvestment || 0) : 0,
              currentCompanyValuation: res.company?.valuation || company.valuation || 0,
            };
          } catch (err) {
            return { ...company, investedAmount: 0 };
          }
        })
      );

      setAssignedCompanies(enriched || []);
      setAvailableForAdd(available || []);
    } catch (error) {
      // Error fetching companies
    }
  };

  const removeCompanyFromInvestor = async (companyId) => {
    try {
      const remainingCompanies = assignedCompanies
        .filter((c) => c.id !== companyId)
        .map((c) => c.id);
      await investorsAPI.assignCompanies(
        viewCompaniesDialog.investorId,
        remainingCompanies
      );
      setAssignedCompanies((prev) => prev.filter((c) => c.id !== companyId));
      setToast({ message: "Company removed successfully", type: "success" });
      fetchInvestors();
    } catch (error) {
      setToast({ message: "Failed to remove company", type: "error" });
    }
  };

  const addCompanyToInvestor = async (companyId) => {
    try {
      const newCompanies = [...assignedCompanies.map((c) => c.id), companyId];
      await investorsAPI.assignCompanies(
        viewCompaniesDialog.investorId,
        newCompanies
      );
      const addedCompany = availableForAdd.find((c) => c.id === companyId);
      setAssignedCompanies((prev) => [...prev, addedCompany]);
      setAvailableForAdd((prev) => prev.filter((c) => c.id !== companyId));
      setToast({ message: "Company added successfully", type: "success" });
      fetchInvestors();
    } catch (error) {
      setToast({ message: "Failed to add company", type: "error" });
    }
  };

  useEffect(() => {
    fetchInvestors();
    fetchCompanies();
    fetchAllCompanies();
  }, []);

  // Sorted investors memo
  const sortedInvestors = useMemo(() => {
    if (!sortOrder) return investors;
    const copy = [...investors];
    copy.sort((a, b) => {
      const an = (a.name || '').toLowerCase();
      const bn = (b.name || '').toLowerCase();
      if (an < bn) return sortOrder === 'asc' ? -1 : 1;
      if (an > bn) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
    return copy;
  }, [investors, sortOrder]);

  const toggleSortByName = () => {
    setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
  };

  // Investment breakdown helpers
  const updateBreakdownAmount = (companyId, amount) => {
    const numAmount = parseFloat(amount) || 0;
    setFormData((prev) => ({
      ...prev,
      companyBreakdown: {
        ...prev.companyBreakdown,
        [companyId]: numAmount,
      },
    }));
  };

  const removeFromBreakdown = (companyId) => {
    setFormData((prev) => {
      const newBreakdown = { ...prev.companyBreakdown };
      delete newBreakdown[companyId];
      return { ...prev, companyBreakdown: newBreakdown };
    });
  };

  const getTotalBreakdownAmount = () => {
    return Object.values(formData.companyBreakdown || {}).reduce(
      (sum, amount) => sum + (parseFloat(amount) || 0),
      0
    );
  };

  const getBreakdownValidation = () => {
    const totalInvested = parseFloat(formData.amount_invested) || 0;
    const totalBreakdown = getTotalBreakdownAmount();
    return {
      isValid: totalInvested > 0 && Math.abs(totalInvested - totalBreakdown) < 0.01,
      total: totalBreakdown,
      expected: totalInvested,
      difference: Math.abs(totalInvested - totalBreakdown),
    };
  };

  const exportInvestors = async () => {
    try {
      // dynamic import so build doesn't fail if dependency missing
      const XLSX = (await import('xlsx')).default;
      // Build rows
      const rows = (investors || []).map((inv) => ({
        Name: inv.name || '',
        Email: inv.email || '',
        Company: inv.company || '',
        Duration: inv.duration || '',
        Gender: inv.gender || '',
        AmountInvested: inv.amount_invested || 0,
      }));

      const ws = XLSX.utils.json_to_sheet(rows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Investors');

      const wbout = XLSX.write(wb, { bookType: 'xlsm', type: 'array' });
      const blob = new Blob([wbout], { type: 'application/vnd.ms-excel.sheet.macroEnabled.12' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `investors_${new Date().toISOString().slice(0,10)}.xlsm`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setToast({ message: 'Export failed. Install xlsx dependency.', type: 'error' });
    }
  };

  return (
    <div className="w-full text-gray-900 dark:text-white">
      {/* Add New Investor Form */}
      <div className="bg-white dark:bg-[#232323] rounded-xl p-4 md:p-6 mb-6">
        <h2 className="text-lg md:text-xl font-semibold text-[#D6A354] mb-4">
          {editingId
            ? t("admin.investors.editInvestor")
            : t("admin.investors.addNewInvestor")}
        </h2>
        <form onSubmit={editingId ? updateInvestor : createInvestor}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 mb-3">
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="rounded-md p-2 bg-white dark:bg-black text-black dark:text-white border border-gray-300 dark:border-gray-700"
              placeholder={t("admin.investors.name")}
              required
            />
            <input
              type="email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="rounded-md p-2 bg-white dark:bg-black text-black dark:text-white border border-gray-300 dark:border-gray-700"
              placeholder={t("admin.investors.email")}
              required
            />
            {!editingId && (
              <input
                type="password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className="rounded-md p-2 bg-white dark:bg-black text-black dark:text-white border border-gray-300 dark:border-gray-700"
                placeholder={t("admin.investors.initialPassword")}
                required
                minLength={6}
              />
            )}
            <select
              value={formData.company}
              onChange={(e) =>
                setFormData({ ...formData, company: e.target.value })
              }
              className="rounded-md p-2 bg-white dark:bg-black text-black dark:text-white border border-gray-300 dark:border-gray-700"
            >
              <option value="">{t("admin.investors.selectCompany")}</option>
              {allCompanies.map((company) => (
                <option key={company.id} value={company.name}>
                  {company.name}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min="1"
                value={formData.durationValue}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    durationValue: e.target.value,
                    endDate: "",
                  })
                }
                className="rounded-md p-2 bg-white dark:bg-black text-black dark:text-white border border-gray-300 dark:border-gray-700"
                placeholder={t("admin.investors.duration")}
              />
              <select
                value={formData.durationUnit}
                onChange={(e) =>
                  setFormData({ ...formData, durationUnit: e.target.value })
                }
                className="rounded-md p-2 bg-white dark:bg-black text-black dark:text-white border border-gray-300 dark:border-gray-700"
              >
                <option value="months">{t("admin.investors.months")}</option>
                <option value="years">{t("admin.investors.years")}</option>
              </select>
            </div>
            <div className="col-span-1 md:col-span-2">
              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">
                {t("admin.investors.orSetEndDate")}
              </label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    endDate: e.target.value,
                    durationValue: "",
                    durationUnit: "months",
                  })
                }
                className="w-full rounded-md p-2 bg-white dark:bg-black text-black dark:text-white border border-gray-300 dark:border-gray-700"
              />
            </div>
            <select
              value={formData.gender}
              onChange={(e) =>
                setFormData({ ...formData, gender: e.target.value })
              }
              className="rounded-md p-2 bg-white dark:bg-black text-black dark:text-white border border-gray-300 dark:border-gray-700"
            >
              <option value="">{t("admin.investors.selectGender")}</option>
              <option value="Male">{t("admin.investors.male")}</option>
              <option value="Female">{t("admin.investors.female")}</option>
              <option value="Other">{t("admin.investors.other")}</option>
            </select>
            <input
              type="number"
              min="0"
              step="0.01"
              value={formData.amount_invested}
              onChange={(e) =>
                setFormData({ ...formData, amount_invested: e.target.value })
              }
              className="rounded-md p-2 bg-white dark:bg-black text-black dark:text-white border border-gray-300 dark:border-gray-700"
              placeholder="Amount Invested ($)"
            />
          </div>

          {/* Investment Breakdown Section */}
          <BreakdownSection
            formData={formData}
            allCompanies={allCompanies}
            updateBreakdownAmount={updateBreakdownAmount}
            removeFromBreakdown={removeFromBreakdown}
            getTotalBreakdownAmount={getTotalBreakdownAmount}
            getBreakdownValidation={getBreakdownValidation}
          />

          <div className="flex gap-2">
            <button
              type="submit"
              className="bg-[#D6A354] text-black font-semibold px-4 md:px-6 py-2 rounded-md shadow hover:scale-105 transition"
            >
              {editingId
                ? t("admin.investors.update")
                : t("admin.investors.add")}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="bg-gray-500 text-white px-4 md:px-6 py-2 rounded-md shadow hover:scale-105 transition"
              >
                {t("admin.investors.cancel")}
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Investors Table */}
      <div className="bg-gradient-to-b from-white to-[#F8F8F8] dark:from-[#121212] dark:to-black rounded-2xl p-4 md:p-6 border border-gray-200 dark:border-gray-800 shadow-sm">
        <h2 className="text-lg md:text-xl font-semibold text-[#BD984D] mb-4">
          {t("admin.investors.allInvestors")}
        </h2>

        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <button
              onClick={toggleSortByName}
              className="px-3 py-1 border border-gray-300 rounded text-sm bg-white dark:bg-gray-800"
            >
              Sort by name {sortOrder === 'asc' ? '↑' : sortOrder === 'desc' ? '↓' : ''}
            </button>
            <button
              onClick={exportInvestors}
              className="px-3 py-1 border border-gray-300 rounded text-sm bg-[#D6A354] text-black"
            >
              Export .xlsm
            </button>
          </div>
          <div className="text-sm text-gray-500">Total: {sortedInvestors.length}</div>
        </div>

        {/* Desktop Table */}
        <div className="overflow-x-auto max-h-[400px] w-full">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-[#BD984D]">
                <th className="py-2">{t("admin.investors.name")}</th>
                <th className="py-2">{t("admin.investors.email")}</th>
                <th className="py-2">
                  {t("admin.investors.assignedCompanies")}
                </th>
                <th className="py-2">{t("admin.investors.duration")}</th>
                <th className="py-2">{t("admin.investors.gender")}</th>
                <th className="py-2">Amount Invested</th>
                <th className="py-2">{t("admin.investors.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-4">
                    <TableSkeleton rows={3} />
                  </td>
                </tr>
              ) : sortedInvestors.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-4 text-center">
                    {t("admin.investors.noInvestorsFound")}
                  </td>
                </tr>
              ) : (
                sortedInvestors
                  .slice(
                    (currentPage - 1) * itemsPerPage,
                    currentPage * itemsPerPage
                  )
                  .map((investor) => {
                    return (
                      <tr
                        key={investor.id}
                        className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 hover:bg-gray-100/70 dark:hover:bg-black/30 transition"
                      >
                        <td className="py-2">{investor.name}</td>
                        <td className="py-2">{investor.email}</td>
                        <td className="py-2">{investor.assignedCompanies}</td>
                        <td className="py-2">{investor.duration}</td>
                        <td className="py-2">{investor.gender}</td>
                        <td className="py-2">${(investor.amount_invested || 0).toLocaleString()}</td>
                        <td className="py-2">
                          <div className="flex gap-1">
                            <button
                              onClick={() => editInvestor(investor)}
                              className="border border-[#BD984D] text-[#BD984D] px-2 py-1 rounded-full hover:bg-[#BD984D] hover:text-black transition text-xs"
                            >
                              {t("admin.investors.edit")}
                            </button>
                            <button
                              onClick={() => openAssignDialog(investor)}
                              className="border border-blue-500 text-blue-500 px-2 py-1 rounded-full hover:bg-blue-500 hover:text-white transition text-xs"
                            >
                              {t("admin.investors.assign")}
                            </button>
                            <button
                              onClick={() => openViewCompaniesDialog(investor)}
                              className="border border-green-500 text-green-500 px-2 py-1 rounded-full hover:bg-green-500 hover:text-white transition text-xs"
                            >
                              {t("admin.investors.view")}
                            </button>
                            <button
                              onClick={() =>
                                setConfirmDialog({
                                  isOpen: true,
                                  investorId: investor.id,
                                })
                              }
                              className="border border-red-500 text-red-500 px-2 py-1 rounded-full hover:bg-red-500 hover:text-white transition text-xs"
                            >
                              {t("admin.investors.delete")}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden space-y-3 max-h-[400px] overflow-y-auto">
          {loading ? (
            <TableSkeleton rows={3} />
          ) : sortedInvestors.length === 0 ? (
            <div className="text-center py-4">
              {t("admin.investors.noInvestorsFound")}
            </div>
          ) : (
            sortedInvestors
              .slice(
                (currentPage - 1) * itemsPerPage,
                currentPage * itemsPerPage
              )
              .map((investor) => (
                <div
                  key={investor.id}
                  className="bg-white dark:bg-black p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-[#BD984D] transition shadow-sm"
                >
                  <div className="flex justify-between items-start mb-3">
                    <h4 className="text-gray-900 dark:text-white font-medium text-sm">
                      {investor.name}
                    </h4>
                    <div className="flex gap-2">
                      <button
                        onClick={() => editInvestor(investor)}
                        className="border border-[#BD984D] text-[#BD984D] px-2 py-1 rounded-lg text-xs"
                      >
                        {t("admin.investors.edit")}
                      </button>
                      <button
                        onClick={() =>
                          setConfirmDialog({
                            isOpen: true,
                            investorId: investor.id,
                          })
                        }
                        className="border border-red-400 text-red-400 px-2 py-1 rounded-lg text-xs"
                      >
                        {t("admin.investors.delete")}
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-gray-400">
                        {t("admin.investors.email")}:
                      </span>
                      <span className="text-gray-900 dark:text-white ml-1">
                        {investor.email}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400">
                        {t("admin.investors.company")}:
                      </span>
                      <span className="text-gray-900 dark:text-white ml-1">
                        {investor.company || t("admin.investors.na")}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400">
                        {t("admin.investors.duration")}:
                      </span>
                      <span className="text-gray-900 dark:text-white ml-1">
                        {investor.duration || t("admin.investors.na")}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400">
                        {t("admin.investors.gender")}:
                      </span>
                      <span className="text-gray-900 dark:text-white ml-1">
                        {investor.gender || t("admin.investors.na")}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400">Amount Invested:</span>
                      <span className="text-gray-900 dark:text-white ml-1">
                        ${(investor.amount_invested || 0).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))
          )}
        </div>

        {/* Pagination */}
        {sortedInvestors.length > itemsPerPage && (
          <div className="flex flex-wrap justify-center sm:justify-end items-center mt-4 gap-2">
            <button
              className={`px-2 py-1 ${
                currentPage === 1
                  ? "text-gray-400 cursor-not-allowed"
                  : "text-[#BD984D] hover:bg-[#BD984D] hover:text-black"
              } transition`}
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
            >
              &lt; Previous
            </button>
            {Array.from(
              { length: Math.ceil(sortedInvestors.length / itemsPerPage) },
              (_, i) => i + 1
            ).map((page) => (
              <button
                key={page}
                className={`px-3 py-1 rounded transition ${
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
              className={`px-2 py-1 ${
                currentPage >= Math.ceil(sortedInvestors.length / itemsPerPage)
                  ? "text-gray-400 cursor-not-allowed"
                  : "text-[#BD984D] hover:bg-[#BD984D] hover:text-black"
              } transition`}
              disabled={
                currentPage >= Math.ceil(sortedInvestors.length / itemsPerPage)
              }
              onClick={() => setCurrentPage(currentPage + 1)}
            >
              Next &gt;
            </button>
          </div>
        )}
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
        title={t("admin.investors.deleteInvestor")}
        message={t("admin.investors.confirmDeleteInvestor")}
        onConfirm={() => deleteInvestor(confirmDialog.investorId)}
        onCancel={() => setConfirmDialog({ isOpen: false, investorId: null })}
      />

      {/* Company Assignment Dialog */}
      {assignDialog.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-[#232323] rounded-xl p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-[#D6A354] mb-4">
              {t("admin.investors.manageCompaniesFor")}{" "}
              {assignDialog.investorName}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              {t("admin.investors.checkCompaniesAssign")}
            </p>
            <div className="max-h-60 overflow-y-auto mb-4">
              {companies.map((company) => {
                const isSelected = selectedCompanies.includes(company.id);
                return (
                  <label
                    key={company.id}
                    className="flex items-center gap-2 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleCompanySelection(company.id)}
                      className="rounded"
                    />
                    <span
                      className={`text-gray-900 dark:text-white ${
                        isSelected
                          ? "font-semibold text-green-700 dark:text-green-400"
                          : ""
                      }`}
                    >
                      {company.name}
                      {isSelected && (
                        <span className="text-green-600 ml-2">
                          {t("admin.investors.assigned")}
                        </span>
                      )}
                    </span>
                  </label>
                );
              })}

              {/* Add New Company Section */}
              {showAddCompany ? (
                <div className="border-t pt-3 mt-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newCompanyName}
                      onChange={(e) => setNewCompanyName(e.target.value)}
                      placeholder={t("admin.investors.company")}
                      className="flex-1 p-2 border rounded text-gray-900 dark:text-white bg-white dark:bg-gray-800"
                    />
                    <button
                      onClick={addNewCompany}
                      className="bg-green-500 text-white px-3 py-2 rounded hover:bg-green-600"
                    >
                      {t("admin.investors.add")}
                    </button>
                    <button
                      onClick={() => {
                        setShowAddCompany(false);
                        setNewCompanyName("");
                      }}
                      className="bg-gray-500 text-white px-3 py-2 rounded hover:bg-gray-600"
                    >
                      {t("admin.investors.cancel")}
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setShowAddCompany(true)}
                  className="w-full mt-2 p-2 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded text-gray-500 dark:text-gray-400 hover:border-[#D6A354] hover:text-[#D6A354] transition"
                >
                  {t("admin.investors.addNewCompany")}
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <button
                onClick={assignCompanies}
                className="bg-[#D6A354] text-black px-4 py-2 rounded-md hover:scale-105 transition"
              >
                {t("admin.investors.saveChanges")} ({selectedCompanies.length}{" "}
                selected)
              </button>
              <button
                onClick={() =>
                  setAssignDialog({
                    isOpen: false,
                    investorId: null,
                    investorName: "",
                  })
                }
                className="bg-gray-500 text-white px-4 py-2 rounded-md hover:scale-105 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Companies Dialog */}
      {viewCompaniesDialog.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-[#232323] rounded-xl p-6 w-full max-w-lg mx-4">
            <h3 className="text-lg font-semibold text-[#D6A354] mb-4">
              {t("admin.investors.companiesFor")}{" "}
              {viewCompaniesDialog.investorName}
            </h3>

            {/* Assigned Companies */}
            <div className="mb-4">
              <h4 className="text-md font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t("admin.investors.assignedCompaniesLabel")}
              </h4>
              {assignedCompanies.length === 0 ? (
                <p className="text-gray-500 text-sm">
                  {t("admin.investors.noCompaniesAssigned")}
                </p>
              ) : (
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {assignedCompanies.map((company) => (
                    <div
                      key={company.id}
                      className="flex items-center justify-between p-2 bg-green-50 dark:bg-green-900/20 rounded"
                    >
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">{company.name}</div>
                        <div className="text-xs text-gray-600 dark:text-gray-300">
                          Invested: ${ (company.investedAmount || 0).toLocaleString() }
                          {company.valuationAtInvestment ? (
                            <span className="ml-2">Valuation at investment: ${ (company.valuationAtInvestment || 0).toLocaleString() }</span>
                          ) : null}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => removeCompanyFromInvestor(company.id)}
                          className="text-red-500 hover:text-red-700 text-sm px-2 py-1 rounded"
                        >
                          {t("admin.investors.remove")}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Add Companies Section */}
            <div className="mb-4">
              <button
                onClick={() => setShowAddToInvestor(!showAddToInvestor)}
                className="text-blue-500 hover:text-blue-700 text-sm mb-2"
              >
                {showAddToInvestor
                  ? t("admin.investors.hideAvailableCompanies")
                  : t("admin.investors.addMoreCompanies")}
              </button>

              {showAddToInvestor && (
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {availableForAdd.length === 0 ? (
                    <p className="text-gray-500 text-sm">
                      {t("admin.investors.noAvailableCompanies")}
                    </p>
                  ) : (
                    availableForAdd.map((company) => (
                      <div
                        key={company.id}
                        className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded"
                      >
                        <span className="text-gray-900 dark:text-white">
                          {company.name}
                        </span>
                        <button
                          onClick={() => addCompanyToInvestor(company.id)}
                          className="text-green-500 hover:text-green-700 text-sm px-2 py-1 rounded"
                        >
                          {t("admin.investors.add")}
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-end">
              <button
                onClick={() =>
                  setViewCompaniesDialog({
                    isOpen: false,
                    investorId: null,
                    investorName: "",
                  })
                }
                className="bg-gray-500 text-white px-4 py-2 rounded-md hover:scale-105 transition"
              >
                {t("admin.investors.close")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InvestorCRUD;
