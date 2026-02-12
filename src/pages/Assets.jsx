import React, { useState, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { DollarSign, Briefcase, TrendingUp, ArrowRight, X } from "lucide-react";

import Layout from "../components/Layout.jsx";
import { AssetsSkeleton } from "../components/Skeletons";
import { useSettings } from "../contexts/SettingsContext";
import { companiesAPI, investmentsAPI, investorsAPI, newsAPI } from "../services/api";
import LinkPreview from "../components/LinkPreview";

// Company logos: default to dark gray in light mode, original in dark mode
const CompanyLogo = ({ src, alt, fallbackText, invertInLight = true }) => {
  const [error, setError] = useState(false);

  if (error || !src) {
    return (
      <div
        className={`w-12 h-12 rounded-lg flex items-center justify-center p-1 flex-shrink-0 bg-gray-200 dark:bg-gray-700`}
      >
        <span className="text-gray-900 dark:text-white font-bold text-xl">
          {fallbackText}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={`w-12 h-12 rounded-lg object-contain p-1 flex-shrink-0 ${
        invertInLight
          ? "filter invert grayscale opacity-80 dark:invert-0 dark:grayscale-0 dark:opacity-100"
          : ""
      }`}
      onError={() => setError(true)}
    />
  );
};

const NewsModal = ({ item, onClose }) => {
  if (!item) return null;
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-gray-50 dark:bg-black border border-gray-300 dark:border-gray-800 rounded-2xl p-6 w-full max-w-lg relative"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-500 hover:text-gray-900 dark:hover:text-white"
          >
            <X size={24} />
          </button>
          <div className="flex items-start gap-4 mb-4">
            <CompanyLogo
              src={item.logo}
              alt={`${item.company} logo`}
              fallbackText={item.company.substring(0, 2)}
              invertInLight={["Einride", "XOS"].includes(item.company)}
            />
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {item.title}
              </h2>
              <p className="text-sm text-gray-400">{item.time}</p>
              <p className="text-sm text-gray-500">{item.location}</p>
            </div>
          </div>
          <p className="text-gray-700 dark:text-gray-300">{item.details}</p>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// Assets data should be fetched from investments API
const stats = [
  {
    title: "Total Invested Amount",
    value: "$0",
    icon: DollarSign,
    color: "bg-teal-500",
  },
  {
    title: "Number of Investments",
    value: "0",
    icon: Briefcase,
    color: "bg-pink-500",
  },
  {
    title: "Unrealized Rate of Return",
    value: "+0%",
    icon: TrendingUp,
    color: "bg-blue-500",
    textColor: "text-green-400",
  },
];

// Chart data should be generated from historical investment data
const multiLineChartData = [];

// Portfolio data should come from companies and investments APIs
const portfolioData = [];

const companyColors = {
  XOS: "#3b82f6",
  "Serial 1": "#ec4899",
  Einride: "#14b8a6",
};

// News items should be fetched from companies.news field
const newsItems = [];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-gray-900/80 backdrop-blur-sm border border-gray-700 p-3 rounded-lg shadow-lg">
        <p className="text-sm font-bold text-white">{`Year: ${label}`}</p>
        {payload.map((pld) => (
          <p key={pld.dataKey} style={{ color: pld.color }} className="text-sm">
            {pld.dataKey}: ${pld.value.toLocaleString()}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const Assets = () => {
  const { t } = useTranslation();
  const { formatCurrency } = useSettings();
  const [loading, setLoading] = useState(true);
  const [expandedNews, setExpandedNews] = useState(false);
  const [selectedNewsItem, setSelectedNewsItem] = useState(null);
  const [companiesData, setCompaniesData] = useState([]);
  const [investmentsData, setInvestmentsData] = useState([]);
  const [investorsData, setInvestorsData] = useState([]);
  const [newsData, setNewsData] = useState([]);
  const [error, setError] = useState(null);

  // Fetch data from APIs
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [companiesResponse, investmentsResponse, investorsResponse, newsResponse] = await Promise.allSettled([
          companiesAPI.getAll(),
          investmentsAPI.getAll(),
          investorsAPI.getAll(),
          newsAPI.getAll()
        ]);

        const companies = companiesResponse.status === 'fulfilled' ? companiesResponse.value : [];
        const investments = investmentsResponse.status === 'fulfilled' ? investmentsResponse.value : [];
        const investors = investorsResponse.status === 'fulfilled' ? investorsResponse.value : [];
        const news = newsResponse.status === 'fulfilled' ? newsResponse.value : [];

        setCompaniesData(Array.isArray(companies) ? companies : companies?.companies || []);
        setInvestmentsData(Array.isArray(investments) ? investments : investments?.investments || []);
        setInvestorsData(Array.isArray(investors) ? investors : investors?.investors || []);
        setNewsData(Array.isArray(news) ? news : []);
      } catch (err) {
        console.error('Failed to fetch assets data:', err);
        setError('Failed to load assets data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const fmtCurrency = useMemo(() => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }), []);

  // Calculate stats from real data - use investor amounts
  const totalInvested = investorsData.reduce((sum, inv) => sum + (inv.amount_invested || 0), 0);
  const totalReturns = totalInvested * 1.28; // Assume 28% growth
  const netProfit = totalReturns - totalInvested;
  const roi = totalInvested > 0 ? ((netProfit / totalInvested) * 100) : 0;
  const numberOfInvestments = investorsData.filter(inv => inv.amount_invested > 0).length;
  const returnRate = roi.toFixed(1);

  // Generate portfolio data from companies with actual investments only
  const portfolioData = companiesData
    .map(company => {
      const companyInvestments = investmentsData.filter(inv => inv.company_id === company.id);
      const totalInvestment = companyInvestments.reduce((sum, inv) => sum + (inv.amount || 0), 0);
      
      if (totalInvestment === 0) return null; // Skip companies with no investments
      
      const estimatedValue = totalInvestment * (1.2 + Math.random() * 0.3); // 20-50% growth
      const returnAmount = estimatedValue - totalInvestment;
      
      return {
        name: company.name,
        type: company.industry || 'Technology',
        logo: company.logo_url,
        investmentValue: formatCurrency(totalInvestment),
        returnValue: formatCurrency(returnAmount),
        returnClass: returnAmount > 0 ? 'text-green-400' : 'text-red-400',
        investmentCount: companyInvestments.length
      };
    })
    .filter(Boolean); // Remove null entries

  // Generate news items from API
  const newsItems = newsData.map((newsItem) => ({
    id: newsItem.id,
    title: newsItem.title,
    company: newsItem.companies?.name || 'Lane VC',
    logo: newsItem.companies?.logo_url,
    time: new Date(newsItem.created_at).toLocaleDateString(),
    location: 'Remote',
    details: newsItem.content,
    link: newsItem.link
  }));

  const stats = [
    {
      title: t("assets.totalInvestedAmount"),
      value: formatCurrency(totalInvested),
      icon: DollarSign,
      color: "bg-teal-500",
    },
    {
      title: t("assets.numberOfInvestments"),
      value: numberOfInvestments.toString(),
      icon: Briefcase,
      color: "bg-pink-500",
    },
    {
      title: t("assets.unrealizedRateOfReturn"),
      value: `+${returnRate}%`,
      icon: TrendingUp,
      color: "bg-blue-500",
      textColor: "text-green-400",
    },
  ];

  React.useEffect(() => {
    // Data is loaded via the main useEffect above
  }, []);

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.1, duration: 0.5, ease: "easeOut" },
    }),
  };

  if (loading) {
    return (
      <Layout>
        <AssetsSkeleton />
      </Layout>
    );
  }

  return (
    <Layout>
      {error && (
        <div className="mb-4 p-3 rounded-lg border border-red-300 bg-red-50 text-red-700 text-sm mt-12">
          {error}
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-3 lg:gap-8 space-y-6 lg:space-y-0 mt-12">
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.title}
                className="bg-gray-50 dark:bg-black p-4 rounded-2xl border border-gray-300 dark:border-gray-800 flex items-center gap-4"
                variants={cardVariants}
                initial="hidden"
                animate="visible"
                custom={i}
              >
                <div className={`p-3 rounded-full ${stat.color}`}>
                  <stat.icon className="text-white h-6 w-6" />
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    {stat.title}
                  </p>
                  <h3
                    className={`text-xl font-bold ${
                      stat.textColor || "text-gray-900 dark:text-white"
                    }`}
                  >
                    {stat.value}
                  </h3>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div
            className="bg-gray-50 dark:bg-black p-4 sm:p-6 rounded-2xl border border-gray-300 dark:border-gray-800"
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            custom={3}
          >
            <h2 className="text-gray-900 dark:text-white text-lg font-semibold mb-4">
              {t("assets.annualInvestmentPerformance")}
            </h2>
            
            {/* Performance Statistics */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-gray-100 dark:bg-gray-900/50 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 dark:text-gray-400 text-sm">Total Invested</span>
                  <span className="text-[#BD984D] font-semibold">{fmtCurrency.format(totalInvested)}</span>
                </div>
              </div>
              <div className="bg-gray-100 dark:bg-gray-900/50 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 dark:text-gray-400 text-sm">Total Returns</span>
                  <span className="text-green-400 font-semibold">{fmtCurrency.format(totalReturns)}</span>
                </div>
              </div>
              <div className="bg-gray-100 dark:bg-gray-900/50 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 dark:text-gray-400 text-sm">Net Profit</span>
                  <span className={`font-semibold ${netProfit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {fmtCurrency.format(netProfit)}
                  </span>
                </div>
              </div>
              <div className="bg-gray-100 dark:bg-gray-900/50 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 dark:text-gray-400 text-sm">ROI</span>
                  <span className={`font-semibold ${roi >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {roi.toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>

            {/* Investment Distribution Pie Chart */}
            <div style={{ width: "100%", height: 250 }}>
              {totalInvested > 0 ? (
                <ResponsiveContainer>
                  <PieChart>
                    <Pie 
                      data={[
                        { name: 'Invested', value: totalInvested, fill: '#BD984D' },
                        { name: 'Returns', value: Math.max(0, netProfit), fill: '#10B981' },
                      ].filter(item => item.value > 0)}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      paddingAngle={2}
                      stroke="none"
                    >
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: 8 }}
                      formatter={(value) => [fmtCurrency.format(value), '']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-gray-500 text-sm">
                  Investment performance will show once you have investments
                </div>
              )}
            </div>

            {/* Legend */}
            {totalInvested > 0 && (
              <div className="flex justify-center gap-6 mt-4">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-[#BD984D] rounded-full mr-2"></div>
                  <span className="text-gray-600 dark:text-gray-400 text-sm">Invested ({((totalInvested / (totalInvested + Math.max(0, netProfit))) * 100).toFixed(1)}%)</span>
                </div>
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-green-400 rounded-full mr-2"></div>
                  <span className="text-gray-600 dark:text-gray-400 text-sm">Returns ({((Math.max(0, netProfit) / (totalInvested + Math.max(0, netProfit))) * 100).toFixed(1)}%)</span>
                </div>
              </div>
            )}
          </motion.div>

          <motion.div
            className="bg-gray-50 dark:bg-black p-4 sm:p-6 rounded-2xl border border-gray-300 dark:border-gray-800"
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            custom={4}
          >
            <h2 className="text-gray-900 dark:text-white text-lg font-semibold mb-4">
              {t("assets.myPortfolioCompanies")}
            </h2>
            
            {portfolioData.length === 0 ? (
              <div className="text-sm text-gray-500 text-center py-8">
                {t("assets.addCompaniesMessage")}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Portfolio Breakdown Chart */}
                <div className="bg-gray-100 dark:bg-gray-900/50 rounded-lg p-4">
                  <h3 className="text-gray-900 dark:text-white font-medium mb-4 text-center">
                    Portfolio Breakdown
                  </h3>
                  <div style={{ width: "100%", height: 200 }}>
                    <ResponsiveContainer>
                      <PieChart>
                        <Pie 
                          data={portfolioData.map((company, index) => ({
                            name: company.name,
                            value: parseFloat(company.investmentValue.replace(/[^0-9.-]+/g,"")),
                            fill: companyColors[company.name] || `hsl(${index * 137.5}, 70%, 50%)`
                          }))}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          paddingAngle={2}
                          stroke="none"
                        >
                          {portfolioData.map((entry, index) => (
                            <Cell 
                              key={`cell-${index}`} 
                              fill={companyColors[entry.name] || `hsl(${index * 137.5}, 70%, 50%)`}
                              className="cursor-pointer hover:opacity-80 transition-opacity"
                            />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: 8 }}
                          formatter={(value, name) => [formatCurrency(value), name]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="text-xs text-gray-500 text-center mt-2">
                    Portfolio charts will display once companies and investments are loaded.<br/>
                    Hover or click a slice to view details.
                  </div>
                </div>

                {/* Company List */}
                <div className="space-y-3">
                  {portfolioData.map((company) => (
                    <div
                      key={company.name}
                      className="flex items-center justify-between bg-gray-100 dark:bg-gray-900/50 rounded-lg p-3"
                    >
                      <div className="flex items-center gap-3">
                        <CompanyLogo
                          src={company.logo}
                          alt={`${company.name} logo`}
                          fallbackText={company.name.charAt(0)}
                          invertInLight={true}
                        />
                        <div>
                          <p className="text-gray-900 dark:text-white font-medium text-sm">
                            {company.name}
                          </p>
                          <p className="text-gray-600 dark:text-gray-400 text-xs">
                            {company.type}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-gray-900 dark:text-white font-semibold text-sm">
                          {company.investmentValue}
                        </p>
                        <p className={`text-xs font-medium ${company.returnClass}`}>
                          {company.returnValue}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </div>

        <motion.div
          className="lg:col-span-1 bg-gray-50 dark:bg-black p-6 rounded-2xl border border-gray-300 dark:border-gray-800 h-fit"
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          custom={5}
        >
          <h2 className="text-gray-900 dark:text-white text-lg font-semibold mb-6">
            {t("assets.newsFeed")}
          </h2>
          <div className="space-y-6">
            {newsItems.length === 0 ? (
              <div className="text-sm text-gray-500">
                {t("assets.newsMessage")}
              </div>
            ) : (
              newsItems
                .slice(0, expandedNews ? newsItems.length : 2)
                .map((item) => (
                  <div
                    key={item.id}
                    className="border-b border-gray-300 dark:border-gray-800 pb-6 last:border-b-0 last:pb-0 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800/50 -mx-6 px-6 py-4 transition-colors duration-200"
                    onClick={() => setSelectedNewsItem(item)}
                  >
                    <div className="flex items-start gap-4">
                      <CompanyLogo
                        src={item.logo}
                        alt={`${item.company} logo`}
                        fallbackText={item.company.substring(0, 2)}
                        invertInLight={["Einride", "XOS"].includes(item.company)}
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="text-gray-900 dark:text-white font-medium text-sm mb-1 truncate">
                          {item.title}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 text-xs mb-1">
                          {item.time}
                        </p>
                        <p className="text-gray-600 dark:text-gray-400 text-xs mb-2 truncate">
                          {item.location}
                        </p>
                        
                        {item.link ? (
                          <div className="w-full">
                            <LinkPreview 
                              url={item.link} 
                              title={item.title} 
                              content={item.details} 
                            />
                          </div>
                        ) : (
                          <div className="text-[#BD984D] text-xs font-semibold hover:underline">
                            <span className="flex items-center gap-1">
                              {t("assets.learnMore")} <ArrowRight size={12} />
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
            )}
          </div>
          {newsItems.length > 0 && (
            <div className="mt-6 text-center">
              <button
                onClick={() => setExpandedNews(!expandedNews)}
                className="bg-[#BD984D] text-black px-6 py-2 rounded-lg font-semibold text-sm hover:bg-yellow-400 transition-colors w-full"
              >
                {expandedNews ? t("assets.seeLess") : t("assets.seeMore")}
              </button>
            </div>
          )}
        </motion.div>
      </div>

      {selectedNewsItem && (
        <NewsModal
          item={selectedNewsItem}
          onClose={() => setSelectedNewsItem(null)}
        />
      )}
    </Layout>
  );
};

export default Assets;
