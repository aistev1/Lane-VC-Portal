import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import Layout from "../components/Layout";
import { documentsAPI } from "../services/api";
import { TableSkeleton, DocumentListSkeleton } from "../components/Skeletons";
import { downloadDocument } from "../utils/downloadDocument";

export default function Documents() {
  const { t } = useTranslation();
  const [documentsData, setDocumentsData] = useState([]);
  const [activeTab, setActiveTab] = useState("All Documents");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const tabs = [
    "All Documents",
    "Signed Agreements",
    "Tax",
    "Annual Statements",
  ];

  const tabLabels = {
    "All Documents": t("documents.allDocuments"),
    "Signed Agreements": t("documents.signedAgreements"),
    "Tax": t("Tax Documents"),
    "Annual Statements": t("documents.annualStatements"),
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch documents via API
      const data = await documentsAPI.getAll();
      setDocumentsData(data || []);
    } catch (err) {
      console.error("Error fetching documents:", err.message || err);
      setError(
        err.message || "Failed to fetch documents. Please try again later."
      );
    } finally {
      setLoading(false);
    }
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

  // Filter documents based on active tab
  const filteredDocs = documentsData.filter((doc) =>
    activeTab === "All Documents" ? true : doc.category === activeTab
  );

  return (
    <Layout>
      <div className="text-gray-900 dark:text-white">
        <div className="bg-gradient-to-b from-white to-[#F8F8F8] dark:from-[#121212] dark:to-black rounded-2xl p-4 sm:p-6 border border-gray-200 dark:border-gray-800 shadow-sm mt-12">
          <h2 className="text-lg sm:text-xl md:text-2xl font-semibold mb-4 sm:mb-6 text-[#BD984D]">
            {tabLabels[activeTab]}
          </h2>

          {/* Tabs */}
          <div className="w-full mb-4 sm:mb-6 border-b border-gray-200 dark:border-gray-800 pb-2">
            <div className="flex flex-wrap gap-2 sm:gap-4">
              {tabs.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 sm:px-6 py-2 sm:py-3 whitespace-nowrap transition-colors duration-200 text-sm sm:text-base ${activeTab === tab
                    ? "text-gray-900 dark:text-white bg-gray-100 dark:bg-[#2a2a2a] border-b-2 border-[#BD984D] font-medium"
                    : "text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
                    }`}
                >
                  {tabLabels[tab]}
                </button>
              ))}
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="space-y-4">
              <DocumentListSkeleton count={6} />
            </div>
          )}

          {/* Error State */}
          {error && <p className="text-center text-red-500 py-6">{error}</p>}

          {/* No Data */}
          {!loading && !error && filteredDocs.length === 0 && (
            <p className="text-center text-gray-500 py-6">
              {t("documents.noDocuments")}
            </p>
          )}

          {/* Desktop Table */}
          {!loading && !error && filteredDocs.length > 0 && (
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-gray-900 dark:text-white bg-gray-50 dark:bg-black rounded-lg shadow-sm min-w-[640px] text-sm border border-gray-200 dark:border-gray-800">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="px-3 py-3 text-[#BD984D] font-semibold">
                      {t("documents.description")}
                    </th>
                    <th className="px-3 py-3 text-[#BD984D] font-semibold">
                      {t("documents.category")}
                    </th>
                    <th className="px-3 py-3 text-[#BD984D] font-semibold">
                      {t("documents.type")}
                    </th>
                    <th className="px-3 py-3 text-[#BD984D] font-semibold">
                      {t("documents.time")}
                    </th>
                    <th className="px-3 py-3 text-[#BD984D] font-semibold">
                      {t("documents.date")}
                    </th>
                    <th className="px-3 py-3 text-[#BD984D] font-semibold">
                      {t("documents.size")}
                    </th>
                    <th className="px-3 py-3 text-[#BD984D] font-semibold">
                      {t("documents.file")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDocs.map((doc) => (
                    <tr
                      key={doc.id}
                      className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-black/30 transition"
                    >
                      <td className="px-3 py-3">{doc.description}</td>
                      <td className="px-3 py-3">{doc.category}</td>
                      <td className="px-3 py-3">{doc.type}</td>
                      <td className="px-3 py-3">{doc.time_uploaded || "—"}</td>
                      <td className="px-3 py-3">{doc.date_uploaded || "—"}</td>
                      <td className="px-3 py-3">
                        {doc.size ? `${doc.size}kb` : "—"}
                      </td>
                      <td className="px-3 py-3">
                        <button
                          onClick={() => handleDownload(doc)}
                          className="bg-[#BD984D] text-black px-3 py-1.5 rounded-lg hover:bg-[#BD984D]/90 transition text-sm font-medium"
                        >
                          {t("documents.download")}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Mobile Cards */}
          {!loading && !error && filteredDocs.length > 0 && (
            <div className="md:hidden space-y-3 max-h-[500px] overflow-y-auto">
              {filteredDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="bg-white dark:bg-black p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-[#BD984D] transition shadow-sm"
                >
                  <div className="flex justify-between items-start mb-3">
                    <h4 className="text-gray-900 dark:text-white font-medium text-sm truncate mr-2">
                      {doc.description}
                    </h4>
                    <button
                      onClick={() => handleDownload(doc)}
                      className="bg-[#BD984D] text-black px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap"
                    >
                      {t("documents.download")}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-gray-400">Category:</span>
                      <span className="text-gray-900 dark:text-white ml-1">
                        {doc.category}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400">Type:</span>
                      <span className="text-gray-900 dark:text-white ml-1">
                        {doc.type}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400">Time:</span>
                      <span className="text-gray-900 dark:text-white ml-1">
                        {doc.time_uploaded || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400">Date:</span>
                      <span className="text-gray-900 dark:text-white ml-1">
                        {doc.date_uploaded || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400">Size:</span>
                      <span className="text-gray-900 dark:text-white ml-1">
                        {doc.size ? `${doc.size}kb` : "—"}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* View all button */}
          <div className="text-right mt-4">
            <button className="text-[#BD984D] hover:underline text-sm font-medium">
              {t("documents.viewAll")}
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
