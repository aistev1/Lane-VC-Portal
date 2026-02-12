import React, { useRef, useEffect, useMemo, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutGrid,
  FileText,
  FileSpreadsheet,
  Users,
  LogOut,
  Settings as SettingsIcon,
  Newspaper,
} from "lucide-react";
import { profilesAPI } from "../../services/api";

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

const SidebarContent = ({
  isCollapsed,
  onLogout,
  navigate,
  userProfile,
  t,
}) => {
  const navItems = [
    { name: t("admin.nav.dashboard"), icon: LayoutGrid, path: "/admin" },
    { name: t("admin.nav.documents"), icon: FileText, path: "/documentsadmin" },
    { name: "Companies", icon: FileSpreadsheet, path: "/companiesadmin" },
    { name: t("admin.nav.investors"), icon: Users, path: "/investors" },
    { name: "News", icon: Newspaper, path: "/newsadmin" },
    { name: t("admin.nav.analytics"), icon: Users, path: "/analytics" },
    {
      name: t("admin.nav.settings"),
      icon: SettingsIcon,
      path: "/settingsadmin",
    },
  ];

  return (
    <>
      <div className="flex items-center justify-center p-4 h-[72px]">
        <button onClick={() => navigate("/admin")} className="cursor-pointer">
          {isCollapsed ? (
            <img
              src="/thumbnail_LANEVC_LOGO.png"
              alt="Lane VC Icon"
              className="h-8 w-8"
            />
          ) : (
            <img
              src="/thumbnail_LANEVC_LOGO.png"
              alt="Lane VC Logo"
              className="h-10"
            />
          )}
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            end
            className={({ isActive }) =>
              `flex items-center p-3 rounded-lg transition-colors duration-200 ${
                isActive
                  ? "bg-[#BD984D] text-black"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white"
              } ${isCollapsed ? "justify-center" : ""}`
            }
          >
            <item.icon className="h-5 w-5 flex-shrink-0" />
            {!isCollapsed && (
              <span className="ml-4 font-medium font-body">{item.name}</span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="px-3 py-4 border-t border-gray-300 dark:border-gray-800">
        <div
          className={`flex items-center p-2 rounded-lg ${
            isCollapsed ? "justify-center" : ""
          }`}
        >
          <img
            src={
              userProfile.avatar && userProfile.avatar.startsWith("/uploads")
                ? `${getBackendBaseUrl()}${userProfile.avatar}`
                : userProfile.avatar
            }
            alt="User"
            className="rounded-full h-10 w-10 flex-shrink-0 object-cover"
          />
          {!isCollapsed && (
            <div className="ml-3 overflow-hidden">
              <p className="text-sm font-semibold text-gray-900 dark:text-white truncate font-body">
                {userProfile.name}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-500 truncate font-body">
                {t("admin.sidebar.administrator")}
              </p>
            </div>
          )}
        </div>
        <button
          onClick={onLogout}
          className={`flex items-center w-full mt-2 p-3 rounded-lg transition-colors duration-200 border border-transparent text-gray-400 hover:bg-[#BD984D] hover:text-black ${
            isCollapsed ? "justify-center" : ""
          }`}
        >
          <LogOut className="h-5 w-5 flex-shrink-0" />
          {!isCollapsed && (
            <span className="ml-4 font-medium font-body">
              {t("nav.logout")}
            </span>
          )}
        </button>
      </div>
    </>
  );
};

const Sidebar = ({
  isDesktopCollapsed,
  isMobileMenuOpen,
  setIsMobileMenuOpen,
}) => {
  const { t } = useTranslation();
  const desktopSidebarVariants = {
    collapsed: { width: "70px" },
    expanded: { width: "256px" },
  };

  const mobileSidebarVariants = {
    hidden: { x: "-100%" },
    visible: { x: "0%" },
  };

  const sidebarRef = useRef(null);
  const [userProfile, setUserProfile] = useState({
    name: read("adminName", read("userName", "Charlene")),
    avatar: read("adminAvatar", read("userAvatar", "https://i.pravatar.cc/80?u=charlene")),
  });

  // Fetch profile data from API on component mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await profilesAPI.getCurrent();
        const profileData = {
          name: response.name || read("adminName", read("userName", "Charlene")),
          avatar:
            response.avatar_url ||
            read("adminAvatar", read("userAvatar", "https://i.pravatar.cc/80?u=charlene")),
        };
        setUserProfile(profileData);
        // Update localStorage for consistency
        localStorage.setItem("adminName", profileData.name);
        localStorage.setItem("adminAvatar", profileData.avatar);
      } catch (error) {
        console.error("Error fetching profile for sidebar:", error);
        // Fall back to localStorage
        setUserProfile({
          name: read("adminName", read("userName", "Charlene")),
          avatar: read("adminAvatar", read("userAvatar", "https://i.pravatar.cc/80?u=charlene")),
        });
      }
    };

    fetchProfile();
  }, []);

  // Listen for profile changes
  useEffect(() => {
    const handleStorage = () => {
      setUserProfile({
        name: read("adminName", "Charlene"),
        avatar: read("adminAvatar", "https://i.pravatar.cc/80?u=charlene"),
      });
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        isMobileMenuOpen &&
        sidebarRef.current &&
        !sidebarRef.current.contains(event.target)
      ) {
        setIsMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMobileMenuOpen, setIsMobileMenuOpen]);

  const navigate = useNavigate();
  const doLogout = () => {
    try {
      localStorage.clear();
      sessionStorage.removeItem("cachedUser");
    } catch {}
    navigate("/");
  };

  return (
    <>
      <motion.aside
        variants={desktopSidebarVariants}
        animate={isDesktopCollapsed ? "collapsed" : "expanded"}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="hidden md:flex fixed top-0 left-0 h-full bg-gray-50 dark:bg-black flex-col z-30 border-r-2 border-[#BD984D]"
      >
        <SidebarContent
          isCollapsed={isDesktopCollapsed}
          onLogout={doLogout}
          navigate={navigate}
          userProfile={userProfile}
          t={t}
        />
      </motion.aside>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden fixed inset-0 bg-black/60 z-40"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <motion.div
              ref={sidebarRef}
              variants={mobileSidebarVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="md:hidden fixed top-0 left-0 h-full w-[256px] bg-gray-50 dark:bg-black flex flex-col z-50 border-r-2 border-[#BD984D]"
            >
              <SidebarContent
                isCollapsed={false}
                onLogout={doLogout}
                navigate={navigate}
                userProfile={userProfile}
                t={t}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
