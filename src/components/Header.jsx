import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Search,
  Settings,
  Bell,
  Menu,
  X,
  LayoutGrid,
  FileText,
  Package,
  Settings as SettingsIcon,
  LogOut,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ThemeToggle from "./ThemeToggle.jsx";
import { profilesAPI, authAPI, companiesAPI, documentsAPI } from "../services/api";

// Helper to get backend base URL
const getBackendBaseUrl = () => {
  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
  return apiUrl.replace("/api", "");
};

export default function Header() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const menuRef = useRef(null);
  const buttonRef = useRef(null);

  const [userProfile, setUserProfile] = useState({
    name: "Loading...",
    avatar_url: "", // default image
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      setUserProfile({ name: "User", avatar_url: "" });
      return;
    }
    fetchUserProfile();
  }, []);

  // ✅ Fetch user data from backend API
  async function fetchUserProfile() {
    try {
      const data = await profilesAPI.getCurrent();
      // Prefer the locally stored `userName` (set at login) when present,
      // otherwise fall back to the API response.
      const localName = typeof window !== 'undefined' ? localStorage.getItem('userName') : null;
      const localAvatar = typeof window !== 'undefined' ? localStorage.getItem('userAvatar') : null;
      setUserProfile({
        name: localName || data?.name || "User",
        avatar_url: localAvatar || data?.avatar_url || "",
      });
    } catch (err) {
      console.error("Profile fetch error:", err);
      setUserProfile({ name: "User", avatar_url: "" });
    }
  }

  // Refresh header when localStorage values change (e.g., on login)
  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === 'userName' || e.key === 'userAvatar') {
        setUserProfile((prev) => ({
          ...prev,
          name: localStorage.getItem('userName') || prev.name,
          avatar_url: localStorage.getItem('userAvatar') || prev.avatar_url,
        }));
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        isMobileMenuOpen &&
        menuRef.current &&
        buttonRef.current &&
        !menuRef.current.contains(event.target) &&
        !buttonRef.current.contains(event.target)
      ) {
        closeMenu();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [isMobileMenuOpen]);

  // Search functionality
  const performSearch = async (query) => {
    if (!query.trim()) {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }

    try {
      const [companies, documents] = await Promise.allSettled([
        companiesAPI.getAssigned(),
        documentsAPI.getAll({ timeoutMs: 8000 })
      ]);

      const results = [];
      const lowerQuery = query.toLowerCase();

      // Search companies
      if (companies.status === 'fulfilled') {
        const companyData = Array.isArray(companies.value) ? companies.value : companies.value?.companies || [];
        companyData.forEach(company => {
          if (company.name?.toLowerCase().includes(lowerQuery)) {
            results.push({
              type: 'company',
              id: company.id,
              title: company.name,
              subtitle: `Valuation: $${company.valuation?.toLocaleString() || 'N/A'}`,
              action: () => navigate('/dashboard')
            });
          }
        });
      }

      // Search company news (from assigned companies)
      if (companies.status === 'fulfilled') {
        const companyData = Array.isArray(companies.value) ? companies.value : companies.value?.companies || [];
        companyData.forEach((company, idx) => {
          if (company.news) {
            const newsArray = Array.isArray(company.news)
              ? company.news
              : (typeof company.news === 'object' ? Object.values(company.news) : [company.news]);
            newsArray.forEach((newsItem, newsIdx) => {
              const newsTitle = typeof newsItem === 'string'
                ? newsItem
                : (newsItem?.title || newsItem?.content || 'Company Update');
              const newsContent = typeof newsItem === 'string' ? newsItem : (newsItem?.content || '');
              if (newsTitle?.toLowerCase().includes(lowerQuery) || newsContent?.toLowerCase().includes(lowerQuery)) {
                results.push({
                  type: 'news',
                  id: `${company.id || idx}-${newsIdx}`,
                  title: newsTitle,
                  subtitle: company.name ? `Company News - ${company.name}` : 'Company News',
                  action: () => navigate('/dashboard')
                });
              }
            });
          }
        });
      }

      // Search documents
      if (documents.status === 'fulfilled') {
        const docData = Array.isArray(documents.value) ? documents.value : documents.value?.documents || [];
        docData.forEach(doc => {
          const name = doc.original_name || doc.filename || doc.description || '';
          const category = doc.category || '';
          if (name.toLowerCase().includes(lowerQuery) || category.toLowerCase().includes(lowerQuery)) {
            results.push({
              type: 'document',
              id: doc.id,
              title: name,
              subtitle: category ? `Document - ${category}` : 'Document',
              action: () => navigate('/dashboard')
            });
          }
        });
      }

      setSearchResults(results.slice(0, 8)); // Limit to 8 results
      setShowSearchResults(true);
    } catch (error) {
      console.error('Search error:', error);
    }
  };

  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    performSearch(query);
  };

  const closeMenu = () => {
    if (!isClosing) {
      setIsClosing(true);
      setIsMobileMenuOpen(false);
      setTimeout(() => setIsClosing(false), 400);
    }
  };

  // Close search results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSearchResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchResultClick = (result) => {
    result.action?.();
    setSearchQuery("");
    setShowSearchResults(false);
    closeMenu();
  };

  const handleNavigation = (path) => {
    closeMenu();
    setTimeout(() => navigate(path), 300);
  };

  const getTitle = (pathname) => {
    if (pathname.startsWith("/dashboard")) return t("nav.dashboard");
    if (pathname.startsWith("/documents")) return t("nav.documents");
    if (pathname.startsWith("/assets")) return t("nav.assets");
    if (pathname.startsWith("/investors")) return t("nav.investors");
    if (pathname.startsWith("/settings")) return t("nav.settings");
    if (pathname.startsWith("/profile")) return t("nav.profile");
    if (pathname.startsWith("/notifications")) return t("nav.notifications");
    return t("nav.dashboard");
  };

  const handleLogout = async () => {
    try {
      await authAPI.logout();
      localStorage.clear();
      sessionStorage.removeItem("cachedUser");
    } catch (e) {
      console.error("Logout failed:", e);
    } finally {
      navigate("/");
    }
  };

  const title = getTitle(location.pathname);

  const navItems = [
    { path: "/dashboard", label: t("nav.dashboard"), icon: LayoutGrid },
    { path: "/documents", label: t("nav.documents"), icon: FileText },
    { path: "/assets", label: t("Assets"), icon: Package },
    { path: "/settings", label: t("nav.settings"), icon: SettingsIcon },
  ];

  // ✨ Animation variants (unchanged)
  const backdropVariants = {
    open: { opacity: 1, backdropFilter: "blur(4px)" },
    closed: { opacity: 0, backdropFilter: "blur(0px)" },
  };

  const sidePanelVariants = {
    open: { x: 0, opacity: 1, transition: { type: "spring", stiffness: 180 } },
    closed: { x: "-100%", opacity: 0, transition: { duration: 0.4 } },
  };

  const menuItemVariants = {
    open: (i) => ({ x: 0, opacity: 1, transition: { delay: i * 0.08 } }),
    closed: (i) => ({ x: -30, opacity: 0, transition: { delay: i * 0.03 } }),
  };

  const logoVariants = {
    open: { scale: 1, opacity: 1, transition: { delay: 0.15 } },
    closed: { scale: 0.9, opacity: 0 },
  };

  return (
    <>
      {/* Desktop Header */}
      <div className="bg-[#FAFAFA] dark:bg-black fixed top-0 left-0 md:left-64 right-0 z-40 justify-between items-center px-6 py-3 hidden md:flex border-b-2 border-[#BD984D]">
        <div className="flex items-center space-x-20">
          <h1 className="text-2xl font-semibold text-[#BD984D]">{title}</h1>
          <p className="text-gray-900 dark:text-white">
            {t("header.welcomeBack", { name: userProfile.name })}
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="relative" ref={searchRef}>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder={t("header.searchPlaceholder")}
              className="p-2 pl-10 rounded-full bg-[#F0F0F0] text-[#2C2C2C] dark:bg-[#1e1e1e] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#BD984D]"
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
                        result.type === 'document' ? 'bg-purple-500' : 'bg-orange-500'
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

          <ThemeToggle />
          <button
            onClick={() => navigate("/settings")}
            className="p-2 bg-[#F0F0F0] dark:bg-[#1e1e1e] rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
            aria-label="Settings"
          >
            <Settings className="h-6 w-6 text-gray-500 dark:text-gray-400" />
          </button>
          <button
            onClick={() => navigate("/notifications")}
            className="p-2 bg-[#F0F0F0] dark:bg-[#1e1e1e] rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
            aria-label="Notifications"
          >
            <Bell className="h-6 w-6 text-gray-500 dark:text-gray-400" />
          </button>
          <button
            onClick={() => navigate("/profile")}
            className="w-14 h-14 bg-[#F0F0F0] dark:bg-[#1e1e1e] rounded-full flex items-center justify-center overflow-hidden cursor-pointer hover:ring-2 hover:ring-[#BD984D] transition-all"
            title="Go to Profile"
          >
            <img
              src={
                userProfile.avatar_url &&
                userProfile.avatar_url.startsWith("/uploads")
                  ? `${getBackendBaseUrl()}${userProfile.avatar_url}`
                  : userProfile.avatar_url || "/placeholder-avatar.png"
              }
              alt="Profile"
              className="w-full h-full object-cover"
            />
          </button>
        </div>
      </div>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-[#FAFAFA] dark:bg-black z-50 px-4 py-3 flex items-center justify-between border-b-2 border-[#BD984D]">
        <button
          ref={buttonRef}
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="text-gray-900 dark:text-white p-2 transition-transform duration-300 hover:scale-110"
          aria-label="Open Menu"
        >
          <motion.div
            animate={isMobileMenuOpen ? { rotate: 90 } : { rotate: 0 }}
            transition={{ duration: 0.3, type: "spring" }}
          >
            <Menu className="h-6 w-6" />
          </motion.div>
        </button>

        <img
          src="/Lane_VC_Logo-13.png"
          alt="Lane VC"
          className="h-8 cursor-pointer"
          onClick={() => navigate("/dashboard")}
        />

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            onClick={() => navigate("/profile")}
            className="w-10 h-10 bg-[#F0F0F0] dark:bg-[#1e1e1e] rounded-full flex items-center justify-center overflow-hidden transition-transform duration-300 hover:scale-105"
            aria-label="Go to Profile"
          >
            <img
              src={
                userProfile.avatar_url &&
                userProfile.avatar_url.startsWith("/uploads")
                  ? `${getBackendBaseUrl()}${userProfile.avatar_url}`
                  : userProfile.avatar_url || "/placeholder-avatar.png"
              }
              alt="Profile"
              className="w-full h-full object-cover"
            />
          </button>
        </div>
      </div>

      {/* Mobile Menu Side Panel */}
      <AnimatePresence mode="wait">
        {isMobileMenuOpen && (
          <>
            {/* Backdrop Overlay */}
            <motion.div
              variants={backdropVariants}
              initial="closed"
              animate="open"
              exit="closed"
              className="md:hidden fixed inset-0 bg-black bg-opacity-60 z-40"
              onClick={closeMenu}
            />

            {/* Side Menu Panel */}
            <motion.div
              ref={menuRef}
              variants={sidePanelVariants}
              initial="closed"
              animate="open"
              exit="closed"
              className="md:hidden fixed top-0 left-0 bottom-0 w-80 max-w-[85vw] bg-[#F5F5F5] dark:bg-[#0f0f0f] z-50 shadow-2xl border-r-2 border-[#BD984D] overflow-y-auto flex flex-col"
            >
              {/* Menu Header */}
              <div className="p-6 border-b border-[#BD984D] bg-gradient-to-b from-[#F5F5F5] to-[#EAEAEA] dark:from-[#0f0f0f] dark:to-[#1a1a1a]">
                <div className="flex items-center justify-between mb-4">
                  <motion.img
                    variants={logoVariants}
                    initial="closed"
                    animate="open"
                    exit="closed"
                    src="/Lane_VC_Logo-13.png"
                    alt="Lane VC"
                    className="h-12 cursor-pointer transition-transform duration-300 hover:scale-105"
                    onClick={() => handleNavigation("/dashboard")}
                  />

                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={closeMenu}
                    className="p-2 text-gray-900 dark:text-white hover:bg-[#BD984D] hover:text-black rounded-full transition-all duration-300"
                    aria-label="Close Menu"
                  >
                    <X className="h-6 w-6" />
                  </motion.button>
                </div>

                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-gray-900 dark:text-white text-sm font-medium"
                >
                  {t("header.welcomeBack", { name: userProfile.name })}
                </motion.p>
              </div>

              {/* Navigation Items */}
              <div className="flex-1 p-6">
                <ul className="space-y-3">
                  {navItems.map((item, index) => (
                    <motion.li
                      key={item.path}
                      custom={index}
                      variants={menuItemVariants}
                      initial="closed"
                      animate="open"
                      exit="closed"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <button
                        onClick={() => handleNavigation(item.path)}
                        className={`
                    flex items-center justify-start p-4 w-full 
                    border-2 border-[#BD984D] rounded-full 
                    transition-all duration-300 ease-out
                    group relative overflow-hidden
                    ${
                      location.pathname === item.path
                        ? "bg-[#BD984D] text-black shadow-lg shadow-[#BD984D]/30"
                        : "text-[#BD984D] hover:bg-gradient-to-r hover:from-[#BD984D]/10 hover:to-[#BD984D]/5 hover:shadow-lg hover:shadow-[#BD984D]/20"
                    }
                  `}
                      >
                        <motion.span
                          className="mr-3"
                          whileHover={{ scale: 1.1 }}
                          transition={{ type: "spring", stiffness: 300 }}
                        >
                          <item.icon
                            size={24}
                            className={`
                        transition-colors duration-300
                        ${
                          location.pathname === item.path
                            ? "text-black"
                            : "text-[#BD984D]"
                        }
                      `}
                          />
                        </motion.span>

                        <span
                          className={`
                      transition-colors duration-300 font-medium text-lg
                      ${
                        location.pathname === item.path
                          ? "text-black"
                          : "text-[#BD984D]"
                      }
                    `}
                        >
                          {item.label}
                        </span>
                      </button>
                    </motion.li>
                  ))}
                </ul>
              </div>

              {/* Logout Button */}
              <div className="p-6 border-t border-[#BD984D] mt-auto">
                <motion.div
                  custom={navItems.length}
                  variants={menuItemVariants}
                  initial="closed"
                  animate="open"
                  exit="closed"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <button
                    onClick={() => {
                      closeMenu();
                      setTimeout(handleLogout, 400);
                    }}
                    className={`
                flex items-center justify-start p-4 w-full 
                border-2 border-[#BD984D] rounded-full 
                text-[#BD984D] 
                transition-all duration-300 ease-out 
                group relative overflow-hidden
                hover:bg-gradient-to-r hover:from-[#BD984D]/10 hover:to-[#BD984D]/5 
                hover:shadow-lg hover:shadow-[#BD984D]/20
              `}
                  >
                    <motion.span
                      className="mr-3"
                      whileHover={{ scale: 1.1 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <LogOut size={24} className="text-[#BD984D]" />
                    </motion.span>
                    <span className="font-medium text-lg text-[#BD984D]">
                      {t("nav.logout")}
                    </span>
                  </button>
                </motion.div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
