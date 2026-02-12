const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const getBackendOrigin = () => API_URL.replace(/\/api\/?$/, "");

const parseContentDispositionFilename = (value) => {
  if (!value) return null;

  // filename*=UTF-8''encoded
  const starMatch = value.match(/filename\*\s*=\s*UTF-8''([^;]+)/i);
  if (starMatch?.[1]) {
    try {
      return decodeURIComponent(starMatch[1].trim());
    } catch {
      return starMatch[1].trim();
    }
  }

  // filename="name.ext" or filename=name.ext
  const filenameMatch = value.match(/filename\s*=\s*(?:"([^"]+)"|([^;]+))/i);
  return (filenameMatch?.[1] || filenameMatch?.[2] || "").trim() || null;
};

const inferExtensionFromUrl = (fileUrl) => {
  if (!fileUrl) return "";
  const clean = fileUrl.split("?")[0].split("#")[0];
  const last = clean.split("/").pop() || "";
  const dot = last.lastIndexOf(".");
  if (dot === -1) return "";
  const ext = last.slice(dot);
  return ext.length <= 10 ? ext : "";
};

const sanitizeFilename = (name) => {
  const base = (name || "download")
    .toString()
    .trim()
    .replace(/[\\/]+/g, "-")
    .replace(/\s+/g, " ")
    .slice(0, 120);

  return base || "download";
};

/**
 * Downloads a document in a way that works with Bearer token auth.
 *
 * Priority:
 * 1) If fileUrl is an absolute URL, open it in a new tab (may already be a signed URL).
 * 2) If id is provided, fetch /api/documents/:id/download with Authorization header and force a browser download.
 * 3) If only a relative fileUrl is provided (e.g. /uploads/.. or /documents/..), fetch from backend origin and force download.
 */
export const downloadDocument = async ({ id, fileUrl, fallbackName } = {}) => {
  if (fileUrl && /^https?:\/\//i.test(fileUrl)) {
    window.open(fileUrl, "_blank", "noopener,noreferrer");
    return;
  }

  const token = localStorage.getItem("accessToken");

  const downloadUrl = id
    ? `${API_URL}/documents/${id}/download`
    : fileUrl
      ? `${getBackendOrigin()}${fileUrl.startsWith("/") ? fileUrl : `/${fileUrl}`}`
      : null;

  if (!downloadUrl) {
    throw new Error("No document available to download.");
  }

  const headers = {};
  // Only send Authorization when hitting the protected API endpoint.
  if (id && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(downloadUrl, { method: "GET", headers });

  if (!response.ok) {
    const text = await response.text();
    let message = `Download failed (HTTP ${response.status})`;
    try {
      const parsed = text ? JSON.parse(text) : null;
      message = parsed?.error || parsed?.message || message;
    } catch {
      if (text) message = text;
    }
    throw new Error(message);
  }

  const disposition = response.headers.get("content-disposition");
  const suggested = parseContentDispositionFilename(disposition);
  const ext = inferExtensionFromUrl(fileUrl) || (suggested ? inferExtensionFromUrl(suggested) : "");
  const baseName = sanitizeFilename(suggested || fallbackName || (id ? `document-${id}` : "download"));
  const filename = ext && !baseName.toLowerCase().endsWith(ext.toLowerCase()) ? `${baseName}${ext}` : baseName;

  const blob = await response.blob();
  const objectUrl = window.URL.createObjectURL(blob);

  try {
    const a = document.createElement("a");
    a.href = objectUrl;
    a.download = filename;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
  } finally {
    // Give the browser a tick to start the download before revoking.
    setTimeout(() => window.URL.revokeObjectURL(objectUrl), 0);
  }
};
