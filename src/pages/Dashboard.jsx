import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useSettings } from "../contexts/SettingsContext";
import "../App.css";
import Layout from "../components/Layout";
import {
  documentsAPI,
  companiesAPI,
  investorsAPI,
  investmentsAPI,
  newsAPI,
} from "../services/api";
import { ContentSkeleton, DashboardSkeleton } from "../components/Skeletons";
import { downloadDocument } from "../utils/downloadDocument";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

export default function Dashboard() {
  const { t } = useTranslation();
  const { formatCurrency } = useSettings();
  // State for data from API
  const [documentsData, setDocumentsData] = useState([]);
  const [companiesData, setCompaniesData] = useState([]);
  const [investorsData, setInvestorsData] = useState([]);
  const [investmentsData, setInvestmentsData] = useState([]);
  const [newsFeed, setNewsFeed] = useState([]);
  const [newsItems, setNewsItems] = useState([]);
  const [investors, setInvestors] = useState([]);
  const [userInvestors, setUserInvestors] = useState([]);
  const [assignedCompanies, setAssignedCompanies] = useState([]);
  const [error, setError] = useState(null);

  const [loading, setLoading] = useState(true);

  // Fetch data from API on mount
  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        setLoading(false);
        setError("Please log in to view dashboard data.");
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const results = await Promise.allSettled([
          documentsAPI.getAll({ timeoutMs: 8000 }),
          companiesAPI.getAll({ timeoutMs: 8000 }),
          investorsAPI.getAll({ timeoutMs: 8000 }),
          investmentsAPI.getAll(),
          newsAPI.getAll(),
        ]);

        const docs = results[0].status === "fulfilled" ? results[0].value : [];
        const comps = results[1].status === "fulfilled" ? results[1].value : [];
        const invsRaw =
          results[2].status === "fulfilled" ? results[2].value : [];
        const investmentsRaw =
          results[3].status === "fulfilled" ? results[3].value : [];
        const newsRaw =
          results[4].status === "fulfilled" ? results[4].value : [];

        setDocumentsData(docs);
        setCompaniesData(comps);
        const investorsArray = Array.isArray(invsRaw)
          ? invsRaw
          : invsRaw?.investors
          ? invsRaw.investors
          : [];
        setInvestorsData(investorsArray);
        console.log('Investors data:', investorsArray);
        console.log('Current user ID:', localStorage.getItem('userId'));
        console.log('Current user email:', localStorage.getItem('userEmail'));
        const investmentsArray = Array.isArray(investmentsRaw)
          ? investmentsRaw
          : investmentsRaw?.investments
          ? investmentsRaw.investments
          : [];
        setInvestmentsData(investmentsArray);
    // Get current user info from auth
    const currentUserEmail = localStorage.getItem('userEmail') || 'user@example.com';
    const currentUserId = '1eb5af8f-6c62-4b2e-8721-780c6841f9fa'; // From the auth log
    
    // Filter investors data for current user
    const filteredUserInvestors = investorsArray.filter(inv => 
      inv.email === currentUserEmail || inv.profile_id === currentUserId
    );
    setUserInvestors(filteredUserInvestors);
    console.log('User investors:', filteredUserInvestors);
    
    // Fetch assigned companies for current investor
    if (filteredUserInvestors.length > 0) {
      const investorId = filteredUserInvestors[0].id;
      try {
        const assignedComps = await investorsAPI.getAssignedCompanies(investorId);
        setAssignedCompanies(Array.isArray(assignedComps) ? assignedComps : []);
        console.log('Assigned companies:', assignedComps);
      } catch (err) {
        console.error('Error fetching assigned companies:', err);
        setAssignedCompanies([]);
      }
    }

        const errors = [];
        if (results[0].status === "rejected")
          errors.push(`Documents: ${results[0].reason?.message || "failed"}`);
        if (results[1].status === "rejected")
          errors.push(`Companies: ${results[1].reason?.message || "failed"}`);
        if (results[2].status === "rejected")
          errors.push(`Investors: ${results[2].reason?.message || "failed"}`);
        if (results[3].status === "rejected")
          errors.push(`Investments: ${results[3].reason?.message || "failed"}`);
        if (results[4].status === "rejected")
          errors.push(`News: ${results[4].reason?.message || "failed"}`);
        if (errors.length) {
          setError(errors.join(" | "));
        }

        // Define companiesArray first for use in news transformation
        const allNews = [];
        const companiesArray = Array.isArray(comps) ? comps : [];

        // Transform news data from API into newsFeed format
        const newsAPIArray = Array.isArray(newsRaw) ? newsRaw : [];
        console.log('News from API:', newsAPIArray);
        console.log('Companies:', companiesArray);
        
        // Filter news to only include items from the last 24 hours
        const now = new Date();
        const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        
        const recentNews = newsAPIArray.filter((news) => {
          const newsDate = new Date(news.created_at);
          return newsDate >= twentyFourHoursAgo;
        });
        
        console.log('News from last 24 hours:', recentNews);
        
        const transformedNews = recentNews.map((news) => {
          const createdDate = new Date(news.created_at).toLocaleDateString();
          
          return {
            id: news.id,
            title: news.title,
            summary: news.content?.substring(0, 150) || news.title,
            fullContent: news.content || news.title,
            company: news.companies?.name || "Lane VC",
            date: createdDate,
            timestamp: new Date(news.created_at).toLocaleString(),
            type: "News Update",
            urgent: false,
            read: false,
            impact: "Strategic",
            relevance: "High",
          };
        });
        
        console.log('Transformed news:', transformedNews);
        
        // Sort by date descending (latest first)
        transformedNews.sort((a, b) => new Date(b.date) - new Date(a.date));
        setNewsFeed(transformedNews);

        // Generate news items from companies.news field
        companiesArray.forEach((company, idx) => {
          if (company.news) {
            // Handle both array and object formats
            const newsArray = Array.isArray(company.news) ? company.news : 
              (typeof company.news === 'object' ? Object.values(company.news) : [company.news]);
            
            newsArray.forEach((newsItem, newsIdx) => {
              // Handle both string and object news items
              const newsTitle = typeof newsItem === 'string' ? newsItem : 
                (newsItem?.title || newsItem?.content || 'Company Update');
              
              allNews.push({
                id: `${idx}-${newsIdx}`,
                title: newsTitle,
                company: company.name,
                date: new Date().toISOString().split("T")[0],
                summary: newsTitle,
                image: company.logo_url || "/default-logo.png",
                category: "Company Update",
                likes: 0,
                shares: 0,
                isBookmarked: false,
              });
            });
          }
        });
        setNewsItems(allNews);
      } catch (err) {
        console.error("Failed to fetch data:", err);
        setError(
          err?.message || "Unable to load dashboard data. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []); // Legacy hardcoded data (kept as fallback)
  // Use API data or fallback to empty for demo
  const displayDocuments = documentsData.length > 0 ? documentsData : [];
  const displayCompanies = companiesData.length > 0 ? companiesData : [];

  const fallbackDocumentsData = [
    {
      description: "Investment",
      category: "Cashflow",
      type: ".xlsx",
      time: "12:30 AM",
      date: "28 Jan 2025",
      size: "50kb",
      file: "Download",
      tab: "All Documents",
    },
    {
      description: "Investor meeting minutes",
      category: "Minutes",
      type: ".docx",
      time: "10:40 AM",
      date: "25 Jan 2025",
      size: "33kb",
      file: "Download",
      tab: "All Documents",
    },
    {
      description: "Serial 1 Project Proposal",
      category: "Proposals",
      type: ".ppt",
      time: "10:40 AM",
      date: "20 Jan 2025",
      size: "5mb",
      file: "Download",
      tab: "All Documents",
    },
    {
      description: "Year Budget",
      category: "Signed agreement",
      type: ".csv",
      time: "03:29 PM",
      date: "15 Jan 2025",
      size: "2mb",
      file: "Download",
      tab: "Signed Agreements",
    },
    {
      description: "Einride new model",
      category: "Images",
      type: ".jpg",
      time: "10:40 AM",
      date: "14 Jan 2025",
      size: "3mb",
      file: "Download",
      tab: "All Documents",
    },
    // Documents will be fetched from API via useEffect
  ];

  // Company news will be fetched from API or derived from companies.news field

  // News feed will be populated from company news data

  const [expandedNewsId, setExpandedNewsId] = useState(null);
  const [expandedFeedNewsId, setExpandedFeedNewsId] = useState(null);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [selectedCompany, setSelectedCompany] = useState("All Companies");
  const [showAllNews, setShowAllNews] = useState(false);
  const [activeTab, setActiveTab] = useState("All Documents");
  const [showThisYear, setShowThisYear] = useState(true);
  const [showLastYear, setShowLastYear] = useState(true);

  // Chart data - can be calculated from API data or fetched separately
  const performanceData = [];

  // Get unique companies for filter
  const companies = [
    "All Companies",
    ...new Set(newsItems.map((news) => news.company)),
  ];

  const normalizedInvestments = Array.isArray(investmentsData)
    ? investmentsData
    : [];
  const totalInvestment = normalizedInvestments.reduce(
    (sum, inv) => sum + (Number(inv.amount) || 0),
    0
  );

  // Portfolio breakdown - Use assigned companies if available, otherwise use investment data
  const portfolioInvestments = assignedCompanies.length > 0
    ? assignedCompanies.map(company => {
        // Use breakdown amount if available (from company.amount field)
        // Otherwise fall back to investment data
        let companyValue = 0;
        
        if (company.amount && Number(company.amount) > 0) {
          // Use the breakdown amount set by admin
          companyValue = Number(company.amount);
        } else {
          // Fall back to investment data
          const companyInvestments = normalizedInvestments.filter(inv => {
            const companyId = inv.company_id ?? inv.companyId;
            return companyId === company.id;
          });
          companyValue = companyInvestments.reduce(
            (sum, inv) => sum + (Number(inv.amount) || 0),
            0
          );
        }
        
        return {
          id: company.id,
          name: company.name,
          value: companyValue > 0 ? companyValue : (company.valuation || 0)
        };
      })
    : companiesData
        .map(company => {
          const companyInvestments = normalizedInvestments.filter(inv => {
            const companyId = inv.company_id ?? inv.companyId;
            return companyId === company.id;
          });
          const totalCompanyInvestment = companyInvestments.reduce(
            (sum, inv) => sum + (Number(inv.amount) || 0),
            0
          );
          return totalCompanyInvestment > 0
            ? { id: company.id, name: company.name, value: totalCompanyInvestment }
            : null;
        })
        .filter(Boolean);
  
  const totalPortfolioValue = portfolioInvestments.reduce((sum, p) => sum + p.value, 0);
  const portfolioData = portfolioInvestments.map(item => ({
    ...item,
    value: totalPortfolioValue > 0 ? Math.round((item.value / totalPortfolioValue) * 100) : 0
  }));
  const COLORS = ["#EF4444", "#10B981", "#3B82F6", "magenta"];
  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem("auth") !== "true") {
      navigate("/");
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("auth");
    localStorage.removeItem("loggedIn");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("role");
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
      console.error("Download failed:", err);
      alert(err?.message || "Download failed. Please try again.");
    }
  };

  if (loading) {
    return (
      <Layout handleLogout={handleLogout}>
        <DashboardSkeleton />
      </Layout>
    );
  }

  // Filter news by selected company
  const filteredNews =
    selectedCompany === "All Companies"
      ? newsItems
      : newsItems.filter((news) => news.company === selectedCompany);

  // Interactive functions
  const toggleNewsExpansion = (newsId) => {
    setExpandedNewsId(expandedNewsId === newsId ? null : newsId);
  };

  const toggleFeedNewsExpansion = (newsId) => {
    setExpandedFeedNewsId(expandedFeedNewsId === newsId ? null : newsId);
  };

  const toggleBookmark = (newsId) => {
    setNewsItems(
      newsItems.map((news) =>
        news.id === newsId
          ? { ...news, isBookmarked: !news.isBookmarked }
          : news
      )
    );
  };

  const handleLike = (newsId) => {
    setNewsItems(
      newsItems.map((news) =>
        news.id === newsId ? { ...news, likes: news.likes + 1 } : news
      )
    );
  };

  const handleShare = (newsId) => {
    setNewsItems(
      newsItems.map((news) =>
        news.id === newsId ? { ...news, shares: news.shares + 1 } : news
      )
    );
    // In a real app, this would open a share dialog
    alert("Share functionality would open here!");
  };

  const markNewsAsRead = (newsId) => {
    setNewsFeed(
      newsFeed.map((news) =>
        news.id === newsId ? { ...news, read: true } : news
      )
    );
  };

  const getNewsTypeColor = (type) => {
    switch (type) {
      case "portfolio":
        return "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-300";
      case "opportunity":
        return "bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300";
      case "announcement":
        return "bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-300";
      case "research":
        return "bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-300";
      default:
        return "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300";
    }
  };

  return (
    <Layout handleLogout={handleLogout}>
      <div className="text-gray-900 dark:text-white">
        {error && (
          <div className="mb-4 p-3 rounded-lg border border-red-300 bg-red-50 text-red-700 text-sm">
            {error}
          </div>
        )}
        {/* ---------- NEWS FEED WIDGET (ADDED AS FIRST ELEMENT) ---------- */}
        <div className="bg-gradient-to-b from-white to-[#F8F8F8] dark:from-[#121212] dark:to-black rounded-2xl p-4 sm:p-6 border border-gray-200 dark:border-gray-800 shadow-sm mt-12 sm:mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[#BD984D] font-semibold text-lg sm:text-xl">
              {t("dashboard.newsUpdates")}
            </h3>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <span className="w-6 h-6 bg-green-500 rounded-full animate-pulse"></span>
              {t("dashboard.liveUpdates")}
            </div>
          </div>
          <div className="space-y-3">
            {newsFeed
              .slice(0, showAllNews ? newsFeed.length : 3)
              .map((news) => (
                <div
                  key={news.id}
                  className={`p-3 rounded-lg border-l-4 cursor-pointer transition-all hover:scale-[1.02] ${
                    news.urgent
                      ? "bg-yellow-50 dark:bg-black border-l-yellow-500"
                      : "bg-gray-50 dark:bg-black border-l-gray-300 dark:border-l-yellow-500"
                  } ${
                    !news.read ? "ring-2 ring-[#BD984D] ring-opacity-50" : ""
                  }`}
                  onClick={() => {
                    markNewsAsRead(news.id);
                    toggleFeedNewsExpansion(news.id);
                  }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p
                        className={`text-sm font-medium mb-1 ${
                          !news.read
                            ? "text-gray-900 dark:text-white font-semibold"
                            : "text-gray-700 dark:text-gray-300"
                        }`}
                      >
                        {news.title}
                        {!news.read && (
                          <span className="ml-2 w-2 h-2 bg-[#BD984D] rounded-full inline-block"></span>
                        )}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span
                          className={`px-2 py-1 rounded-full ${getNewsTypeColor(
                            news.type
                          )}`}
                        >
                          {news.type}
                        </span>
                        <span>{news.timestamp}</span>
                      </div>
                    </div>
                    {news.urgent && (
                      <span className="px-2 py-1 text-xs bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-300 rounded-full whitespace-nowrap">
                        Urgent
                      </span>
                    )}
                  </div>

                  {/* Summary (shown when not expanded) */}
                  {expandedFeedNewsId !== news.id && (
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                      {news.summary}
                    </p>
                  )}

                  {/* Expanded Content */}
                  {expandedFeedNewsId === news.id && (
                    <div className="mt-3 p-3 bg-white dark:bg-black rounded-lg border border-gray-200 dark:border-gray-700">
                      <div className="flex items-center gap-4 mb-3 text-xs">
                        <span
                          className={`px-2 py-1 rounded-full ${
                            news.impact === "Positive" ||
                            news.impact === "High Growth Potential"
                              ? "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-300"
                              : news.impact === "Strategic"
                              ? "bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300"
                              : "bg-gray-100 dark:bg-black text-gray-800 dark:text-gray-300"
                          }`}
                        >
                          Impact: {news.impact}
                        </span>
                        <span
                          className={`px-2 py-1 rounded-full ${
                            news.relevance === "High"
                              ? "bg-[#BD984D]/20 text-[#BD984D]"
                              : "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300"
                          }`}
                        >
                          Relevance: {news.relevance}
                        </span>
                      </div>

                      <p className="text-sm text-gray-600 dark:text-gray-300 mb-3 whitespace-pre-line">
                        {news.fullContent}
                      </p>

                      <div className="flex justify-between items-center pt-2 border-t border-gray-200 dark:border-gray-600">
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <span>Source: Lane VC Internal</span>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            alert("Opening detailed report...");
                          }}
                          className="text-[#BD984D] hover:underline text-xs font-medium"
                        >
                          View Detailed Report →
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
          </div>
          <div className="mt-4 flex justify-between items-center">
            <button
              className="text-[#BD984D] hover:underline text-sm font-medium"
              onClick={() => setShowAllNews(!showAllNews)}
            >
              {showAllNews ? "Show Less" : "View All News"}
            </button>
            <span className="text-xs text-gray-500">
              {newsFeed.filter((news) => !news.read).length} unread
            </span>
          </div>
        </div>

        {/* ---------- TOP SECTION ---------- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
          {/* Stats Overview */}
          <div className="bg-gradient-to-b from-white to-[#F8F8F8] dark:from-[#121212] dark:to-black rounded-2xl p-4 sm:p-6 border border-gray-200 dark:border-gray-800 shadow-sm">
            <h3 className="text-[#BD984D] font-semibold text-lg sm:text-xl mb-3 sm:mb-4">
              {t("dashboard.portfolioOverview")}
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-black rounded-lg">
                <span className="text-gray-600 dark:text-gray-300">
                  Total Investment
                </span>
                <span className="font-semibold text-[#BD984D]">
                  {formatCurrency(userInvestors.reduce((sum, inv) => sum + (inv.amount_invested || 0), 0))}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-black rounded-lg">
                <span className="text-gray-600 dark:text-gray-300">
                  {t("dashboard.companies")}
                </span>
                <span className="font-semibold text-[#BD984D]">
                  {portfolioInvestments.length}
                </span>
              </div>
             {/* <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-black rounded-lg">
                <span className="text-gray-600 dark:text-gray-300">
                  {t("dashboard.investors")}
                </span>
                <span className="font-semibold text-[#BD984D]">
                  {userInvestors.length}
                </span>
              </div> */}
              <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-black rounded-lg">
                <span className="text-gray-600 dark:text-gray-300">
                  Portfolio Value
                </span>
                <span className="font-semibold text-green-500">
                  {formatCurrency(userInvestors.reduce((sum, inv) => sum + (inv.amount_invested || 0), 0) * 1.28)}
                </span>
              </div>
            </div>
          </div>

          {/* My Assets */}
          <div className="bg-gradient-to-b from-white to-[#F8F8F8] dark:from-[#121212] dark:to-black rounded-2xl p-4 sm:p-6 border border-gray-200 dark:border-gray-800 shadow-sm relative">
            <h3 className="text-[#BD984D] font-semibold text-lg sm:text-xl mb-3 sm:mb-4">
              {t("dashboard.myAssets")}
            </h3>
            <div className="bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-700 p-3 sm:p-4 rounded-xl h-44 sm:h-52 overflow-y-auto">
              <div className="space-y-2">
                {portfolioInvestments.map((company, index) => (
                  <div
                    key={company.name}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedAsset(company.name)}
                    className={`py-2 px-3 rounded-md transition ${
                      selectedAsset === company.name ? "bg-[#BD984D]/10" : ""
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="h-5 w-5 bg-gray-300 dark:bg-gray-600 rounded flex items-center justify-center text-xs font-bold">
                        {company.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-gray-600 dark:text-gray-300 text-sm">
                          {company.name}
                        </p>
                        <p className="text-xs text-[#BD984D] font-medium">
                          {formatCurrency(company.value)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
                {portfolioInvestments.length === 0 && (
                  <div className="text-center text-gray-500 text-sm py-8">
                    No investments found
                  </div>
                )}
              </div>
            </div>
            <button
              onClick={() => navigate("/assets")}
              className="absolute bottom-4 sm:bottom-6 right-4 sm:right-6 text-[#BD984D] hover:text-gray-900 dark:hover:text-white text-sm font-medium"
            >
              {t("dashboard.seeMore")}
            </button>
          </div>

          {/* Investment Performance */}
          <div className="bg-gradient-to-b from-white to-[#F8F8F8] dark:from-[#121212] dark:to-black rounded-2xl p-4 sm:p-6 border border-gray-200 dark:border-gray-800 shadow-sm">
            <h3 className="text-[#BD984D] font-semibold text-lg sm:text-xl mb-3 sm:mb-4">
              {t("dashboard.investmentPerformance")}
            </h3>
            <div className="bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-700 p-3 sm:p-4 rounded-xl h-44 sm:h-52">
              <div className="mb-2 text-xs flex items-center gap-3">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={showThisYear}
                    onChange={() => setShowThisYear((v) => !v)}
                  />
                  <span className="text-yellow-600">
                    {t("dashboard.thisYear")}
                  </span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={showLastYear}
                    onChange={() => setShowLastYear((v) => !v)}
                  />
                  <span className="text-gray-500">
                    {t("dashboard.lastYear")}
                  </span>
                </label>
              </div>

              <div className="h-32 sm:h-40">
                {performanceData.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-sm text-gray-500">
                    {t("dashboard.performanceDataMessage")}
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={performanceData}
                      margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                    >
                      <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      {showThisYear && (
                        <Line
                          type="monotone"
                          dataKey="thisYear"
                          stroke="#D6A354"
                          strokeWidth={2}
                          dot={{ r: 2 }}
                          activeDot={{ r: 6 }}
                          name="This year"
                        />
                      )}
                      {showLastYear && (
                        <Line
                          type="monotone"
                          dataKey="lastYear"
                          stroke="#6B7280"
                          strokeWidth={2}
                          dot={false}
                          strokeDasharray="5 5"
                          name="Last year"
                        />
                      )}
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>

          {/* Portfolio Diversification */}
          <div className="bg-gradient-to-b from-white to-[#F8F8F8] dark:from-[#121212] dark:to-black rounded-2xl p-4 sm:p-6 border border-gray-200 dark:border-gray-800 shadow-sm">
            <h3 className="text-[#BD984D] font-semibold text-lg sm:text-xl mb-3 sm:mb-4">
              {t("dashboard.portfolioDiversification")}
            </h3>
            <div className="bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-700 p-3 sm:p-4 rounded-xl h-44 sm:h-52 flex items-center">
              <div className="w-full h-full flex items-center justify-center">
                {portfolioData.length === 0 ? (
                  <div className="text-sm text-gray-500 text-center px-4">
                    {t("dashboard.portfolioMessage")}
                  </div>
                ) : (
                  <ResponsiveContainer width="90%" height="90%">
                    <PieChart>
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: 8 }}
                        formatter={(value, name) => [`${value}%`, name]}
                      />
                      <Pie
                        data={portfolioData}
                        cx="50%"
                        cy="50%"
                        innerRadius={36}
                        outerRadius={64}
                        dataKey="value"
                        onClick={(d) => setSelectedAsset(d.name)}
                        onMouseEnter={(d) => setSelectedAsset(d.name)}
                        animationDuration={300}
                      >
                        {portfolioData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                            cursor="pointer"
                            stroke={
                              selectedAsset === entry.name
                                ? "#BD984D"
                                : "transparent"
                            }
                            strokeWidth={selectedAsset === entry.name ? 3 : 0}
                            opacity={
                              selectedAsset && selectedAsset !== entry.name
                                ? 0.6
                                : 1
                            }
                            className="hover:opacity-80 transition-opacity"
                          />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
              <div className="ml-4 hidden sm:block text-xs text-gray-400">
                {portfolioData.map((p, i) => (
                  <button
                    key={p.name}
                    onClick={() => setSelectedAsset(p.name)}
                    className={`flex items-center gap-2 mb-2 text-left w-full hover:bg-gray-100 dark:hover:bg-gray-800 p-1 rounded transition-colors ${
                      selectedAsset === p.name ? "text-white bg-gray-200 dark:bg-gray-700" : ""
                    }`}
                    aria-pressed={selectedAsset === p.name}
                  >
                    <div
                      style={{
                        width: 10,
                        height: 10,
                        background: COLORS[i % COLORS.length],
                      }}
                      className="rounded-full"
                    />
                    <div
                      className={`transition ${
                        selectedAsset === p.name
                          ? "text-gray-900 dark:text-white font-medium"
                          : "text-gray-500 dark:text-gray-400"
                      }`}
                    >
                      {p.name} ({p.value}%)
                    </div>
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-2 text-sm text-gray-600 dark:text-gray-300 text-center">
              {selectedAsset
                ? `${t("dashboard.selected")}: ${selectedAsset}`
                : "Portfolio charts will display once companies and investments are loaded. Hover or click a slice to view details."}
            </div>
          </div>
        </div>

        {/* ---------- BOTTOM SECTION ---------- */}
        <div className="bg-gradient-to-b from-white to-[#F8F8F8] dark:from-[#121212] dark:to-black rounded-2xl p-4 sm:p-6 border border-gray-200 dark:border-gray-800 shadow-sm">
          <h2 className="text-lg sm:text-xl md:text-2xl font-semibold mb-4 sm:mb-6 text-[#BD984D]">
            {t("dashboard.recentDocuments")}
          </h2>

          {/* Tabs - Added Company News Tab */}
          <div className="w-full mb-4 sm:mb-6 border-b border-gray-200 dark:border-gray-800 pb-2">
            <div className="flex flex-wrap gap-2 sm:gap-4">
              {[
                "All Documents",
                "Signed Agreements",
                "Tax Documents",
                "Annual Statements",
                "Company News",
              ].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 sm:px-6 py-2 sm:py-3 whitespace-nowrap transition-colors duration-200 text-sm sm:text-base ${
                    activeTab === tab
                      ? "text-gray-900 dark:text-white bg-gray-100 dark:bg-[#2a2a2a] border-b-2 border-[#BD984D] font-medium"
                      : "text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Company News Tab Content */}
          {activeTab === "Company News" && (
            <div className="mb-6">
              {/* Company Filter */}
              <div className="flex flex-wrap gap-2 mb-4">
                {companies.map((company) => (
                  <button
                    key={company}
                    onClick={() => setSelectedCompany(company)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      selectedCompany === company
                        ? "bg-[#BD984D] text-white"
                        : "bg-gray-200 dark:bg-[#BD984D] text-gray-700 dark:text-black hover:bg-gray-300 dark:hover:bg-[#BD984D"
                    }`}
                  >
                    {company}
                  </button>
                ))}
              </div>

              {/* News Articles */}
              <div className="space-y-4">
                {filteredNews.map((news) => (
                  <div
                    key={news.id}
                    className="bg-white dark:bg-black border border-gray-200 dark:border-gray-700 rounded-xl p-4 hover:border-[#BD984D] transition-colors cursor-pointer"
                    onClick={() => toggleNewsExpansion(news.id)}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-start gap-3 flex-1">
                        <img
                          src={news.image}
                          alt={news.company}
                          className="h-10 w-10 object-contain filter invert dark:invert-0 opacity-80 dark:opacity-100 rounded-lg mt-1"
                        />
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                            {news.title}
                          </h3>
                          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                            <span className="font-medium text-[#BD984D]">
                              {news.company}
                            </span>
                            <span>
                              {new Date(news.date).toLocaleDateString()}
                            </span>
                            <span>{news.source}</span>
                            <span>{news.readTime}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 bg-[#BD984D]/10 text-[#BD984D] text-xs font-medium rounded-full">
                          {news.category}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleBookmark(news.id);
                          }}
                          className={`p-2 rounded-lg transition-colors ${
                            news.isBookmarked
                              ? "bg-[#BD984D] text-black"
                              : "bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-[#BD984D] hover:text-black"
                          }`}
                        >
                          {news.isBookmarked ? "★" : "☆"}
                        </button>
                      </div>
                    </div>

                    <p className="text-gray-600 dark:text-gray-300 mb-3">
                      {expandedNewsId === news.id
                        ? news.summary
                        : `${news.summary.substring(0, 120)}...`}
                    </p>

                    {expandedNewsId === news.id && (
                      <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <p className="text-gray-600 dark:text-gray-300 mb-3">
                          Additional details about this news story would appear
                          here. This could include financial metrics, market
                          impact analysis, or detailed company performance data
                          relevant to investors.
                        </p>
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-4 text-gray-500">
                            <span>Expected impact: Positive</span>
                            <span>Relevance: High</span>
                          </div>
                          <a
                            href={news.url}
                            className="text-[#BD984D] hover:underline font-medium"
                          >
                            Read Full Analysis →
                          </a>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-4">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleLike(news.id);
                          }}
                          className="flex items-center gap-1 text-gray-500 hover:text-red-500 transition-colors"
                        >
                          ❤️ {news.likes}
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleShare(news.id);
                          }}
                          className="flex items-center gap-1 text-gray-500 hover:text-blue-500 transition-colors"
                        >
                          🔗 {news.shares}
                        </button>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleNewsExpansion(news.id);
                        }}
                        className="text-[#BD984D] hover:underline text-sm font-medium"
                      >
                        {expandedNewsId === news.id ? "Show Less" : "Read More"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Original Documents Table (shown for other tabs) */}
          {activeTab !== "Company News" && (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-gray-900 dark:text-white bg-gray-50 dark:bg-black rounded-lg shadow-sm min-w-[640px] text-sm border border-gray-200 dark:border-gray-800">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="px-3 py-3 text-[#BD984D] font-semibold">
                        Description
                      </th>
                      <th className="px-3 py-3 text-[#BD984D] font-semibold">
                        Category
                      </th>
                      <th className="px-3 py-3 text-[#BD984D] font-semibold">
                        Type
                      </th>
                      <th className="px-3 py-3 text-[#BD984D] font-semibold">
                        Time
                      </th>
                      <th className="px-3 py-3 text-[#BD984D] font-semibold">
                        Date
                      </th>
                      <th className="px-3 py-3 text-[#BD984D] font-semibold">
                        Size
                      </th>
                      <th className="px-3 py-3 text-[#BD984D] font-semibold">
                        File
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td
                          colSpan="7"
                          className="px-3 py-8 text-center text-gray-500"
                        >
                          Loading documents...
                        </td>
                      </tr>
                    ) : documentsData.length === 0 ? (
                      <tr>
                        <td
                          colSpan="7"
                          className="px-3 py-8 text-center text-gray-500"
                        >
                          No documents found
                        </td>
                      </tr>
                    ) : (
                      documentsData
                        .filter((doc) =>
                          activeTab === "All Documents"
                            ? true
                            : doc.tab === activeTab
                        )
                        .map((doc, idx) => (
                          <tr
                            key={doc.id || idx}
                            className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-black/30 transition"
                          >
                            <td className="px-3 py-3">{doc.description}</td>
                            <td className="px-3 py-3">{doc.category}</td>
                            <td className="px-3 py-3">{doc.type}</td>
                            <td className="px-3 py-3">
                              {doc.time_uploaded || "-"}
                            </td>
                            <td className="px-3 py-3">
                              {doc.date_uploaded || "-"}
                            </td>
                            <td className="px-3 py-3">
                              {doc.size ? `${doc.size}kb` : "-"}
                            </td>
                            <td className="px-3 py-3">
                              <button
                                onClick={() => handleDownload(doc)}
                                className="bg-[#BD984D] text-black px-3 py-1.5 rounded-lg hover:bg-[#BD984D]/90 transition text-sm font-medium"
                              >
                                Download
                              </button>
                            </td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Mobile View */}
              <div className="md:hidden space-y-4">
                {loading ? (
                  <div className="text-center py-8 text-gray-500">
                    Loading documents...
                  </div>
                ) : documentsData.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    No documents found
                  </div>
                ) : (
                  documentsData
                    .filter((doc) =>
                      activeTab === "All Documents"
                        ? true
                        : doc.tab === activeTab
                    )
                    .map((doc, idx) => (
                      <div
                        key={doc.id || idx}
                        className="bg-white dark:bg-black p-4 rounded-lg border border-gray-200 dark:border-gray-700"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="font-medium text-gray-900 dark:text-white">
                              {doc.description}
                            </h3>
                            <p className="text-sm text-gray-500">
                              {doc.category}
                            </p>
                          </div>
                          <span className="text-xs text-gray-500">
                            {doc.type}
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-sm text-gray-500 mb-3">
                          <span>{doc.time_uploaded || "-"}</span>
                          <span>{doc.date_uploaded || "-"}</span>
                          <span>{doc.size ? `${doc.size}kb` : "-"}</span>
                        </div>
                        <button
                          onClick={() => handleDownload(doc)}
                          className="w-full bg-[#BD984D] text-black px-4 py-2 rounded-lg hover:bg-[#BD984D]/90 transition text-sm font-medium"
                        >
                          Download
                        </button>
                      </div>
                    ))
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}
