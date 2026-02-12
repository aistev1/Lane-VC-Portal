import express from 'express';
import { supabase } from '../config/database.js';
import { createClient } from '@supabase/supabase-js';

const router = express.Router();

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    
    if (error) {
      return res.status(401).json({ error: error.message });
    }

    // Fetch profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role, name, email, must_change_password')
      .eq('id', data.user.id)
      .single();

    if (profileError) {
      console.error('Profile fetch error:', profileError);
    }
    
    res.json({ 
      user: data.user, 
      profile: profile || { role: 'user', name: 'User', email, must_change_password: false },
      session: data.session,
      mustChangePassword: profile?.must_change_password || false
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Logout
router.post('/logout', async (req, res) => {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) {
      return res.status(400).json({ error: error.message });
    }
    res.json({ message: 'Logged out successfully' });
  } catch (err) {
    console.error('Logout error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Change password (first-time login)
router.post('/change-password', async (req, res) => {
  try {
    const { newPassword } = req.body;
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return res.status(401).json({ error: 'No authorization header' });
    }

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const token = authHeader.split(' ')[1];
    
    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    if (userError) {
      return res.status(401).json({ error: userError.message });
    }

    // Update password using service role
    const adminSupabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    const { error: updateError } = await adminSupabase.auth.admin.updateUserById(
      user.id,
      { password: newPassword }
    );

    if (updateError) {
      return res.status(400).json({ error: updateError.message });
    }

    // Update profile to clear must_change_password flag
    const { error: profileError } = await adminSupabase
      .from('profiles')
      .update({ must_change_password: false })
      .eq('id', user.id);

    if (profileError) {
      console.error('Profile update error:', profileError);
    }

    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get current user
router.get('/user', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: 'No authorization header' });
    }

    const token = authHeader.split(' ')[1];
    
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error) {
      console.error('auth/user error:', error.message, { tokenPrefix: token?.slice(0, 6) });
      return res.status(401).json({ error: error.message });
    }

    // Also return profile data so the frontend can enforce role-based routes reliably.
    // Prefer service role to bypass RLS; otherwise use anon key + user JWT.
    let profile = null;
    try {
      const url = process.env.SUPABASE_URL;
      const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
      const anonKey = process.env.SUPABASE_ANON_KEY;
      if (url && (serviceKey || anonKey) && user?.id) {
        const sb = createClient(url, serviceKey || anonKey, {
          global: !serviceKey
            ? { headers: { Authorization: `Bearer ${token}` } }
            : undefined,
        });
        const { data: p } = await sb
          .from('profiles')
          .select('id,email,role,name,must_change_password')
          .eq('id', user.id)
          .maybeSingle();
        profile = p || null;
      }
    } catch (e) {
      console.warn('auth/user profile lookup failed:', e?.message || e);
    }

    res.json({ user, profile });
  } catch (err) {
    console.error('Get user error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
