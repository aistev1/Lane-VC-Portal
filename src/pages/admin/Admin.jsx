import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { adminAPI } from "../../services/api";

import {
  Users,
  DollarSign,
  Receipt,
  TrendingUp,
  FileSpreadsheet,
  FileText,
  FileImage,
  Presentation,
} from "lucide-react";

import Layout from "../../components/admin/Layout.jsx";
import ErrorBoundary from "../../components/ErrorBoundary";
import {
  ContentSkeleton,
  TableSkeleton,
  DashboardSkeleton,
} from "../../components/Skeletons.jsx";

// Helper currency formatter
const fmt = (n) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(n || 0));

// Chart data should be fetched from analytics/revenue API
const chartData = [];

// Documents should be fetched from documents API
const documents = [];
const hasChartData = Array.isArray(chartData) && chartData.length > 0;

const Admin = () => {
  const { t } = useTranslation();
  const [investors, setInvestors] = useState([]);
  const [investorCount, setInvestorCount] = useState(0);
  const [income, setIncome] = useState(0);
  const [expense, setExpense] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInvestors = async () => {
      try {
        const [list, stats] = await Promise.all([
          adminAPI.getInvestors(),
          adminAPI.getDashboard(),
        ]);
        setInvestors((list || []).slice(0, 3));
        setInvestorCount(
          (stats && stats.totalInvestors) || (list || []).length || 0
        );
        setIncome(stats?.income || 0);
        setExpense(stats?.expense || 0);
        setTotalRevenue(stats?.totalRevenue || 0);
      } catch (error) {
        console.error("Failed to fetch investors:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchInvestors();
  }, []);

  // Stats from database
  const stats = [
    {
      title: t("admin.dashboard.investors"),
      value: String(investorCount),
      icon: Users,
      color: "bg-yellow-500",
    },
    {
      title: t("AUM (Assets Under Management)"),
      value: fmt(income),
      icon: DollarSign,
      color: "bg-blue-500",
    },
    {
      title: t("MOIC (Multiple on Invested Capital)"),
      value: fmt(expense),
      icon: Receipt,
      color: "bg-pink-500",
    },
    {
      title: t("IRR (Internal Rate of Return)"),
      value: fmt(totalRevenue),
      icon: TrendingUp,
      color: "bg-teal-500",
    },
  ];

  return (
    <Layout>
      <ErrorBoundary>
      {loading && (
        <div className="mt-6">
          <DashboardSkeleton />
        </div>
      )}
      {!loading && (
        <div className="space-y-4 sm:space-y-6">
          {/* Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.title}
                className="bg-gradient-to-b from-white to-[#F8F8F8] dark:from-[#121212] dark:to-black p-1.5 sm:p-2.5 md:p-4 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm flex items-center gap-1.5 sm:gap-2.5 min-w-0"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
              >
                <div
                  className={`w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center rounded-full ring-2 sm:ring-4 ring-black/5 dark:ring-white/10 flex-shrink-0 ${stat.color}`}
                >
                  <stat.icon className="text-white h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-gray-500 dark:text-gray-400 text-[10px] sm:text-xs truncate">
                    {stat.title}
                  </p>
                  <h3 className="text-base sm:text-lg md:text-2xl font-bold text-gray-900 dark:text-white truncate">
                    {stat.value}
                  </h3>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Investors Table */}
          <motion.section
            className="bg-gradient-to-b from-white to-[#F8F8F8] dark:from-[#121212] dark:to-black p-3 sm:p-4 md:p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="flex justify-between items-center mb-3 sm:mb-4">
              <h3 className="text-base sm:text-lg md:text-xl font-semibold text-gray-900 dark:text-white">
                {t("admin.dashboard.listOfInvestors")}
              </h3>
              <Link to="/investors">
                <button className="text-sm text-[#BD984D] hover:underline flex-shrink-0">
                  {t("admin.dashboard.viewAll")}
                </button>
              </Link>
            </div>
            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left min-w-[600px] rounded-xl overflow-hidden">
                <thead className="text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700 bg-[#F5F5F5] dark:bg-[#1a1a1a]">
                  <tr>
                    <th className="p-2 sm:p-3 text-xs sm:text-sm">
                      {t("admin.dashboard.slNo")}
                    </th>
                    <th className="p-2 sm:p-3 text-xs sm:text-sm">
                      {t("admin.dashboard.name")}
                    </th>
                    <th className="p-2 sm:p-3 text-xs sm:text-sm">
                      {t("admin.dashboard.company")}
                    </th>
                    <th className="p-2 sm:p-3 text-xs sm:text-sm">
                      {t("admin.dashboard.duration")}
                    </th>
                    <th className="p-2 sm:p-3 text-xs sm:text-sm">
                      {t("admin.dashboard.gender")}
                    </th>
                    <th className="p-2 sm:p-3 text-xs sm:text-sm">
                      {t("admin.dashboard.email")}
                    </th>
                    <th className="p-2 sm:p-3 text-xs sm:text-sm">
                      {t("admin.dashboard.action")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="7" className="p-4 text-center text-gray-500">
                        {t("admin.dashboard.loadingInvestors")}
                      </td>
                    </tr>
                  ) : investors.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="p-4 text-center text-gray-500">
                        {t("admin.dashboard.noInvestors")}
                      </td>
                    </tr>
                  ) : (
                    investors.map((investor, index) => (
                      <tr
                        key={investor.id || investor.email}
                        className="border-b border-gray-200 dark:border-gray-800 hover:bg-gray-100/70 dark:hover:bg-gray-900/50"
                      >
                        <td className="p-2 sm:p-3 text-xs sm:text-sm">
                          0{index + 1}.
                        </td>
                        <td className="p-2 sm:p-3 whitespace-nowrap text-xs sm:text-sm">
                          {investor.name}
                        </td>
                        <td className="p-2 sm:p-3 text-xs sm:text-sm">
                          {investor.company}
                        </td>
                        <td className="p-2 sm:p-3 whitespace-nowrap text-xs sm:text-sm">
                          {investor.duration}
                        </td>
                        <td className="p-2 sm:p-3 text-xs sm:text-sm">
                          {investor.gender}
                        </td>
                        <td className="p-2 sm:p-3 text-xs sm:text-sm">
                          {investor.email}
                        </td>
                        <td className="p-2 sm:p-3">
                          <button className="bg-red-500 text-white px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm hover:bg-red-600 transition-colors">
                            {t("admin.dashboard.delete")}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="md:hidden space-y-2">
              {loading ? (
                <div className="text-center text-gray-500 py-4">
                  {t("admin.dashboard.loadingInvestors")}
                </div>
              ) : investors.length === 0 ? (
                <div className="text-center text-gray-500 py-4">
                  {t("admin.dashboard.noInvestors")}
                </div>
              ) : (
                investors.map((inv, i) => (
                  <div
                    key={inv.id || inv.email}
                    className="bg-white dark:bg-[#121212] border border-gray-200 dark:border-gray-800 rounded-xl p-3 flex items-start gap-3"
                  >
                    <div className="w-8 h-8 rounded-full bg-[#BD984D]/20 text-[#BD984D] flex items-center justify-center text-xs font-bold flex-shrink-0">
                      {String(i + 1).padStart(2, "0")}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-medium text-gray-900 dark:text-white text-sm truncate">
                          {inv.name}
                        </p>
                        <span className="text-xs text-gray-500 whitespace-nowrap">
                          {inv.duration}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 truncate">
                        {inv.company}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {inv.email}
                      </p>
                    </div>
                    <button className="border border-red-500 text-red-500 px-2 py-0.5 rounded-full text-xs hover:bg-red-500 hover:text-white flex-shrink-0">
                      {t("admin.dashboard.delete")}
                    </button>
                  </div>
                ))
              )}
            </div>
          </motion.section>

          {/* Analytics and Documents */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4">
            <motion.section
              className="lg:col-span-2 bg-gradient-to-b from-white to-[#F8F8F8] dark:from-[#121212] dark:to-black p-3 sm:p-4 md:p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.25 }}
            >
              <h3 className="text-base sm:text-lg md:text-xl font-semibold text-gray-900 dark:text-white mb-1">
                {t("admin.dashboard.analyticsOverview")}
              </h3>
              <p className="text-gray-400 text-xs sm:text-sm mb-3 sm:mb-4">
                <span className="font-bold text-gray-900 dark:text-white">
                  $7,560
                </span>{" "}
                Spent &{" "}
                <span className="font-bold text-gray-900 dark:text-white">
                  $50,420
                </span>{" "}
                Earned in This Week
              </p>
              <div
                className="bg-[#F0F0F0] dark:bg-[#0a0a0a] border border-gray-200 dark:border-gray-700 rounded-xl p-2 overflow-x-auto"
                style={{ width: "100%", height: 240, minHeight: 200 }}
              >
                {hasChartData ? (
                  <ResponsiveContainer>
                    <BarChart
                      data={chartData}
                      margin={{ top: 5, right: 20, left: -10, bottom: 5 }}
                    >
                      <XAxis
                        dataKey="name"
                        tick={{ fill: "#9ca3af" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fill: "#9ca3af" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#1f2937",
                          border: "none",
                          borderRadius: "8px",
                        }}
                        cursor={{ fill: "rgba(189, 152, 77, 0.1)" }}
                      />
                      <Legend iconType="circle" />
                      <Bar
                        dataKey="Expenditure"
                        fill="#3b82f6"
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar
                        dataKey="Revenue"
                        fill="#f59e0b"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-sm text-gray-500">
                    Analytics will render once revenue and expenditure data are
                    available.
                  </div>
                )}
              </div>
            </motion.section>
            <motion.section
              className="bg-gradient-to-b from-white to-[#F8F8F8] dark:from-[#121212] dark:to-black p-3 sm:p-4 md:p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <div className="flex justify-between items-center mb-3 sm:mb-4">
                <h3 className="text-base sm:text-lg md:text-xl font-semibold text-gray-900 dark:text-white">
                  {t("admin.dashboard.documentsUploaded")}
                </h3>
                <Link to="/documentsadmin">
                  <button className="text-sm text-[#BD984D] hover:underline flex-shrink-0">
                    View all
                  </button>
                </Link>
              </div>
              <div className="space-y-3">
                {documents.length === 0 ? (
                  <div className="text-sm text-gray-500">
                    {t("admin.dashboard.noDocuments")}
                  </div>
                ) : (
                  documents.map((doc) => (
                    <div
                      key={doc.name}
                      className="flex items-center gap-4 p-3 rounded-lg border border-transparent hover:border-gray-200 dark:hover:border-gray-700 hover:bg-gray-100/70 dark:hover:bg-gray-800/60 transition-colors"
                    >
                      <div className="p-3 bg-gray-200 dark:bg-gray-700/50 rounded-lg shadow-sm">
                        <doc.icon className="h-6 w-6 text-[#BD984D]" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 dark:text-white">
                          {doc.name}
                        </p>
                        <p className="text-xs text-gray-400">{doc.time}</p>
                      </div>
                      <p className="text-sm text-gray-500">{doc.ext}</p>
                    </div>
                  ))
                )}
              </div>
            </motion.section>
          </div>
        </div>
      )}
      </ErrorBoundary>
    </Layout>
  );
};

export default Admin;
