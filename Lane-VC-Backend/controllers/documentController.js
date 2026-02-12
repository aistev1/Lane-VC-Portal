import { Document } from "../models/Document.js";
import { supabase } from "../config/database.js";
import { createClient } from '@supabase/supabase-js';
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const getPrivilegedClient = (token) => {
  const url = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const anonKey = process.env.SUPABASE_ANON_KEY;

  if (!url || (!serviceKey && !anonKey)) {
    throw new Error('Supabase credentials are not configured');
  }

  if (serviceKey) {
    return createClient(url, serviceKey);
  }

  if (!token) {
    throw new Error('Missing auth token for document operation');
  }

  return createClient(url, anonKey, {
    global: {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  });
};

const getUserRole = async (adminSupabase, userId) => {
  if (!userId) return 'user';
  const { data: profile, error } = await adminSupabase
    .from('profiles')
    .select('role')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    console.error('getUserRole: profile fetch failed:', error);
  }

  return profile?.role || 'user';
};

const canAccessDocument = (role, userId, doc) => {
  if (!doc) return false;
  if (role === 'admin') return true;
  if (!userId) return false;
  // Investors/users access:
  // - explicitly assigned single-user documents (documents.user_id)
  // - documents assigned to all (documents.assigned_to_all)
  // - many-to-many assignments via document_assignments (checked separately)
  if (doc.deleted === true) return false;
  if (doc.assigned_to_all === true) return true;
  return doc.user_id === userId;
};

const isDocumentAssignedToUser = async (adminSupabase, documentId, userId) => {
  if (!documentId || !userId) return false;
  try {
    const { data, error } = await adminSupabase
      .from('document_assignments')
      .select('id')
      .eq('document_id', documentId)
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      // If the table hasn't been created yet, don't block the whole app.
      if ((error.message || '').toLowerCase().includes('document_assignments')) {
        return false;
      }
      console.error('isDocumentAssignedToUser error:', error);
      return false;
    }

    return !!data;
  } catch (e) {
    return false;
  }
};

const normalizeUuidList = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value.map(String).filter(Boolean);
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean);
  }
  return [];
};

const setDocumentAssignments = async (adminSupabase, documentId, { assignToAll, investorIds }) => {
  const cleanInvestorIds = normalizeUuidList(investorIds);
  const shouldAssignToAll = assignToAll === true || assignToAll === 'true';

  // Update document flag first
  const { error: flagError } = await adminSupabase
    .from('documents')
    .update({ assigned_to_all: shouldAssignToAll })
    .eq('id', documentId);
  if (flagError) {
    // If column doesn't exist yet, keep going for backward compatibility.
    if (!String(flagError.message || '').includes('assigned_to_all')) {
      throw flagError;
    }
  }

  // Clear and re-insert assignments when table exists.
  const { error: deleteError } = await adminSupabase
    .from('document_assignments')
    .delete()
    .eq('document_id', documentId);

  if (deleteError) {
    // Table may not exist yet; ignore for backward compatibility.
    if (!String(deleteError.message || '').toLowerCase().includes('document_assignments')) {
      throw deleteError;
    }
    return;
  }

  if (shouldAssignToAll || cleanInvestorIds.length === 0) {
    return;
  }

  const rows = cleanInvestorIds.map((userId) => ({ document_id: documentId, user_id: userId }));
  const { error: insertError } = await adminSupabase
    .from('document_assignments')
    .insert(rows);
  if (insertError) {
    throw insertError;
  }
};

const detectFileType = (filename, mimetype) => {
  const ext = path.extname(filename).toLowerCase();
  
  // Map extensions to document types
  if (['.pdf'].includes(ext)) return 'PDF';
  if (['.doc', '.docx'].includes(ext)) return 'DOC';
  if (['.xls', '.xlsx', '.csv'].includes(ext)) return 'XLS';
  if (['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.svg', '.webp'].includes(ext)) return 'IMG';
  
  // Fallback to mimetype if extension doesn't match
  if (mimetype) {
    if (mimetype.includes('pdf')) return 'PDF';
    if (mimetype.includes('word') || mimetype.includes('document')) return 'DOC';
    if (mimetype.includes('spreadsheet') || mimetype.includes('excel')) return 'XLS';
    if (mimetype.includes('image')) return 'IMG';
  }
  
  return 'OTHER';
};

