import { createClient } from '@supabase/supabase-js';

const getAdminClient = () => {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('Supabase service credentials missing');
  }
  return createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
};

export const getNews = async (req, res) => {
  try {
    const supabase = getAdminClient();
    const userId = req.user?.id;

    console.log('getNews called with userId:', userId);

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Check if user is admin (also capture email for investor lookup fallback)
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, email')
      .eq('id', userId)
      .single();

    console.log('User profile:', profile);

    let query = supabase
      .from('news')
      .select(`
        *,
        companies:company_id(name, logo_url)
      `)
      .order('created_at', { ascending: false });

    // If not admin, show all news (temporary - until filtering is fixed)
    if (profile?.role !== 'admin') {
      console.log('Non-admin user - showing all news temporarily');
    }

    const { data, error } = await query;

    console.log('News query result:', { data: data?.length, error });
    if (data?.length > 0) {
      console.log('Sample news item assigned_users:', data[0].assigned_users);
    }

    if (error) throw error;
    res.json(data || []);
  } catch (err) {
    console.error('getNews error:', err);
    res.status(500).json({ error: err.message });
  }
};

export const createNews = async (req, res) => {
  try {
    const supabase = getAdminClient();
    const { title, content, company_id, link, assigned_users } = req.body;

    const { data, error } = await supabase
      .from('news')
      .insert([{
        title,
        content,
        company_id: company_id || null,
        link,
        assigned_users: assigned_users || []
      }])
      .select(`
        *,
        companies:company_id(name, logo_url)
      `)
      .single();

    if (error) throw error;
    res.status(201).json(data);
  } catch (err) {
    console.error('createNews error:', err);
    res.status(400).json({ error: err.message });
  }
};

export const updateNews = async (req, res) => {
  try {
    const supabase = getAdminClient();
    const { title, content, company_id, link, assigned_users } = req.body;

    const { data, error } = await supabase
      .from('news')
      .update({
        title,
        content,
        company_id: company_id || null,
        link,
        assigned_users: assigned_users || []
      })
      .eq('id', req.params.id)
      .select(`
        *,
        companies:company_id(name, logo_url)
      `)
      .single();

    if (error) throw error;
    if (!data) {
      return res.status(404).json({ error: 'News not found' });
    }

    res.json(data);
  } catch (err) {
    console.error('updateNews error:', err);
    res.status(400).json({ error: err.message });
  }
};

export const deleteNews = async (req, res) => {
  try {
    const supabase = getAdminClient();

    const { error } = await supabase
      .from('news')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;
    res.json({ message: 'News deleted successfully' });
  } catch (err) {
    console.error('deleteNews error:', err);
    res.status(500).json({ error: err.message });
  }
};
