import dotenv from "dotenv";
import dns from "node:dns";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables before anything else (works even if started from repo root)
dotenv.config({ path: path.resolve(__dirname, ".env"), quiet: true, debug: false });

// Prefer IPv4 to avoid IPv6 DNS hang issues on some Linux networks.
try {
  dns.setDefaultResultOrder('ipv4first');
} catch {}

import express from "express";
import cors from "cors";
import fs from "node:fs";
import investorsRouter from "./routes/investors.js";
import companiesRouter from "./routes/companies.js";
import investmentsRouter from "./routes/investments.js";
import adminRouter from "./routes/admin.js";
import documentsRouter from "./routes/documents.js";
import authRouter from "./routes/auth.js";
import profilesRouter from "./routes/profiles.js";
import newsRouter from "./routes/news.js";

const app = express();
const port = process.env.PORT || 5000;

// Configure CORS: allow the frontend origin(s) from env FRONTEND_URL (comma-separated),
// otherwise default to allow all origins (useful for quick deploys).
const rawFrontendUrls = process.env.FRONTEND_URL || process.env.VITE_API_URL || "";
const allowedOrigins = rawFrontendUrls
  .split(',')
  .map(s => s.trim())
  .filter(Boolean);

if (allowedOrigins.length) {
  app.use(cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true); // allow server-to-server or same-origin requests
      if (allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error('CORS policy: Origin not allowed'), false);
    }
  }));
  console.log('CORS: restricted to', allowedOrigins);
} else {
  app.use(cors());
  console.log('CORS: allowing all origins (no FRONTEND_URL set)');
}
app.use(express.json());

// Add logging middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// Auth and profile routes
app.use("/api/auth", authRouter);
app.use("/api/profiles", profilesRouter);

// Existing routes
app.use("/api/investors", investorsRouter);
app.use("/api/companies", companiesRouter);
app.use("/api/investments", investmentsRouter);
app.use("/api/admin", adminRouter);
app.use("/api/news", newsRouter);

app.use("/api/documents", documentsRouter);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/documents", express.static(path.join(__dirname, "documents")));
app.use("/uploads/profiles", express.static(path.join(__dirname, "uploads", "profiles")));

app.get("/", (req, res) => {
  res.json({ message: "Lane VC Portal API" });
});

// Serve frontend build if it exists (allows a single render service to host frontend+backend)
const frontendDist = path.join(__dirname, '..', 'dist');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  // Fallback middleware for SPA routing (avoid registering explicit wildcard route)
  app.use((req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads') || req.path.startsWith('/documents')) {
      return next();
    }
    res.sendFile(path.join(frontendDist, 'index.html'), (err) => {
      if (err) return next(err);
    });
  });
}

// Health check: verifies backend can reach Supabase quickly
app.get("/api/health/supabase", async (req, res) => {
  try {
    const { createClient } = await import('@supabase/supabase-js');
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
    const sb = createClient(url, key);
    const start = Date.now();
    const { error } = await sb.from('profiles').select('id').limit(1);
    const ms = Date.now() - start;
    if (error) {
      return res.status(500).json({ ok: false, ms, error: error.message });
    }
    return res.json({ ok: true, ms });
  } catch (e) {
    return res.status(500).json({ ok: false, error: e.message || 'health_check_failed' });
  }
});

// Direct test route for investors
app.get("/test-investors", (req, res) => {
  console.log('Direct test route hit');
  res.json([
    { id: 1, name: 'John Doe', email: 'john@test.com', company: 'Test Corp', duration: '2 years', gender: 'Male' },
    { id: 2, name: 'Jane Smith', email: 'jane@test.com', company: 'Test Inc', duration: '3 years', gender: 'Female' }
  ]);
});

app.listen(port, () => {
  console.log(`Backend server listening on port http://localhost:${port}`);
});
