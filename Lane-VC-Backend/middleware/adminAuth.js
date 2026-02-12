import { createClient } from '@supabase/supabase-js';

// Helper to derive role either from JWT metadata or the profiles table
// token: the user's access token from Supabase, so we can
// respect RLS policies when using the anon key.
async function resolveRole(user, token) {
  if (!user) return null;
  
  // Check JWT metadata first for a *custom* app role.
  // Supabase sets user.role = 'authenticated' for all logged-in users,
  // which is NOT our admin flag. We only treat explicit custom roles
  // (e.g. app_metadata.role = 'admin') as authoritative.
  const metaRole = user?.app_metadata?.role || user?.user_metadata?.role;
  if (metaRole && metaRole !== 'authenticated' && metaRole !== 'anon') {
    console.log('✅ Custom role found in JWT metadata:', metaRole);
    return metaRole;
  }
  
  console.log('ℹ️ No custom role in JWT; falling back to profiles table');

  // Fallback: fetch from profiles table
  console.log('⚙️  Fetching role from profiles table...');
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
  if (!supabaseKey || !process.env.SUPABASE_URL) {
    console.warn('⚠️  No Supabase keys available');
    return null;
  }
  
  // Use the current user's JWT when we only have the anon key so that
  // RLS policies like `auth.uid() = id` work correctly.
  const adminClient = createClient(process.env.SUPABASE_URL, supabaseKey, {
    global: token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : undefined,
  });
  
  try {
    const { data, error } = await adminClient
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle(); // Use maybeSingle instead of single to handle no results
    
    if (error) {
      console.warn('⚠️  Profile role fetch error:', error.message);
      return null;
    }
    
    if (!data) {
      console.warn('⚠️  No profile found for user:', user.email);
      return null;
    }
    
    console.log('✅ Role from database:', data.role);
    return data.role || null;
  } catch (err) {
    console.error('❌ Error fetching profile:', err.message);
    return null;
  }
}

export const adminOnly = async (req, res, next) => {
  try {
    if (!req.user) {
      console.error('❌ Admin check: No user in request');
      return res.status(401).json({ error: 'Authentication required' });
    }

    console.log('🔍 Checking admin access for user:', req.user.email);
    console.log('🪪 User id:', req.user.id);
    
    const role = await resolveRole(req.user, req.token);
    console.log('📋 Resolved role:', role);

    if (role !== 'admin') {
      console.error(`❌ Access denied: User ${req.user.email} has role '${role}', expected 'admin'`);
      return res.status(403).json({
        error: 'Admin access required',
        reason: 'role_mismatch',
        resolvedRole: role,
        userId: req.user.id,
        email: req.user.email,
      });
    }

    console.log('✅ Admin access granted for:', req.user.email);
    req.userRole = role;
    next();
  } catch (error) {
    console.error('❌ Admin check failed:', error);
    res.status(500).json({ error: 'Failed to verify admin access' });
  }
};
