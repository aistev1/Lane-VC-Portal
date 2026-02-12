// API base URL - change this based on environment
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Helper to get auth token from localStorage
const getToken = () => localStorage.getItem("accessToken");

// Helper for fetch requests with a default timeout
const apiFetch = async (endpoint, options = {}) => {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token && !options.skipAuth) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const url = `${API_URL}${endpoint}`;
  const controller = new AbortController();
  const timeoutMs = options.timeoutMs || 15000; // increased from 8000
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
      signal: controller.signal,
    });
  } catch (networkErr) {
    const aborted = controller.signal.aborted;
    console.error("Network error calling API:", { url, networkErr });
    clearTimeout(timeout);
    throw new Error(
      aborted
        ? "Request timed out. Please retry."
        : "Network error. Is the backend running?"
    );
  } finally {
    clearTimeout(timeout);
  }

  // Try to parse JSON, but tolerate non-JSON responses
  let data;
  let rawText = "";
  try {
    rawText = await response.text();
    data = rawText ? JSON.parse(rawText) : {};
  } catch (parseErr) {
    data = { message: rawText };
  }

  if (!response.ok) {
    const message =
      data.error || data.message || data.msg || `HTTP ${response.status}`;
    console.error("API error response:", {
      url,
      status: response.status,
      data,
    });

    // Handle unauthorized globally
    if (response.status === 401) {
      try {
        localStorage.removeItem("accessToken");
        localStorage.setItem("loggedIn", "false");
      } catch {}
      throw new Error("Unauthorized. Please log in again.");
    }

    // Create error object with additional data for conflicts
    const error = new Error(message);
    if (data.conflicts) {
      error.conflicts = data.conflicts;
    }
    throw error;
  }

  return data;
};

// Auth API
export const authAPI = {
  login: async (email, password) => {
    return apiFetch("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
      skipAuth: true,
    });
  },

  logout: async () => {
    return apiFetch("/auth/logout", {
      method: "POST",
    });
  },

  getUser: async () => {
    console.log("api.js: getUser called");
    const result = await apiFetch("/auth/user");
    console.log("api.js: getUser result:", result);
    return result;
  },
};

// Profiles API
export const profilesAPI = {
  getCurrent: async () => {
    return apiFetch("/profiles/me");
  },

  updateCurrent: async (formData) => {
    const token = getToken();
    const response = await fetch(`${API_URL}/profiles/me`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData, // Don't set Content-Type for FormData
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Update failed");
    }

    return data;
  },

  // Admin-only: list all profiles (filter by role in UI)
  getAll: async () => {
    const res = await apiFetch("/profiles");
    return res.profiles || [];
  },
};

// Documents API
export const documentsAPI = {
  getAll: async (options = {}) => {
    const params = new URLSearchParams();
    if (options.includeDeleted) {
      params.set("includeDeleted", "true");
    }
    const qs = params.toString();
    const endpoint = qs ? `/documents?${qs}` : "/documents";
    return apiFetch(endpoint, { timeoutMs: options.timeoutMs });
  },

  upload: async (formData) => {
    const token = getToken();
    const response = await fetch(`${API_URL}/documents/upload`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData, // Don't set Content-Type for FormData
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Upload failed");
    }

    return data;
  },

  delete: async (id) => {
    return apiFetch(`/documents/${id}`, {
      method: "DELETE",
    });
  },

  restore: async (id) => {
    return apiFetch(`/documents/${id}/restore`, {
      method: "POST",
    });
  },

  getAssignments: async (id) => {
    return apiFetch(`/documents/${id}/assignments`);
  },

  setAssignments: async (
    id,
    { assignToAll = false, investorIds = [] } = {}
  ) => {
    return apiFetch(`/documents/${id}/assignments`, {
      method: "POST",
      body: JSON.stringify({ assignToAll, investorIds }),
    });
  },
};

// Investors API
export const investorsAPI = {
  getAll: async (options = {}) => {
    return apiFetch("/investors", { timeoutMs: options.timeoutMs });
  },

  getById: async (id) => {
    return apiFetch(`/investors/${id}`);
  },

  create: async (investorData) => {
    return apiFetch("/investors", {
      method: "POST",
      body: JSON.stringify(investorData),
    });
  },

  update: async (id, investorData) => {
    return apiFetch(`/investors/${id}`, {
      method: "PUT",
      body: JSON.stringify(investorData),
    });
  },

  delete: async (id) => {
    return apiFetch(`/investors/${id}`, {
      method: "DELETE",
    });
  },

  assignCompanies: async (investorId, companyIds) => {
    return apiFetch(`/investors/${investorId}/assign-companies`, {
      method: "POST",
      body: JSON.stringify({ companyIds }),
    });
  },

  getAssignedCompanies: async (investorId) => {
    return apiFetch(`/investors/${investorId}/companies`);
  },

  getAvailableCompanies: async () => {
    return apiFetch("/investors/available-companies");
  },
};

// Companies API
export const companiesAPI = {
  getAll: async (options = {}) => {
    const result = await apiFetch("/companies", { timeoutMs: options.timeoutMs });
    console.log('Companies API result:', result);
    return result;
  },

  // Get companies for current user
  getForUser: async (options = {}) => {
    const result = await apiFetch("/companies/user", { timeoutMs: options.timeoutMs });
    console.log('User companies result:', result);
    return result;
  },

  // Get companies assigned to current user/investor
  getAssigned: async (options = {}) => {
    const result = await apiFetch("/companies/assigned", { timeoutMs: options.timeoutMs });
    console.log('Assigned companies result:', result);
    return result;
  },

  create: async (companyData) => {
    return apiFetch("/companies", {
      method: "POST",
      body: JSON.stringify(companyData),
    });
  },
  update: async (companyId, companyData) => {
    return apiFetch(`/companies/${companyId}`, {
      method: "PUT",
      body: JSON.stringify(companyData),
    });
  },

  delete: async (companyId) => {
    return apiFetch(`/companies/${companyId}`, {
      method: "DELETE",
    });
  },

  // Get investors and their investment breakdown for a company (admin)
  getInvestorsForCompany: async (companyId) => {
    return apiFetch(`/companies/${companyId}/investors`);
  },
};

// Investments API
export const investmentsAPI = {
  getAll: async () => {
    return apiFetch("/investments");
  },
};

// Admin API
export const adminAPI = {
  getInvestors: async () => {
    const response = await apiFetch("/admin/investors");
    return response.investors || [];
  },

  getInvestments: async () => {
    const response = await apiFetch("/admin/investments");
    return response.investments || [];
  },

  getDashboard: async () => {
    return apiFetch("/admin/dashboard");
  },
  getAnalyticsTimeseries: async () => {
    const response = await apiFetch("/admin/analytics/timeseries");
    return response.series || [];
  },
};

// News API
export const newsAPI = {
  getAll: async () => {
    return apiFetch("/news");
  },

  create: async (newsData) => {
    return apiFetch("/news", {
      method: "POST",
      body: JSON.stringify(newsData),
    });
  },

  update: async (id, newsData) => {
    return apiFetch(`/news/${id}`, {
      method: "PUT",
      body: JSON.stringify(newsData),
    });
  },

  delete: async (id) => {
    return apiFetch(`/news/${id}`, {
      method: "DELETE",
    });
  },
};
