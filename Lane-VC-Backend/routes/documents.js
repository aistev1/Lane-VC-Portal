import express from "express";
import multer from "multer";
import { 
  uploadDocument, 
  getDocuments, 
  getDocument, 
  updateDocument, 
  deleteDocument,
  getDocumentOptions,
  restoreDocument,
  downloadDocument,
  getDocumentAssignments,
  setAssignmentsForDocument,
} from "../controllers/documentController.js";
import { authenticateToken } from '../middleware/auth.js';
import { adminOnly } from '../middleware/adminAuth.js';
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, "../uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const upload = multer({ storage });

// CRUD Routes
router.get("/options", authenticateToken, getDocumentOptions);
router.get("/", authenticateToken, getDocuments);
router.get("/:id/download", authenticateToken, downloadDocument);
router.get("/:id/assignments", authenticateToken, adminOnly, getDocumentAssignments);
router.post("/:id/assignments", authenticateToken, adminOnly, setAssignmentsForDocument);
router.get("/:id", authenticateToken, getDocument);
router.post("/upload", authenticateToken, adminOnly, upload.single("file"), uploadDocument);
router.put("/:id", authenticateToken, adminOnly, updateDocument);
router.delete("/:id", authenticateToken, adminOnly, deleteDocument);
router.post("/:id/restore", authenticateToken, adminOnly, restoreDocument);

export default router;
