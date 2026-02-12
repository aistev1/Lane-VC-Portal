import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Search, Settings, Bell, ChevronsLeft, Menu, X } from "lucide-react";
import ThemeToggle from "../ThemeToggle.jsx";
import { profilesAPI, companiesAPI, investorsAPI, newsAPI, documentsAPI, adminAPI } from "../../services/api";

// Safe reader for localStorage
const read = (key, fallback = "") => {
  if (typeof window === "undefined") return fallback;
  const v = localStorage.getItem(key);
  return v == null || v === "undefined" ? fallback : v;
};

// Helper to get backend base URL
const getBackendBaseUrl = () => {
  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
  return apiUrl.replace("/api", "");
};

// Legacy ThemeSwitch removed in favor of global ThemeToggle

const getTitle = (pathname, t) => {
  if (pathname.startsWith("/admin")) return t("admin.nav.dashboard");
  if (pathname.startsWith("/documentsadmin")) return t("admin.nav.documents");
  if (pathname.startsWith("/investors")) return t("admin.nav.investors");
  if (pathname.startsWith("/analytics")) return t("admin.nav.analytics");
  if (pathname.startsWith("/settingsadmin")) return t("admin.nav.settings");
  if (pathname.startsWith("/notificationsadmin"))
    return t("admin.nav.notifications");
  if (pathname.startsWith("/profileadmin")) return t("admin.nav.profile");

  return t("admin.nav.dashboard");
};

