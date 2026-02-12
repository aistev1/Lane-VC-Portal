// components/Sidebar.jsx
import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  LayoutGrid,
  FileText,
  Package,
  Settings as SettingsIcon,
  LogOut,
} from "lucide-react";

export default function Sidebar({ handleLogout }) {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();

  const doLogout = () => {
    try {
      localStorage.clear();
      sessionStorage.removeItem("cachedUser");
    } catch (e) {}
    navigate("/");
  };

  const navItems = [
    { path: "/dashboard", label: t("nav.dashboard"), icon: LayoutGrid },
    { path: "/documents", label: t("nav.documents"), icon: FileText },
    { path: "/assets", label: t("nav.assets"), icon: Package },
    { path: "/settings", label: t("nav.settings"), icon: SettingsIcon },
  ];

  return (
    <div className="w-64 p-4 bg-[#F5F5F5] dark:bg-black hidden md:flex flex-col border-r-2 border-[#BD984D] fixed h-full justify-center">
      {/* Logo - untouched */}
      <div className="flex justify-center mb-4">
        <button
          onClick={() => navigate("/dashboard")}
          className="transition-transform duration-200 hover:scale-105"
          title="Go to Dashboard"
        >
          <img
            src="/Lane_VC_Logo-13.png"
            alt="Lane VC Logo"
            className="h-20 mr-2 cursor-pointer"
          />
        </button>
      </div>

      <nav className="flex flex-col flex-1 items-center justify-center">
        <ul className="space-y-2 flex-1 pb-4 w-full">
          {navItems.map((item) => (
            <li key={item.path} className="p-4 w-full">
              <button
                onClick={() => navigate(item.path)}
                className={`
                  flex items-center justify-start p-2 w-full 
                  border-2 border-[#BD984D] rounded-full 
                  transition-all duration-200 ease-out
                  group relative overflow-hidden
                  ${
                    location.pathname === item.path
                      ? "bg-[#BD984D] text-black scale-[0.98] shadow-inner"
                      : "text-[#BD984D] hover:scale-[1.02] hover:bg-gradient-to-r hover:from-[#BD984D]/5 hover:to-[#BD984D]/15 hover:shadow-[inset_0_0_12px_rgba(189,152,77,0.15)]"
                  }
                `}
                style={{
                  boxShadow:
                    location.pathname === item.path
                      ? "inset 0 2px 4px rgba(0,0,0,0.1)"
                      : "none",
                }}
              >
                <span className="mr-2">
                  <item.icon
                    size={24}
                    className={`
                      transition-colors duration-200
                      ${
                        location.pathname === item.path
                          ? "text-black"
                          : "text-[#BD984D]"
                      }
                    `}
                  />
                </span>
                <span
                  className={`
                  transition-colors duration-200 font-medium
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
            </li>
          ))}
        </ul>

        {/* Logout */}
        <div className="mt-auto pb-4 w-full">
          <button
            onClick={handleLogout || doLogout}
            className={`
              flex items-center justify-start p-2 w-full 
              border-2 border-[#BD984D] rounded-full 
              text-[#BD984D] 
              transition-all duration-200 ease-out 
              group relative overflow-hidden
              hover:scale-[1.02] 
              hover:bg-gradient-to-r hover:from-[#BD984D]/5 hover:to-[#BD984D]/15 
              hover:shadow-[inset_0_0_12px_rgba(189,152,77,0.15)]
            `}
          >
            <span className="mr-2">
              <LogOut
                size={24}
                className="transition-colors duration-200 text-[#BD984D]"
              />
            </span>
            <span className="transition-colors duration-200 font-medium text-[#BD984D]">
              {t("nav.logout")}
            </span>
          </button>
        </div>
      </nav>
    </div>
  );
}
