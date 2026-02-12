import { createClient } from '@supabase/supabase-js';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads', 'profiles');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for profile picture uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'profile-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
};

export const upload = multer({ 
  storage, 
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// READ - Get all profiles
export const getProfiles = async (req, res) => {
  try {
    const url = process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const anonKey = process.env.SUPABASE_ANON_KEY;

    if (!url || (!serviceKey && !anonKey)) {
      return res.status(500).json({ error: 'Supabase credentials are not configured' });
    }

    const adminSupabase = createClient(url, serviceKey || anonKey, {
      global: !serviceKey && req.token
        ? { headers: { Authorization: `Bearer ${req.token}` } }
        : undefined,
    });
    
    const { data: profiles, error } = await adminSupabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json({ profiles });
  } catch (err) {
    console.error('Get profiles error:', err);
    res.status(500).json({ 
      error: 'Failed to retrieve profiles',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

// READ - Get current authenticated profile
export const getCurrentProfile = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    // Use SERVICE ROLE KEY to bypass RLS for profile reads
    const adminSupabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    const { data: profile, error } = await adminSupabase
      .from('profiles')
      .select('*')
      .eq('id', req.user.id)
      .single();

    if (error) throw error;

    res.json(profile || {});
  } catch (err) {
    console.error('Get current profile error:', err);
    res.status(500).json({ error: 'Failed to retrieve profile' });
  }
};

// READ - Get single profile
export const getProfile = async (req, res) => {
  try {
    const adminSupabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );
    
    const { data: profile, error } = await adminSupabase
      .from('profiles')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ error: 'Profile not found' });
      }
      throw error;
    }
    res.json({ profile });
  } catch (err) {
    console.error('Get profile error:', err);
    res.status(500).json({ 
      error: 'Failed to retrieve profile',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

// CREATE - Create new profile
export const createProfile = async (req, res) => {
  try {
    const adminSupabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );
    
    const { data, error } = await adminSupabase
      .from('profiles')
      .insert([req.body])
      .select()
      .single();

    if (error) throw error;
    res.status(201).json({ profile: data });
  } catch (err) {
    console.error('Create profile error:', err);
    res.status(400).json({ error: err.message });
  }
};

// UPDATE - Update current user's profile (CRITICAL FIX HERE)
export const updateCurrentProfile = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    // MUST use SERVICE_ROLE_KEY for auth operations
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      console.error('MISSING SUPABASE_SERVICE_ROLE_KEY - Cannot update auth email');
      return res.status(500).json({ 
        error: 'Server configuration error: Missing admin credentials' 
      });
    }

    const adminSupabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    // 🔑 CRITICAL: Handle email change FIRST before profile update
    if (req.body.email && req.body.email.trim() !== req.user.email) {
      // 1. Update Auth system email FIRST (most critical operation)
      const { error: authError } = await adminSupabase.auth.admin.updateUserById(
        req.user.id,
        { 
          email: req.body.email.trim(),
          // Optional: auto-confirm email change without verification
          email_change_token_new: Math.random().toString(36).substring(2, 15),
          email_change_token_current: Math.random().toString(36).substring(2, 15)
        }
      );

      if (authError) {
        console.error('Auth email update failed:', authError);
        // Return specific errors users can understand
        if (authError.message.includes('already registered')) {
          return res.status(409).json({ 
            error: 'This email is already in use. Please choose another.' 
          });
        }
        return res.status(400).json({ 
          error: 'Failed to update email. Please try again later.',
          details: process.env.NODE_ENV === 'development' ? authError.message : undefined
        });
      }
      console.log(`✅ Auth email updated for user ${req.user.id}`);
    }

    // 2. Prepare profile update data
    const updateData = { ...req.body };
    if (updateData.email) updateData.email = updateData.email.trim();
    
    // Handle avatar upload
    if (req.file) {
      updateData.avatar_url = `/uploads/profiles/${req.file.filename}`;
    }

    // 3. Update profiles table
    const { data: profileData, error: profileError } = await adminSupabase
      .from('profiles')
      .update(updateData)
      .eq('id', req.user.id)
      .select()
      .single();

    if (profileError) {
      console.error('Profile update failed:', profileError);
      // If profile update fails AFTER auth email was updated, we have inconsistency
      // Log critical error but don't expose to user
      return res.status(400).json({ 
        error: 'Profile update failed. Contact support if issue persists.',
        details: process.env.NODE_ENV === 'development' ? profileError.message : undefined
      });
    }

    console.log(`✅ Profile updated successfully for user ${req.user.id}`);
    res.json({ profile: profileData });
    
  } catch (err) {
    console.error('Update profile critical error:', err);
    res.status(500).json({ 
      error: 'Unexpected server error during update',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

// UPDATE - Update profile (admin only)
export const updateProfile = async (req, res) => {
  try {
    const adminSupabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );
    
    // Handle email change for admin updates too
    if (req.body.email) {
      const { error: authError } = await adminSupabase.auth.admin.updateUserById(
        req.params.id,
        { email: req.body.email.trim() }
      );
      
      if (authError && !authError.message.includes('is the same')) {
        console.error('Admin profile email update failed:', authError);
        if (authError.message.includes('already registered')) {
          return res.status(409).json({ error: 'Email already in use' });
        }
        // Continue anyway - profile might still need other updates
      }
    }
    
    const { data, error } = await adminSupabase
      .from('profiles')
      .update(req.body)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw error;
    res.json({ profile: data });
  } catch (err) {
    console.error('Admin update profile error:', err);
    res.status(400).json({ error: err.message });
  }
};

// DELETE - Delete profile
export const deleteProfile = async (req, res) => {
  try {
    const adminSupabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );
    
    // First delete auth user (requires service role)
    const { error: authError } = await adminSupabase.auth.admin.deleteUser(req.params.id);
    if (authError) {
      console.error('Auth user delete failed:', authError);
      // Continue to delete profile anyway
    }
    
    // Then delete profile record
    const { error: profileError } = await adminSupabase
      .from('profiles')
      .delete()
      .eq('id', req.params.id);

    if (profileError) throw profileError;
    
    res.json({ message: 'Profile and user account deleted successfully' });
  } catch (err) {
    console.error('Delete profile error:', err);
    res.status(500).json({ error: err.message });
  }
};

// ===============================
// CHANGE PASSWORD (AUTH USER)
// ===============================
export const changePassword = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current password and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    // MUST use SERVICE_ROLE_KEY for admin password operations
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    // Verify current password by attempting sign in
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: req.user.email,
      password: currentPassword
    });

    if (signInError) {
      return res.status(401).json({ 
        error: 'Current password is incorrect. Please try again.' 
      });
    }

    // Update password using admin API
    const { error: updateError } = await supabase.auth.admin.updateUserById(
      req.user.id,
      { password: newPassword }
    );

    if (updateError) {
      console.error('Password update failed:', updateError);
      if (updateError.message.includes('weak')) {
        return res.status(400).json({ 
          error: 'New password is too weak. Use at least 6 characters with letters and numbers.' 
        });
      }
      return res.status(500).json({ error: 'Failed to update password' });
    }

    // Optional: revoke active sessions except current
    await supabase.auth.admin.signOut(req.user.id, 'others');
    
    return res.json({ message: 'Password updated successfully. You may need to log in again on other devices.' });

  } catch (err) {
    console.error('Change password critical error:', err);
    return res.status(500).json({ 
      error: 'Failed to change password. Please try again later.',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};