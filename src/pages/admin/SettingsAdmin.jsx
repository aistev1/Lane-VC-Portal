import React, { useState, useEffect, useRef } from "react";
import AdminLayout from "../../components/admin/Layout.jsx";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { setThemePreference, getThemePreference } from "../../styles/theme.js";
import { SettingsSkeleton } from "../../components/Skeletons";

// Safe reader for localStorage
const read = (key, fallback = "") => {
  if (typeof window === "undefined") return fallback;
  const v = localStorage.getItem(key);
  return v == null || v === "undefined" ? fallback : v;
};

const initialSettings = {
  language: "English",
  timezone: "UTC-8 (PST)",
  currency: "USD",
  dateFormat: "MM/DD/YYYY",
  theme: "Dark",
  dashboardLayout: "Standard",
  compactView: false,
  profileVisibility: "Private",
  showInvestmentHistory: true,
  allowDataSharing: false,
  emailNotifications: {
    investments: true,
    updates: true,
    marketing: false,
  },
  pushNotifications: {
    investments: true,
    updates: false,
  },
};

const tabs = ["Account", "Notifications", "Privacy", "Display"];

export default function SettingsAdmin() {
  const { t, i18n } = useTranslation();
  const [settings, setSettings] = useState(initialSettings);
  const [activeTab, setActiveTab] = useState("Account");
  const [hasChanges, setHasChanges] = useState(false);
  const [showSaveConfirm, setShowSaveConfirm] = useState(false);
  const [showLanguageConfirm, setShowLanguageConfirm] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isEditingProfilePic, setIsEditingProfilePic] = useState(false);
  const [formData, setFormData] = useState({
    yourName: read('adminName', read('userName', 'Charlene Reed')),
    userName: read('adminName', read('userName', 'charlene_reed')),
    email: read('adminEmail', read('userEmail', 'charlene@example.com')),
    password: "••••••••",
    dateOfBirth: "25 January 1990",
    recentAddress: "San Jose, California, USA",
    permanentAddress: "San Jose, California, USA",
    city: "San Jose",
    postalCode: "45962",
    country: "USA",
  });
  const [users, setUsers] = useState([
    {
      id: 1,
      name: "John Doe",
      email: "john@example.com",
      role: "Investor",
      status: "Active",
      lastLogin: "2025-10-05",
    },
    {
      id: 2,
      name: "Jane Smith",
      email: "jane@example.com",
      role: "Admin",
      status: "Active",
      lastLogin: "2025-10-06",
    },
    {
      id: 3,
      name: "Mike Johnson",
      email: "mike@example.com",
      role: "Investor",
      status: "Suspended",
      lastLogin: "2025-09-30",
    },
  ]);
  const [showUserModal, setShowUserModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const contentRef = useRef(null);

  // Initialize theme and language selection state on mount (global theme handled by initializeTheme)
  useEffect(() => {
    const pref = getThemePreference();
    const label =
      pref === "dark" ? "Dark" : pref === "light" ? "Light" : "Auto";
    // Map i18n language code back to select option
    const langMap = {
      en: "English",
      es: "Spanish",
      fr: "French",
      de: "German",
      sv: "Swedish",
      ko: "Korean",
    };
    const currentLang = langMap[i18n.language] || "English";
    setSettings((prev) => ({ ...prev, theme: label, language: currentLang }));
    // Initialize admin investor capability if previously saved
    const adminIsInvestor = localStorage.getItem("adminIsInvestor");
    if (adminIsInvestor == null) {
      // Default to false for admins (can be enabled)
      try {
        localStorage.setItem("adminIsInvestor", "false");
      } catch {}
    }
  }, []);

  // Scroll to top when tab changes
  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.scrollTop = 0;
    }
  }, [activeTab]);

  const handleChange = (category, field, value) => {
    if (category) {
      setSettings({
        ...settings,
        [category]: {
          ...settings[category],
          [field]: value,
        },
      });
    } else {
      setSettings({ ...settings, [field]: value });

      // Handle theme changes immediately (global via theme utility)
      if (field === "theme") {
        const normalized = (value || "").toLowerCase();
        const pref =
          normalized === "auto"
            ? "auto"
            : normalized === "dark"
            ? "dark"
            : "light";
        setThemePreference(pref);
      }

      if (field === "language") {
        // Map select option values to i18n language codes
        const languageMap = {
          English: "en",
          Spanish: "es",
          French: "fr",
          German: "de",
          Swedish: "sv",
          Korean: "ko",
        };
        const langCode = languageMap[value] || "en";
        i18n.changeLanguage(langCode).then(() => {
          setShowLanguageConfirm(true);
          setTimeout(() => setShowLanguageConfirm(false), 3000);
        });
      }
    }
    setHasChanges(true);
  };

  const handleSave = () => {
    setShowSaveConfirm(true);
    setHasChanges(false);
    setTimeout(() => setShowSaveConfirm(false), 3000);
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSaveInfo = () => {
    console.log("Profile info saved:", formData);
    alert("Profile information saved successfully!");
  };

  const handleProfilePicEdit = () => {
    setIsEditingProfilePic(true);
    setTimeout(() => {
      setIsEditingProfilePic(false);
      alert("Profile picture updated!");
    }, 1000);
  };

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.removeItem("cachedUser");
    window.location.href = "/";
  };

  return (
    <AdminLayout>
      <div
        ref={contentRef}
        className="w-full bg-[#FAFAFA] dark:bg-[#1a1a1a] text-[#2C2C2C] dark:text-white p-4 sm:p-6 md:p-8 rounded-3xl shadow-lg mt-4 sm:mt-6 md:mt-8 mb-4 sm:mb-6 md:mb-8 overflow-x-hidden overflow-y-auto max-h-[calc(100vh-8rem)] settings-scroll"
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 sm:mb-8 pb-4 sm:pb-6 border-b border-gray-700 gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#BD984D] mb-2">
              {t("admin.settings.title")}
            </h2>
            <p className="text-gray-400 text-sm sm:text-base">
              {t("admin.settings.description")}
            </p>
          </div>
          {hasChanges && (
            <div className="flex gap-3 w-full sm:w-auto">
              {/* BRAND COLOR - DO NOT CHANGE */}
              <button
                onClick={handleSave}
                className="bg-[#BD984D] text-black px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-semibold hover:bg-[#a8844a] transition-all hover:scale-105 flex items-center justify-center gap-2 w-full sm:w-auto text-sm sm:text-base"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 sm:h-5 sm:w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path d="M7.707 10.293a1 1 0 10-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 11.586V6h5a2 2 0 012 2v7a2 2 0 01-2 2H4a2 2 0 01-2-2V8a2 2 0 012-2h5v5.586l-1.293-1.293zM9 4a1 1 0 012 0v2H9V4z" />
                </svg>
                Save Changes
              </button>
            </div>
          )}
        </div>

        {/* Success Message */}
        {showSaveConfirm && (
          <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-green-900/30 border border-green-500 rounded-lg flex items-center gap-2 sm:gap-3">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 sm:h-6 sm:w-6 text-green-500 flex-shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span className="text-green-500 font-semibold text-sm sm:text-base">
              {t("admin.settings.settingsSaved")}
            </span>
          </div>
        )}

        {/* Language Change Message */}
        {showLanguageConfirm && (
          <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-blue-900/30 border border-blue-500 rounded-lg flex items-center gap-2 sm:gap-3">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 sm:h-6 sm:w-6 text-blue-500 flex-shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"
              />
            </svg>
            <span className="text-blue-500 font-semibold text-sm sm:text-base">
              {t("admin.settings.languageChanged")}
            </span>
          </div>
        )}

        {/* Tabs */}
        <div className="w-full mb-4 sm:mb-6 border-b border-[#E0E0E0] dark:border-gray-800 pb-2">
          <div className="flex flex-wrap justify-center gap-2 sm:gap-4 px-2 sm:px-4">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 sm:px-6 py-2 sm:py-3 whitespace-nowrap transition-colors duration-200 text-sm sm:text-base ${
                  activeTab === tab
                    ? "text-[#2C2C2C] dark:text-white bg-[#F0F0F0] dark:bg-[#2a2a2a] border-b-2 border-[#BD984D] font-medium"
                    : "text-[#666666] dark:text-gray-400 hover:bg-[#F5F5F5] dark:hover:bg-gray-800"
                }`}
              >
                {t(`admin.settings.tabs.${tab}`)}
              </button>
            ))}
          </div>
        </div>

        {/* Account Settings */}
        {activeTab === "Account" && (
          <div className="space-y-6 sm:space-y-8">
            <div className="bg-[#F5F5F5] dark:bg-black rounded-2xl p-4 sm:p-6 lg:p-8 border border-[#E0E0E0] dark:border-gray-700 hover:border-[#D0D0D0] dark:hover:border-gray-600 transition-all duration-300">
              <h3 className="text-lg sm:text-xl lg:text-2xl font-semibold text-[#BD984D] mb-4 sm:mb-6">
                {t("admin.settings.account.regionalSettings")}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
                <div>
                  <label className="block text-[#2C2C2C] dark:text-white mb-2 sm:mb-3 font-medium text-sm sm:text-base">
                    {t("admin.settings.account.language")}
                  </label>
                  <select
                    value={settings.language}
                    onChange={(e) =>
                      handleChange(null, "language", e.target.value)
                    }
                    className="w-full bg-[#F0F0F0] dark:bg-[#1a1a1a] border border-[#E0E0E0] dark:border-gray-600 text-[#2C2C2C] dark:text-white px-3 sm:px-4 py-2 sm:py-3 rounded-lg focus:outline-none focus:border-[#BD984D] focus:ring-1 focus:ring-[#BD984D] text-sm sm:text-base"
                  >
                    <option value="English">English</option>
                    <option value="Spanish">Español</option>
                    <option value="French">Français</option>
                    <option value="German">Deutsch</option>
                    <option value="Swedish">Svenska</option>
                    <option value="Korean">한국어</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#2C2C2C] dark:text-white mb-2 sm:mb-3 font-medium text-sm sm:text-base">
                    {t("admin.settings.account.timezone")}
                  </label>
                  <select
                    value={settings.timezone}
                    onChange={(e) =>
                      handleChange(null, "timezone", e.target.value)
                    }
                    className="w-full bg-[#F0F0F0] dark:bg-[#1a1a1a] border border-[#E0E0E0] dark:border-gray-600 text-[#2C2C2C] dark:text-white px-3 sm:px-4 py-2 sm:py-3 rounded-lg focus:outline-none focus:border-[#BD984D] focus:ring-1 focus:ring-[#BD984D] text-sm sm:text-base"
                  >
                    <option value="UTC-8 (PST)">UTC-8 (PST)</option>
                    <option value="UTC-5 (EST)">UTC-5 (EST)</option>
                    <option value="UTC+0 (GMT)">UTC+0 (GMT)</option>
                    <option value="UTC+1 (CET)">UTC+1 (CET)</option>
                    <option value="UTC+8 (CST)">UTC+8 (CST)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#2C2C2C] dark:text-white mb-2 sm:mb-3 font-medium text-sm sm:text-base">
                    {t("admin.settings.account.currency")}
                  </label>
                  <select
                    value={settings.currency}
                    onChange={(e) =>
                      handleChange(null, "currency", e.target.value)
                    }
                    className="w-full bg-[#F0F0F0] dark:bg-[#1a1a1a] border border-[#E0E0E0] dark:border-gray-600 text-[#2C2C2C] dark:text-white px-3 sm:px-4 py-2 sm:py-3 rounded-lg focus:outline-none focus:border-[#BD984D] focus:ring-1 focus:ring-[#BD984D] text-sm sm:text-base"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="JPY">JPY (¥)</option>
                    <option value="CNY">CNY (元)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#2C2C2C] dark:text-white mb-2 sm:mb-3 font-medium text-sm sm:text-base">
                    {t("admin.settings.account.dateFormat")}
                  </label>
                  <select
                    value={settings.dateFormat}
                    onChange={(e) =>
                      handleChange(null, "dateFormat", e.target.value)
                    }
                    className="w-full bg-[#F0F0F0] dark:bg-[#1a1a1a] border border-[#E0E0E0] dark:border-gray-600 text-[#2C2C2C] dark:text-white px-3 sm:px-4 py-2 sm:py-3 rounded-lg focus:outline-none focus:border-[#BD984D] focus:ring-1 focus:ring-[#BD984D] text-sm sm:text-base"
                  >
                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Admin role capabilities */}
            <div className="bg-[#F5F5F5] dark:bg-black rounded-2xl p-4 sm:p-6 lg:p-8 border border-[#E0E0E0] dark:border-gray-700">
              <h3 className="text-lg sm:text-xl lg:text-2xl font-semibold text-[#BD984D] mb-4 sm:mb-6">
                {t("admin.settings.account.roleCapabilities")}
              </h3>
              <div className="flex items-start justify-between gap-4 p-3 sm:p-4 bg-[#F0F0F0] dark:bg-[#1a1a1a] rounded-lg">
                <div>
                  <p className="text-gray-900 dark:text-white font-medium">
                    {t("admin.settings.account.alsoAnInvestor")}
                  </p>
                  <p className="text-gray-400 text-sm">
                    {t("admin.settings.account.allowAdminAccess")}
                  </p>
                </div>
                {(() => {
                  const enabled =
                    typeof window !== "undefined" &&
                    localStorage.getItem("adminIsInvestor") === "true";
                  return (
                    <button
                      onClick={() => {
                        const next = !enabled;
                        try {
                          localStorage.setItem("adminIsInvestor", String(next));
                        } catch {}
                        setHasChanges(true);
                        // soft feedback
                        alert(
                          `Admin investor access ${
                            next ? "enabled" : "disabled"
                          }.`
                        );
                      }}
                      className={`px-4 sm:px-5 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 hover:scale-110 shadow-md w-full sm:w-auto ${
                        enabled
                          ? "bg-green-600 text-white hover:bg-green-700"
                          : "bg-gray-600 text-gray-300 hover:bg-gray-500"
                      }`}
                    >
                      {enabled ? "ON" : "OFF"}
                    </button>
                  );
                })()}
              </div>
              <p className="text-xs text-gray-500 mt-2">
                {t("admin.settings.account.tip")}
              </p>
            </div>
          </div>
        )}

        {/* Notification Settings */}
        {activeTab === "Notifications" && (
          <div className="space-y-6 sm:space-y-8">
            <div className="bg-[#F5F5F5] dark:bg-black rounded-2xl p-4 sm:p-6 lg:p-8 border border-[#E0E0E0] dark:border-gray-700 hover:border-[#D0D0D0] dark:hover:border-gray-600 transition-all duration-300">
              <h3 className="text-lg sm:text-xl lg:text-2xl font-semibold text-[#BD984D] mb-4 sm:mb-6">
                {t("admin.settings.notifications.emailNotifications")}
              </h3>
              <div className="space-y-3 sm:space-y-4">
                {Object.entries(settings.emailNotifications).map(
                  ([key, value]) => (
                    <div
                      key={key}
                      className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-[#F0F0F0] dark:bg-[#1a1a1a] rounded-lg"
                    >
                      <div className="flex-1">
                        <p className="text-gray-900 dark:text-white font-medium capitalize text-sm sm:text-base">
                          {key.replace(/([A-Z])/g, " $1").trim()}
                        </p>
                        <p className="text-gray-400 text-xs sm:text-sm mt-1">
                          {t("admin.settings.notifications.receiveUpdates")}
                        </p>
                      </div>
                      <button
                        onClick={() =>
                          handleChange("emailNotifications", key, !value)
                        }
                        className={`px-4 sm:px-5 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 hover:scale-110 shadow-md w-full sm:w-auto ${
                          value
                            ? "bg-green-600 text-white hover:bg-green-700"
                            : "bg-gray-600 text-gray-300 hover:bg-gray-500"
                        }`}
                      >
                        {value
                          ? t("admin.settings.notifications.on")
                          : t("admin.settings.notifications.off")}
                      </button>
                    </div>
                  )
                )}
              </div>
            </div>

            <div className="bg-[#F5F5F5] dark:bg-black rounded-2xl p-6 border border-[#E0E0E0] dark:border-gray-700">
              <h3 className="text-xl font-semibold text-[#BD984D] mb-4">
                {t("admin.settings.notifications.pushNotifications")}
              </h3>
              <div className="space-y-4">
                {Object.entries(settings.pushNotifications).map(
                  ([key, value]) => (
                    <div
                      key={key}
                      className="flex justify-between items-center p-3 bg-[#F0F0F0] dark:bg-[#1a1a1a] rounded-lg"
                    >
                      <div>
                        <p className="text-gray-900 dark:text-white font-medium capitalize">
                          {key.replace(/([A-Z])/g, " $1").trim()}
                        </p>
                        <p className="text-gray-400 text-sm">
                          {t("admin.settings.notifications.receivePush")}
                        </p>
                      </div>
                      <button
                        onClick={() =>
                          handleChange("pushNotifications", key, !value)
                        }
                        className={`px-4 py-1 rounded-full text-sm font-semibold transition-all hover:scale-105 ${
                          value
                            ? "bg-green-600 text-white hover:bg-green-700"
                            : "bg-gray-600 text-gray-300 hover:bg-gray-500"
                        }`}
                      >
                        {value
                          ? t("admin.settings.notifications.on")
                          : t("admin.settings.notifications.off")}
                      </button>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        )}

        {/* Privacy Settings */}
        {activeTab === "Privacy" && (
          <div className="space-y-6">
            <div className="bg-[#F5F5F5] dark:bg-black rounded-2xl p-6 border border-[#E0E0E0] dark:border-gray-700">
              <h3 className="text-xl font-semibold text-[#BD984D] mb-4">
                {t("admin.settings.privacy.privacyControls")}
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-[#F0F0F0] dark:bg-[#1a1a1a] rounded-lg">
                  <div>
                    <p className="text-gray-900 dark:text-white font-medium">
                      {t("admin.settings.privacy.profileVisibility")}
                    </p>
                    <p className="text-gray-400 text-sm">
                      {t("admin.settings.privacy.whoCanSee")}
                    </p>
                  </div>
                  {/* BRAND COLOR - DO NOT CHANGE */}
                  <select
                    value={settings.profileVisibility}
                    onChange={(e) =>
                      handleChange(null, "profileVisibility", e.target.value)
                    }
                    className="bg-[#BD984D] text-[#2C2C2C] dark:text-white font-semibold px-4 py-2 rounded-md border-2 border-transparent focus:border-[#BD984D] focus:ring-2 focus:ring-[#BD984D]/20 outline-none transition-all cursor-pointer"
                  >
                    <option
                      value="Private"
                      className="bg-[#FAFAFA] dark:bg-gray-900 text-[#2C2C2C] dark:text-white"
                    >
                      {t("admin.settings.privacy.private")}
                    </option>
                    <option
                      value="Public"
                      className="bg-[#FAFAFA] dark:bg-gray-900 text-[#2C2C2C] dark:text-white"
                    >
                      {t("admin.settings.privacy.public")}
                    </option>
                    <option
                      value="Investors Only"
                      className="bg-[#FAFAFA] dark:bg-gray-900 text-[#2C2C2C] dark:text-white"
                    >
                      {t("admin.settings.privacy.investorsOnly")}
                    </option>
                  </select>
                </div>

                <div className="flex justify-between items-center p-3 bg-[#F0F0F0] dark:bg-[#1a1a1a] rounded-lg">
                  <div>
                    <p className="text-gray-900 dark:text-white font-medium">
                      {t("admin.settings.privacy.showInvestmentHistory")}
                    </p>
                    <p className="text-gray-400 text-sm">
                      {t("admin.settings.privacy.displayPortfolio")}
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      handleChange(
                        null,
                        "showInvestmentHistory",
                        !settings.showInvestmentHistory
                      )
                    }
                    className={`px-4 py-1 rounded-full text-sm font-semibold transition-all hover:scale-105 ${
                      settings.showInvestmentHistory
                        ? "bg-green-600 text-white hover:bg-green-700"
                        : "bg-gray-600 text-gray-300 hover:bg-gray-500"
                    }`}
                  >
                    {settings.showInvestmentHistory ? "ON" : "OFF"}
                  </button>
                </div>

                <div className="flex justify-between items-center p-3 bg-[#F0F0F0] dark:bg-[#1a1a1a] rounded-lg">
                  <div>
                    <p className="text-gray-900 dark:text-white font-medium">
                      {t("admin.settings.privacy.allowDataSharing")}
                    </p>
                    <p className="text-gray-400 text-sm">
                      {t("admin.settings.privacy.shareAnonymized")}
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      handleChange(
                        null,
                        "allowDataSharing",
                        !settings.allowDataSharing
                      )
                    }
                    className={`px-4 py-1 rounded-full text-sm font-semibold transition-all hover:scale-105 ${
                      settings.allowDataSharing
                        ? "bg-green-600 text-white hover:bg-green-700"
                        : "bg-gray-600 text-gray-300 hover:bg-gray-500"
                    }`}
                  >
                    {settings.allowDataSharing ? "ON" : "OFF"}
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-red-900/20 border border-red-500 rounded-2xl p-6">
              <h3 className="text-xl font-semibold text-red-500 mb-4">
                {t("admin.settings.privacy.dataManagement")}
              </h3>
              <div className="space-y-3">
                <button className="w-full bg-transparent border-2 border-yellow-500 text-yellow-500 px-6 py-3 rounded-lg font-semibold hover:bg-yellow-500 hover:text-black transition-all flex items-center justify-center gap-2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                    />
                  </svg>
                  {t("admin.settings.privacy.downloadData")}
                </button>
                <button className="w-full bg-transparent border-2 border-red-500 text-red-500 px-6 py-3 rounded-lg font-semibold hover:bg-red-500 hover:text-white transition-all flex items-center justify-center gap-2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                  {t("admin.settings.privacy.deleteAccount")}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Display Settings */}
        {activeTab === "Display" && (
          <div className="space-y-6">
            <div className="bg-[#F5F5F5] dark:bg-black rounded-2xl p-6 border border-[#E0E0E0] dark:border-gray-700">
              <h3 className="text-xl font-semibold text-[#BD984D] mb-4">
                {t("admin.settings.display.appearance")}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[#2C2C2C] dark:text-white mb-2 font-medium">
                    {t("admin.settings.display.theme")}
                  </label>
                  <select
                    value={settings.theme}
                    onChange={(e) =>
                      handleChange(null, "theme", e.target.value)
                    }
                    className="w-full bg-[#F0F0F0] dark:bg-[#1a1a1a] border border-[#E0E0E0] dark:border-gray-600 text-[#2C2C2C] dark:text-white px-4 py-3 rounded-lg focus:outline-none focus:border-[#BD984D] focus:ring-1 focus:ring-[#BD984D]"
                  >
                    <option value="Dark">Dark</option>
                    <option value="Light">Light</option>
                    <option value="Auto">Auto (System)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#2C2C2C] dark:text-white mb-2 font-medium">
                    {t("admin.settings.display.dashboardLayout")}
                  </label>
                  <select
                    value={settings.dashboardLayout}
                    onChange={(e) =>
                      handleChange(null, "dashboardLayout", e.target.value)
                    }
                    className="w-full bg-[#F0F0F0] dark:bg-[#1a1a1a] border border-[#E0E0E0] dark:border-gray-600 text-[#2C2C2C] dark:text-white px-4 py-3 rounded-lg focus:outline-none focus:border-[#BD984D] focus:ring-1 focus:ring-[#BD984D]"
                  >
                    <option value="Standard">Standard</option>
                    <option value="Compact">Compact</option>
                    <option value="Wide">Wide</option>
                  </select>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <div className="flex justify-between items-center p-3 bg-[#F0F0F0] dark:bg-[#1a1a1a] rounded-lg">
                  <div>
                    <p className="text-gray-900 dark:text-white font-medium">
                      {t("admin.settings.display.compactView")}
                    </p>
                    <p className="text-gray-400 text-sm">
                      {t("admin.settings.display.showMoreInfo")}
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      handleChange(null, "compactView", !settings.compactView)
                    }
                    className={`px-4 py-1 rounded-full text-sm font-semibold transition-all hover:scale-105 ${
                      settings.compactView
                        ? "bg-green-600 text-white hover:bg-green-700"
                        : "bg-gray-600 text-gray-300 hover:bg-gray-500"
                    }`}
                  >
                    {settings.compactView ? "ON" : "OFF"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