export const uploadDocument = async (req, res) => {
  try {
    console.log('=== Upload Request Received ===');
    console.log('Body:', req.body);
    console.log('File:', req.file);
    
    const { description, category, size, date, time, tab, assignToAll, investorIds } = req.body;
    let fileUrl = "";
    
    if (!req.file) {
      console.error('❌ No file received in request');
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    fileUrl = `/uploads/${req.file.filename}`;
    console.log('✅ File saved to:', fileUrl);
    console.log('   File path:', req.file.path);
    console.log('   File size:', req.file.size);
    
    // Auto-detect file type from extension/mimetype
    const type = detectFileType(req.file.originalname, req.file.mimetype);
    console.log('📄 Auto-detected type:', type);
    
    // Use service role key to bypass RLS; fallback to user token
    const adminSupabase = getPrivilegedClient(req.token);
    
    // Insert with matching database columns
    const { data, error } = await adminSupabase
      .from('documents')
      .insert([{
        user_id: null, // Allow null for admin uploads
        description,
        category,
        type,
        size: parseInt(size) || req.file.size,
        time_uploaded: new Date().toTimeString().split(' ')[0],
        date_uploaded: new Date().toISOString().split('T')[0],
        file_url: fileUrl,
        tab
      }])
      .select();

    if (error) {
      console.error('❌ Database error:', error);
      throw error;
    }
    
    const newDoc = data && data.length > 0 ? data[0] : data;
    console.log('✅ Document created:', newDoc.id);

    // Optional assignment on upload
    try {
      await setDocumentAssignments(adminSupabase, newDoc.id, {
        assignToAll,
        investorIds,
      });
    } catch (assignErr) {
      console.warn('⚠️ Assignment on upload failed:', assignErr?.message || assignErr);
    }

    res.status(201).json(newDoc);
  } catch (err) {
    console.error('❌ Upload error:', err);
    res.status(500).json({ error: err.message });
  }
};

export const getDocuments = async (req, res) => {
  try {
    const includeDeleted = req.query.includeDeleted === 'true';

    const adminSupabase = getPrivilegedClient(req.token);
    const userId = req.user?.id;
    const role = await getUserRole(adminSupabase, userId);

    // Treat legacy NULL as not deleted
    const notDeletedFilter = 'deleted.is.null,deleted.eq.false';

    // Non-admins: ignore includeDeleted and scope to accessible documents.
    if (role !== 'admin') {
      const results = [];

      // 1) Single-user assignments via documents.user_id
      const { data: directDocs, error: directError } = await adminSupabase
        .from('documents')
        .select('*')
        .eq('user_id', userId)
        .or(notDeletedFilter)
        .order('id', { ascending: false });
      if (directError) throw directError;
      results.push(...(directDocs || []));

      // 2) Docs visible to all investors
      const { data: allDocs, error: allError } = await adminSupabase
        .from('documents')
        .select('*')
        .eq('assigned_to_all', true)
        .or(notDeletedFilter)
        .order('id', { ascending: false });
      if (allError) {
        // Column may not exist yet; ignore for backward compatibility.
        if (!String(allError.message || '').includes('assigned_to_all')) {
          throw allError;
        }
      } else {
        results.push(...(allDocs || []));
      }

      // 3) Many-to-many assignments via document_assignments
      try {
        const { data: assigns, error: assignError } = await adminSupabase
          .from('document_assignments')
          .select('document_id')
          .eq('user_id', userId);
        if (assignError) {
          if (!String(assignError.message || '').toLowerCase().includes('document_assignments')) {
            throw assignError;
          }
        } else {
          const docIds = (assigns || []).map((a) => a.document_id).filter(Boolean);
          if (docIds.length > 0) {
            const { data: assignedDocs, error: assignedDocsError } = await adminSupabase
              .from('documents')
              .select('*')
              .in('id', docIds)
              .or(notDeletedFilter)
              .order('id', { ascending: false });
            if (assignedDocsError) throw assignedDocsError;
            results.push(...(assignedDocs || []));
          }
        }
      } catch (e) {
        // ignore assignment lookup failure for backward compatibility
      }

      // De-duplicate by id and keep newest first
      const byId = new Map();
      for (const d of results) {
        if (d?.id != null) byId.set(d.id, d);
      }
      const merged = Array.from(byId.values()).sort((a, b) => (b.id || 0) - (a.id || 0));
      return res.status(200).json(merged);
    }

    let query = adminSupabase
      .from('documents')
      .select('*')
      .order('id', { ascending: false });

    // By default, hide soft-deleted documents. Admin UIs can set
    // ?includeDeleted=true to see everything, including deleted rows.
    if (!includeDeleted) {
      query = query.or(notDeletedFilter);
    }

    const { data, error } = await query;
        
    if (error) {
      throw error;
    }
    
    res.status(200).json(data || []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getDocument = async (req, res) => {
  try {
    const adminSupabase = getPrivilegedClient(req.token);
    const userId = req.user?.id;
    const role = await getUserRole(adminSupabase, userId);

    const { data: doc, error } = await adminSupabase
      .from('documents')
      .select('*')
      .eq('id', req.params.id)
      .maybeSingle();

    if (error) throw error;
    if (!doc) return res.status(404).json({ error: 'Document not found' });

    if (!canAccessDocument(role, userId, doc)) {
      const assigned = await isDocumentAssignedToUser(adminSupabase, doc.id, userId);
      if (!assigned) {
        return res.status(403).json({ error: 'Forbidden' });
      }
    }

    // Preserve previous response shape
    res.json({ document: doc });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Stream a document file to the client
export const downloadDocument = async (req, res) => {
  try {
    const adminSupabase = getPrivilegedClient(req.token);
    const userId = req.user?.id;
    const role = await getUserRole(adminSupabase, userId);

    const { data: doc, error } = await adminSupabase
      .from('documents')
      .select('*')
      .eq('id', req.params.id)
      .maybeSingle();

    if (error) throw error;
    if (!doc || !doc.file_url) return res.status(404).json({ error: 'Document not found' });

    if (!canAccessDocument(role, userId, doc)) {
      const assigned = await isDocumentAssignedToUser(adminSupabase, doc.id, userId);
      if (!assigned) {
        return res.status(403).json({ error: 'Forbidden' });
      }
    }

    // Support both absolute URLs and local /uploads paths
    if (doc.file_url.startsWith('http')) {
      return res.redirect(doc.file_url);
    }

    // Normalize leading slash and support both /uploads and /documents
    let relativePath = doc.file_url;
    if (relativePath.startsWith('/')) {
      relativePath = relativePath.slice(1);
    }

    // Default to the stored relative path under backend root
    const filePath = path.join(__dirname, '..', relativePath);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: "File missing on server" });
    }

    // Suggest a sane filename for the browser download prompt.
    const ext = path.extname(filePath);
    const rawName = (doc.description || path.basename(filePath, ext) || `document-${doc.id}`).toString();
    const safeBase = rawName
      .trim()
      .replace(/[\\/]+/g, '-')
      .replace(/\s+/g, ' ')
      .slice(0, 120) || `document-${doc.id}`;
    const safeFilename = `${safeBase}${ext}`;

    res.setHeader('Content-Disposition', `attachment; filename="${safeFilename.replace(/"/g, '')}"`);
    res.setHeader('X-Content-Type-Options', 'nosniff');

    return res.sendFile(filePath);
  } catch (err) {
    console.error('Download error:', err);
    res.status(500).json({ error: err.message || 'Failed to download document' });
  }
};

export const updateDocument = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);
    if (!document) {
      return res.status(404).json({ error: "Document not found" });
    }
    Object.assign(document, req.body);
    await document.update();
    res.json({ document });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const getDocumentAssignments = async (req, res) => {
  try {
    const adminSupabase = getPrivilegedClient(req.token);
    const documentId = req.params.id;

    // Backward compatible: if the `assigned_to_all` column hasn't been added yet,
    // fall back to loading just the document id.
    let doc = null;
    let assignToAll = false;
    {
      const { data, error } = await adminSupabase
        .from('documents')
        .select('id, assigned_to_all')
        .eq('id', documentId)
        .maybeSingle();

      if (error) {
        const msg = String(error.message || '').toLowerCase();
        if (msg.includes('assigned_to_all') || msg.includes('column')) {
          const { data: fallback, error: fallbackError } = await adminSupabase
            .from('documents')
            .select('id')
            .eq('id', documentId)
            .maybeSingle();
          if (fallbackError) throw fallbackError;
          doc = fallback;
          assignToAll = false;
        } else {
          throw error;
        }
      } else {
        doc = data;
        assignToAll = data?.assigned_to_all === true;
      }
    }

    if (!doc) return res.status(404).json({ error: 'Document not found' });

    let investorIds = [];
    try {
      const { data, error } = await adminSupabase
        .from('document_assignments')
        .select('user_id')
        .eq('document_id', documentId);
      if (error) {
        if (!String(error.message || '').toLowerCase().includes('document_assignments')) {
          throw error;
        }
      } else {
        investorIds = (data || []).map((r) => r.user_id);
      }
    } catch {
      investorIds = [];
    }

    return res.json({ documentId: doc.id, assignToAll, investorIds });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to load assignments' });
  }
};

export const setAssignmentsForDocument = async (req, res) => {
  try {
    const adminSupabase = getPrivilegedClient(req.token);
    const documentId = req.params.id;

    const { assignToAll, investorIds } = req.body || {};

    const { data: existing, error: fetchError } = await adminSupabase
      .from('documents')
      .select('id')
      .eq('id', documentId)
      .maybeSingle();
    if (fetchError) throw fetchError;
    if (!existing) return res.status(404).json({ error: 'Document not found' });

    await setDocumentAssignments(adminSupabase, documentId, { assignToAll, investorIds });
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to update assignments' });
  }
};

export const deleteDocument = async (req, res) => {
  try {
    const adminSupabase = getPrivilegedClient(req.token);
    
    // Get document info first
    const { data: docs, error: fetchError } = await adminSupabase
      .from('documents')
      .select('file_url')
      .eq('id', req.params.id);
    
    if (fetchError || !docs || docs.length === 0) {
      return res.status(404).json({ error: "Document not found" });
    }
    
    const doc = docs[0];
    

    
    console.log('Document found:', doc);
    
    // Delete file if exists
    if (doc.file_url) {
      const filePath = path.join(
        __dirname,
        "../uploads",
        path.basename(doc.file_url)
      );
      if (fs.existsSync(filePath)) {
        try {
          fs.unlinkSync(filePath);
        } catch (fileError) {
          console.error('File deletion error:', fileError);
          // Continue with database deletion even if file deletion fails
        }
      } else {
      }
    }
    
    // Soft delete in database instead of hard delete
    // Marks the document as deleted but keeps the row for audit/history
    const { error: deleteError } = await adminSupabase
      .from('documents')
      .update({ deleted: true, deleted_at: new Date().toISOString() })
      .eq('id', req.params.id);
    
    if (deleteError) {
      throw deleteError;
    }
    
    res.json({ message: "Document deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to delete document' });
  }
};

// Restore a soft-deleted document (admin only)
export const restoreDocument = async (req, res) => {
  try {
    const adminSupabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY
    );

    const { error } = await adminSupabase
      .from('documents')
      .update({ deleted: false, deleted_at: null })
      .eq('id', req.params.id);

    if (error) {
      throw error;
    }

    res.json({ message: 'Document restored successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to restore document' });
  }
};

export const getDocumentOptions = async (req, res) => {
  try {
    // Return default options if database is empty
    res.json({
      categories: ['Financial', 'Legal', 'Operational', 'Investment', 'Compliance', 'Research', 'Analytics', 'Presentation', 'Communication'],
      types: ['PDF', 'DOC', 'XLS', 'IMG', 'OTHER'],
      tabs: ['admin', 'investor', 'company', 'public']
    });
  } catch (err) {
    console.error('Get options error:', err);
    res.json({
      categories: [],
      types: [],
      tabs: []
    });
  }
};
