import React, { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useSettings } from "../contexts/SettingsContext";
import Layout from "../components/Layout";
import { setThemePreference, getThemePreference } from "../styles/theme";
import { SettingsSkeleton } from "../components/Skeletons";

const initialSettings = {
  language: "English",
  timezone: "UTC-8 (PST)",
  currency: "USD",
  dateFormat: "MM/DD/YYYY",
  theme: "Dark",
  dashboardLayout: "Standard",
  compactView: false,
  showInvestmentHistory: true,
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

const tabs = ["account", "notifications", "privacy", "display"];

export default function Settings() {
  const { t, i18n } = useTranslation();
  const { currency, changeCurrency, loading: currencyLoading } = useSettings();
  const [settings, setSettings] = useState(initialSettings);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("account");
  const [hasChanges, setHasChanges] = useState(false);
  const [showSaveConfirm, setShowSaveConfirm] = useState(false);
  const [showLanguageConfirm, setShowLanguageConfirm] = useState(false);
  const contentRef = useRef(null);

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
    // Simulate load time
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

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

  if (loading) {
    return (
      <Layout>
        <SettingsSkeleton />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="text-gray-900 dark:text-white mt-12">
        <div className="bg-gradient-to-b from-white to-[#F8F8F8] dark:from-[#121212] dark:to-black rounded-2xl p-4 sm:p-6 border border-gray-200 dark:border-gray-800 shadow-sm pb-12 sm:pb-16">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              {t("settings.description")}
            </p>
            {hasChanges && (
              <button
                onClick={handleSave}
                className="bg-[#BD984D] text-black px-6 py-2 rounded-lg font-semibold hover:bg-yellow-400 transition-colors text-sm"
              >
                {t("settings.saveChanges")}
              </button>
            )}
          </div>

          {showSaveConfirm && (
            <div className="mb-6 p-4 bg-green-900/20 border border-green-500 rounded-lg flex items-center gap-3">
              <span className="text-green-500 font-semibold text-sm">
                {t("settings.settingsSaved")}
              </span>
            </div>
          )}

          {showLanguageConfirm && (
            <div className="mb-6 p-4 bg-blue-900/20 border border-blue-500 rounded-lg flex items-center gap-3">
              <span className="text-blue-500 font-semibold text-sm">
                {t("settings.languageChanged")}
              </span>
            </div>
          )}

          {/* Tabs */}
          <div className="w-full mb-6 border-b border-gray-200 dark:border-gray-800 pb-2">
            <div className="flex flex-wrap gap-4">
              {tabs.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-6 py-3 whitespace-nowrap transition-colors duration-200 text-sm font-medium ${
                    activeTab === tab
                      ? "text-gray-900 dark:text-white bg-gray-100 dark:bg-[#2a2a2a] border-b-2 border-[#BD984D]"
                      : "text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
                  }`}
                >
                  {t(`settings.tabs.${tab}`)}
                </button>
              ))}
            </div>
          </div>

          <div ref={contentRef} className="space-y-6 pb-8">
            {/* Account Settings */}
            {activeTab === "account" && (
              <div className="bg-gray-50 dark:bg-black p-6 rounded-2xl border border-gray-200 dark:border-gray-800">
                <h3 className="text-lg font-semibold mb-4 text-[#BD984D]">
                  {t("settings.account.regionalSettings")}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-gray-600 dark:text-gray-400 mb-2 text-sm">
                      {t("settings.account.language")}
                    </label>
                    <select
                      value={settings.language}
                      onChange={(e) =>
                        handleChange(null, "language", e.target.value)
                      }
                      className="w-full bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white px-4 py-3 rounded-lg focus:outline-none focus:border-[#BD984D]"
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
                    <label className="block text-gray-600 dark:text-gray-400 mb-2 text-sm">
                      {t("settings.account.timezone")}
                    </label>
                    <select
                      value={settings.timezone}
                      onChange={(e) =>
                        handleChange(null, "timezone", e.target.value)
                      }
                      className="w-full bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white px-4 py-3 rounded-lg focus:outline-none focus:border-[#BD984D]"
                    >
                      <option value="UTC-8 (PST)">UTC-8 (PST)</option>
                      <option value="UTC-5 (EST)">UTC-5 (EST)</option>
                      <option value="UTC+0 (GMT)">UTC+0 (GMT)</option>
                      <option value="UTC+1 (CET)">UTC+1 (CET)</option>
                      <option value="UTC+8 (CST)">UTC+8 (CST)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-gray-600 dark:text-gray-400 mb-2 text-sm">
                      {t("settings.account.currency")}
                    </label>
                    <select
                      value={currency}
                      onChange={(e) => {
                        changeCurrency(e.target.value);
                        handleChange(null, "currency", e.target.value);
                      }}
                      disabled={currencyLoading}
                      className="w-full bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white px-4 py-3 rounded-lg focus:outline-none focus:border-[#BD984D] disabled:opacity-50"
                    >
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                      <option value="JPY">JPY (¥)</option>
                      <option value="CAD">CAD (C$)</option>
                      <option value="AUD">AUD (A$)</option>
                      <option value="CHF">CHF</option>
                      <option value="CNY">CNY (¥)</option>
                      <option value="INR">INR (₹)</option>
                    </select>
                    {currencyLoading && (
                      <p className="text-xs text-gray-500 mt-1">Updating exchange rates...</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-gray-600 dark:text-gray-400 mb-2 text-sm">
                      {t("settings.account.dateFormat")}
                    </label>
                    <select
                      value={settings.dateFormat}
                      onChange={(e) =>
                        handleChange(null, "dateFormat", e.target.value)
                      }
                      className="w-full bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white px-4 py-3 rounded-lg focus:outline-none focus:border-[#BD984D]"
                    >
                      <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                      <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                      <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Notifications */}
            {activeTab === "notifications" && (
              <div className="space-y-6">
                <div className="bg-gray-50 dark:bg-black p-6 rounded-2xl border border-gray-200 dark:border-gray-800">
                  <h3 className="text-lg font-semibold mb-4 text-[#BD984D]">
                    {t("settings.notifications.emailNotifications")}
                  </h3>
                  <div className="space-y-4">
                    {Object.entries(settings.emailNotifications).map(
                      ([key, value]) => (
                        <div
                          key={key}
                          className="flex justify-between items-center p-4 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700"
                        >
                          <div>
                            <p className="font-medium capitalize">
                              {key.replace(/([A-Z])/g, " $1").trim()}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              {t("settings.notifications.receiveUpdates")}
                            </p>
                          </div>
                          <button
                            onClick={() =>
                              handleChange("emailNotifications", key, !value)
                            }
                            className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${
                              value
                                ? "bg-green-600 text-white"
                                : "bg-gray-300 dark:bg-gray-700 text-gray-600"
                            }`}
                          >
                            {value
                              ? t("settings.notifications.on")
                              : t("settings.notifications.off")}
                          </button>
                        </div>
                      )
                    )}
                  </div>
                </div>

                <div className="bg-gray-50 dark:bg-black p-6 rounded-2xl border border-gray-200 dark:border-gray-800">
                  <h3 className="text-lg font-semibold mb-4 text-[#BD984D]">
                    {t("settings.notifications.pushNotifications")}
                  </h3>
                  <div className="space-y-4">
                    {Object.entries(settings.pushNotifications).map(
                      ([key, value]) => (
                        <div
                          key={key}
                          className="flex justify-between items-center p-4 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700"
                        >
                          <div>
                            <p className="font-medium capitalize">
                              {key.replace(/([A-Z])/g, " $1").trim()}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              {t("settings.notifications.receivePush")}
                            </p>
                          </div>
                          <button
                            onClick={() =>
                              handleChange("pushNotifications", key, !value)
                            }
                            className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${
                              value
                                ? "bg-green-600 text-white"
                                : "bg-gray-300 dark:bg-gray-700 text-gray-600"
                            }`}
                          >
                            {value
                              ? t("settings.notifications.on")
                              : t("settings.notifications.off")}
                          </button>
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Privacy */}
            {activeTab === "privacy" && (
              <div className="space-y-6">
                <div className="bg-gray-50 dark:bg-black p-6 rounded-2xl border border-gray-200 dark:border-gray-800">
                  <h3 className="text-lg font-semibold mb-4 text-[#BD984D]">
                    {t("settings.privacy.privacyControls")}
                  </h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-4 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
                      <div>
                        <p className="font-medium">
                          {t("settings.privacy.profileVisibility")}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {t("settings.privacy.profilePrivate")}
                        </p>
                      </div>
                      <span className="bg-[#BD984D] text-black px-4 py-2 rounded-full text-xs font-bold">
                        {t("settings.privacy.private")}
                      </span>
                    </div>

                    <div className="flex justify-between items-center p-4 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
                      <div>
                        <p className="font-medium">
                          {t("settings.privacy.showInvestmentHistory")}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {t("settings.privacy.displayPortfolio")}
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
                        className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${
                          settings.showInvestmentHistory
                            ? "bg-green-600 text-white"
                            : "bg-gray-300 dark:bg-gray-700 text-gray-600"
                        }`}
                      >
                        {settings.showInvestmentHistory
                          ? t("settings.notifications.on")
                          : t("settings.notifications.off")}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bg-yellow-900/20 border border-yellow-500 rounded-2xl p-6">
                  <h3 className="text-lg font-semibold mb-4 text-yellow-500">
                    {t("settings.privacy.dataManagement")}
                  </h3>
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
                    {t("settings.privacy.downloadData")}
                  </button>
                </div>
              </div>
            )}

            {/* Display */}
            {activeTab === "display" && (
              <div className="bg-gray-50 dark:bg-black p-6 rounded-2xl border border-gray-200 dark:border-gray-800">
                <h3 className="text-lg font-semibold mb-4 text-[#BD984D]">
                  {t("settings.display.appearance")}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-gray-600 dark:text-gray-400 mb-2 text-sm">
                      {t("settings.display.theme")}
                    </label>
                    <select
                      value={settings.theme}
                      onChange={(e) =>
                        handleChange(null, "theme", e.target.value)
                      }
                      className="w-full bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white px-4 py-3 rounded-lg focus:outline-none focus:border-[#BD984D]"
                    >
                      <option value="Dark">Dark</option>
                      <option value="Light">Light</option>
                      <option value="Auto">Auto (System)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-gray-600 dark:text-gray-400 mb-2 text-sm">
                      {t("settings.display.dashboardLayout")}
                    </label>
                    <select
                      value={settings.dashboardLayout}
                      onChange={(e) =>
                        handleChange(null, "dashboardLayout", e.target.value)
                      }
                      className="w-full bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white px-4 py-3 rounded-lg focus:outline-none focus:border-[#BD984D]"
                    >
                      <option value="Standard">Standard</option>
                      <option value="Compact">Compact</option>
                      <option value="Wide">Wide</option>
                    </select>
                  </div>
                </div>
                <div className="mt-6">
                  <div className="flex justify-between items-center p-4 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div>
                      <p className="font-medium">
                        {t("settings.display.compactView")}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {t("settings.display.showMoreInfo")}
                      </p>
                    </div>
                    <button
                      onClick={() =>
                        handleChange(null, "compactView", !settings.compactView)
                      }
                      className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${
                        settings.compactView
                          ? "bg-green-600 text-white"
                          : "bg-gray-300 dark:bg-gray-700 text-gray-600"
                      }`}
                    >
                      {settings.compactView
                        ? t("settings.notifications.on")
                        : t("settings.notifications.off")}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="text-right mt-8">
            <button className="text-[#BD984D] hover:underline text-sm font-medium">
              {t("settings.viewAll")}
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
