import { createClient } from '@supabase/supabase-js';

export const getAllInvestors = async (req, res) => {
  try {
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY
    );
    
    const { data, error } = await supabase
      .from('investors')
      .select('*');
    
    if (error) throw error;
    
    res.json({ investors: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getAllInvestments = async (req, res) => {
  try {
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY
    );
    
    const { data, error } = await supabase
      .from('investments')
      .select('*');
    
    if (error) throw error;
    
    res.json({ investments: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getDashboard = async (req, res) => {
  try {
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY
    );
    
    const [investorsResult, investmentsResult, companiesResult] = await Promise.all([
      supabase.from('investors').select('*', { count: 'exact', head: true }),
      supabase.from('investments').select('*', { count: 'exact', head: true }),
      supabase.from('companies').select('*', { count: 'exact', head: true })
    ]);
    
    res.json({ 
      totalInvestors: investorsResult.count || 0,
      totalInvestments: investmentsResult.count || 0,
      totalCompanies: companiesResult.count || 0
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};