const Header = ({
  isDesktopCollapsed,
  setIsDesktopCollapsed,
  isMobileMenuOpen,
  setIsMobileMenuOpen,
}) => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const title = getTitle(location.pathname, t);
  const [mobileSearchVisible, setMobileSearchVisible] = useState(false);
  const [profilePicture, setProfilePicture] = useState(() =>
    read("adminAvatar", read("userAvatar", "https://i.pravatar.cc/40?u=charlene"))
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [mobileSearchQuery, setMobileSearchQuery] = useState("");
  const searchRef = useRef(null);
  const mobileSearchRef = useRef(null);

  // Admin comprehensive search functionality
  const performAdminSearch = async (query) => {
    if (!query.trim()) {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }

    try {
      const [companies, investors, news, documents] = await Promise.allSettled([
        companiesAPI.getAll(),
        investorsAPI.getAll(),
        newsAPI.getAll(),
        documentsAPI.getAll()
      ]);

      const results = [];
      const lowerQuery = query.toLowerCase();

      // Search companies
      if (companies.status === 'fulfilled') {
        const companyData = Array.isArray(companies.value) ? companies.value : companies.value?.companies || [];
        companyData.forEach(company => {
          if (company.name?.toLowerCase().includes(lowerQuery) || company.industry?.toLowerCase().includes(lowerQuery)) {
            results.push({
              type: 'company',
              id: company.id,
              title: company.name,
              subtitle: `${company.industry || 'N/A'} • $${company.valuation?.toLocaleString() || 'N/A'}`,
              action: () => {
                navigate('/admin');
                // Store search context for highlighting
                sessionStorage.setItem('searchContext', JSON.stringify({ type: 'company', id: company.id, name: company.name }));
              }
            });
          }
        });
      }

      // Search investors
      if (investors.status === 'fulfilled') {
        const investorData = Array.isArray(investors.value) ? investors.value : investors.value?.investors || [];
        investorData.forEach(investor => {
          if (investor.name?.toLowerCase().includes(lowerQuery) || 
              investor.email?.toLowerCase().includes(lowerQuery) ||
              investor.company?.toLowerCase().includes(lowerQuery)) {
            results.push({
              type: 'investor',
              id: investor.id,
              title: investor.name,
              subtitle: `${investor.email} • ${investor.company || 'N/A'}`,
              action: () => {
                navigate('/investors');
                // Store search context for highlighting
                sessionStorage.setItem('searchContext', JSON.stringify({ type: 'investor', id: investor.id, name: investor.name }));
              }
            });
          }
        });
      }

      // Search news
      if (news.status === 'fulfilled') {
        const newsData = Array.isArray(news.value) ? news.value : [];
        newsData.forEach(newsItem => {
          if (newsItem.title?.toLowerCase().includes(lowerQuery) || 
              newsItem.content?.toLowerCase().includes(lowerQuery)) {
            results.push({
              type: 'news',
              id: newsItem.id,
              title: newsItem.title,
              subtitle: newsItem.content?.substring(0, 60) + '...',
              action: () => {
                navigate('/newsadmin');
                // Store search context for highlighting
                sessionStorage.setItem('searchContext', JSON.stringify({ type: 'news', id: newsItem.id, title: newsItem.title }));
              }
            });
          }
        });
      }

      // Search documents
      if (documents.status === 'fulfilled') {
        const docData = Array.isArray(documents.value) ? documents.value : documents.value?.documents || [];
        docData.forEach(doc => {
          if (doc.filename?.toLowerCase().includes(lowerQuery) || 
              doc.original_name?.toLowerCase().includes(lowerQuery)) {
            results.push({
              type: 'document',
              id: doc.id,
              title: doc.original_name || doc.filename,
              subtitle: `${doc.file_type} • ${(doc.file_size / 1024).toFixed(1)}KB`,
              action: () => {
                navigate('/documentsadmin');
                // Store search context for highlighting
                sessionStorage.setItem('searchContext', JSON.stringify({ type: 'document', id: doc.id, name: doc.original_name || doc.filename }));
              }
            });
          }
        });
      }

      // Add admin pages/features
      const adminPages = [
        { name: 'Dashboard', path: '/admin', keywords: ['dashboard', 'overview', 'home'] },
        { name: 'Analytics', path: '/analytics', keywords: ['analytics', 'reports', 'stats', 'data'] },
        { name: 'Investors Management', path: '/investors', keywords: ['investors', 'users', 'people'] },
        { name: 'Documents', path: '/documentsadmin', keywords: ['documents', 'files', 'uploads'] },
        { name: 'News Management', path: '/newsadmin', keywords: ['news', 'articles', 'posts'] },
        { name: 'Settings', path: '/settingsadmin', keywords: ['settings', 'config', 'preferences'] },
        { name: 'Profile', path: '/profileadmin', keywords: ['profile', 'account', 'user'] }
      ];

      adminPages.forEach(page => {
        if (page.name.toLowerCase().includes(lowerQuery) || 
            page.keywords.some(keyword => keyword.includes(lowerQuery))) {
          results.push({
            type: 'page',
            id: page.path,
            title: page.name,
            subtitle: 'Admin Page',
            action: () => navigate(page.path)
          });
        }
      });

      setSearchResults(results.slice(0, 10)); // Limit to 10 results
      setShowSearchResults(true);
    } catch (error) {
      console.error('Admin search error:', error);
    }
  };

  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    performAdminSearch(query);
  };

  const handleMobileSearchChange = (e) => {
    const query = e.target.value;
    setMobileSearchQuery(query);
    performAdminSearch(query);
  };

  const handleSearchResultClick = (result) => {
    try {
      if (result?.action) result.action();
    } catch (err) {
      console.error('Admin search result action error:', err);
    } finally {
      setShowSearchResults(false);
      setMobileSearchVisible(false);
    }
  };

  // Fetch profile data from API on component mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await profilesAPI.getCurrent();
        const avatarUrl =
          response.avatar_url ||
          read("adminAvatar", read("userAvatar", "https://i.pravatar.cc/40?u=charlene"));
        setProfilePicture(avatarUrl);
        // Persist adminAvatar if not already set
        if (!read("adminAvatar")) {
          localStorage.setItem("adminAvatar", avatarUrl);
        }
      } catch (error) {
        console.error("Error fetching profile for header:", error);
        // Fall back to localStorage
        setProfilePicture(
          read("adminAvatar", read("userAvatar", "https://i.pravatar.cc/40?u=charlene"))
        );
      }
    };

    fetchProfile();
  }, []);

  // Listen for profile/name changes in localStorage (admin and user keys)
  useEffect(() => {
    const handleStorage = (e) => {
      if (!e || !e.key) {
        // fallback: always refresh from localStorage
        setProfilePicture(read("adminAvatar", read("userAvatar", "https://i.pravatar.cc/40?u=charlene")));
        return;
      }
      if (e.key === "adminAvatar" || e.key === "userAvatar") {
        setProfilePicture(read("adminAvatar", read("userAvatar", "https://i.pravatar.cc/40?u=charlene")));
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  return (
    <>
      <header className="hidden md:flex items-center justify-between h-[72px] px-6 bg-white dark:bg-black sticky top-0 z-20 border-b-2 border-[#BD984D]">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsDesktopCollapsed(!isDesktopCollapsed)}
            className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
          >
            <motion.div
              animate={{ rotate: isDesktopCollapsed ? 180 : 0 }}
              transition={{ duration: 0.3 }}
            >
              <ChevronsLeft className="h-6 w-6 text-gray-400" />
            </motion.div>
          </button>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-white font-display">
              {title}
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 font-body">
              {t("admin.header.welcomeBack", {
                name: read("adminName", read("userName", "Charlene")),
              })}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative" ref={searchRef}>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder={t("admin.header.searchPlaceholder")}
              className="w-full md:w-80 bg-white dark:bg-[#1e1e1e] border border-gray-300 dark:border-gray-700 rounded-full py-2 pl-10 pr-4 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#BD984D]"
            />
            
            {/* Search Results Dropdown */}
            {showSearchResults && searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 max-h-80 overflow-y-auto z-50">
                {searchResults.map((result, index) => (
                  <div
                    key={`${result.type}-${result.id}`}
                    onClick={() => handleSearchResultClick(result)}
                    className="p-3 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer border-b border-gray-100 dark:border-gray-600 last:border-b-0"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${
                        result.type === 'company' ? 'bg-blue-500' :
                        result.type === 'investor' ? 'bg-green-500' :
                        result.type === 'news' ? 'bg-orange-500' :
                        result.type === 'document' ? 'bg-purple-500' : 'bg-gray-500'
                      }`} />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{result.title}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{result.subtitle}</p>
                      </div>
                      <span className="text-xs text-gray-400 capitalize">{result.type}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {/* No Results */}
            {showSearchResults && searchQuery && searchResults.length === 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-4 z-50">
                <p className="text-sm text-gray-500 dark:text-gray-400 text-center">No results found</p>
              </div>
            )}
          </div>
          {/* Unified Theme Toggle */}
          <ThemeToggle />

          <button
            onClick={() => navigate("/settingsadmin")}
            className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
          >
            <Settings className="h-6 w-6 text-gray-400" />
          </button>
          <button
            onClick={() => navigate("/notificationsadmin")}
            className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
          >
            <Bell className="h-6 w-6 text-gray-400" />
          </button>
          <div
            onClick={() => navigate("/profileadmin")}
            className="h-10 w-10 cursor-pointer"
          >
            <img
              src={
                profilePicture && profilePicture.startsWith("/uploads")
                  ? `${getBackendBaseUrl()}${profilePicture}`
                  : profilePicture
              }
              alt="Profile"
              className="rounded-full object-cover h-full w-full"
            />
          </div>
        </div>
      </header>

      {/* --- Mobile Header --- */}
      <header className="md:hidden flex items-center justify-between h-[72px] px-4 bg-white dark:bg-black sticky top-0 z-20 border-b-2 border-[#BD984D]">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
          >
            <Menu className="h-6 w-6 text-gray-400" />
          </button>
        </div>
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
          <img
            src="/Lane_VC_Logo-13.png"
            alt="Lane VC Logo"
            className="h-6 mx-auto mb-1"
          />
          <p className="text-xs text-gray-600 dark:text-gray-400 font-semibold">
            {title}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Unified Theme Toggle */}
          <ThemeToggle />
          <button
            onClick={() => setMobileSearchVisible(!mobileSearchVisible)}
            className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
          >
            <Search className="h-6 w-6 text-gray-400" />
          </button>
        </div>{" "}
        {/* Mobile search overlay */}
        {mobileSearchVisible && (
          <div className="absolute top-0 left-0 w-full h-full bg-white dark:bg-black flex items-center px-4 gap-2" ref={mobileSearchRef}>
            <Search className="h-5 w-5 text-gray-500 flex-shrink-0" />
            <input
              type="text"
              value={mobileSearchQuery}
              onChange={handleMobileSearchChange}
              placeholder={t("admin.header.searchMobile")}
              autoFocus
              className="w-full bg-transparent text-gray-900 dark:text-white focus:outline-none"
            />
            <button
              onClick={() => {
                setMobileSearchVisible(false);
                setMobileSearchQuery("");
                setShowSearchResults(false);
              }}
              className="p-2"
            >
              <X className="h-6 w-6 text-gray-400" />
            </button>
            
            {/* Mobile Search Results */}
            {showSearchResults && searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 max-h-60 overflow-y-auto z-50 mx-4">
                {searchResults.map((result, index) => (
                  <div
                    key={`mobile-${result.type}-${result.id}`}
                    onClick={() => handleSearchResultClick(result)}
                    className="p-3 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer border-b border-gray-100 dark:border-gray-600 last:border-b-0"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${
                        result.type === 'company' ? 'bg-blue-500' :
                        result.type === 'investor' ? 'bg-green-500' :
                        result.type === 'news' ? 'bg-orange-500' :
                        result.type === 'document' ? 'bg-purple-500' : 'bg-gray-500'
                      }`} />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{result.title}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{result.subtitle}</p>
                      </div>
                      <span className="text-xs text-gray-400 capitalize">{result.type}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </header>
    </>
  );
};

export default Header;
