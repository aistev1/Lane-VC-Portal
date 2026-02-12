import { Investor } from "../models/Investor.js";
import { Investment } from "../models/Investment.js";
import { createClient } from '@supabase/supabase-js';

// Ensure we always use the service role key for data access (RLS bypass for backend-only ops)
const getAdminClient = () => {
  const url = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error('Supabase service credentials missing (SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY)');
  }

  return createClient(url, serviceKey);
};

// Helper function to normalize duration to years format
const normalizeDuration = (duration) => {
  if (!duration) return duration;
  
  // Check if it's "Until <date>" format
  if (duration.startsWith('Until ')) {
    const dateStr = duration.replace('Until ', '');
    try {
      const endDate = new Date(dateStr);
      const now = new Date();
      
      // Calculate years difference
      const yearsDiff = (endDate - now) / (1000 * 60 * 60 * 24 * 365.25);
      const years = Math.max(0, Math.round(yearsDiff * 10) / 10); // Round to 1 decimal
      
      return `${years} years`;
    } catch (error) {
      return duration; // Return original if date parsing fails
    }
  }
  
  // Check if it's in months format
  const monthsMatch = duration.match(/^(\d+)\s+months?$/i);
  if (monthsMatch) {
    const months = parseInt(monthsMatch[1]);
    const years = Math.round((months / 12) * 10) / 10; // Round to 1 decimal
    return `${years} years`;
  }
  
  // If already in years format or other format, return as is
  return duration;
};

export const getInvestors = async (req, res) => {
  try {
    const adminSupabase = getAdminClient();

    const { data, error } = await adminSupabase
      .from('investors')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json(data);
  } catch (err) {
    console.error('getInvestors error:', err.message, err);
    res.status(500).json({ error: err.message });
  }
};

export const getInvestor = async (req, res) => {
  try {
    const adminSupabase = getAdminClient();
    
    const { data, error } = await adminSupabase
      .from('investors')
      .select('*')
      .eq('id', req.params.id)
      .single();
    
    if (error || !data) {
      return res.status(404).json({ error: "Investor not found" });
    }
    
    res.json(data);
  } catch (err) {
    console.error('getInvestor error:', err.message, err);
    res.status(500).json({ error: err.message });
  }
};

export const createInvestor = async (req, res) => {
  try {
    const supabase = getAdminClient();

    const { password, ...investorData } = req.body;
    
    // Validate password if provided
    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    // Create auth user with service role key (bypasses email confirmation)
    const adminSupabase = getAdminClient();

    const { data: authData, error: authError } = await adminSupabase.auth.admin.createUser({
      email: investorData.email,
      password: password,
      email_confirm: true, // Auto-confirm email
      user_metadata: {
        name: investorData.name
      }
    });

    if (authError) {
      return res.status(400).json({ error: `Failed to create user: ${authError.message}` });
    }

    // Debug: log created auth user id
    console.log('Created auth user ID:', authData?.user?.id);

    // Create or update profile with must_change_password flag
    const { error: profileError } = await supabase
      .from('profiles')
      .upsert([
        {
          id: authData.user.id,
          email: investorData.email,
          name: investorData.name,
          role: 'investor',
          must_change_password: true
        }
      ], { onConflict: 'id' });

    if (profileError) {
      console.error('Profile creation error:', profileError);
      // If profile creation fails, delete the auth user
      await adminSupabase.auth.admin.deleteUser(authData.user.id);
      return res.status(400).json({ error: `Failed to create profile: ${profileError.message}` });
    }

    // Prepare investor data with only valid fields
    const investorRecord = {
      name: investorData.name,
      email: investorData.email,
      company: investorData.company,
      duration: normalizeDuration(investorData.duration),
      gender: investorData.gender,
      amount_invested: investorData.amount_invested || 0,
      profile_id: authData.user.id // Link investor to the created profile
    };

    const { data, error } = await supabase
      .from('investors')
      .insert([investorRecord])
      .select();

    if (error) {
      // If investor creation fails, clean up auth user and profile
      await adminSupabase.auth.admin.deleteUser(authData.user.id);
      await supabase.from('profiles').delete().eq('id', authData.user.id);
      throw error;
    }

    res.status(201).json(data[0]);
  } catch (err) {
    console.error('createInvestor error:', err.message, err);
    res.status(400).json({ error: err.message });
  }
};

export const updateInvestor = async (req, res) => {
  try {
    const supabase = getAdminClient();

    // Normalize duration before updating
    const investorData = {
      ...req.body,
      duration: normalizeDuration(req.body.duration)
    };

    const { data, error } = await supabase
      .from('investors')
      .update(investorData)
      .eq('id', req.params.id)
      .select();

    if (error) throw error;

    if (!data || data.length === 0) {
      return res.status(404).json({ error: "Investor not found" });
    }

    res.json(data[0]);
  } catch (err) {
    console.error('updateInvestor error:', err.message, err);
    res.status(400).json({ error: err.message });
  }
};

export const deleteInvestor = async (req, res) => {
  try {
    const supabase = getAdminClient();

    const { error } = await supabase
      .from('investors')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;

    res.json({ message: "Investor deleted successfully" });
  } catch (err) {
    console.error('deleteInvestor error:', err.message, err);
    res.status(500).json({ error: err.message });
  }
};

export const getInvestorInvestments = async (req, res) => {
  try {
    const investments = await Investment.findByInvestorId(req.params.id);
    res.json({ investorId: req.params.id, investments });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getInvestorCompanies = async (req, res) => {
  try {
    const supabase = getAdminClient();

    // First get investment records for this investor (including amounts)
    const { data: investments, error: investmentError } = await supabase
      .from('investments')
      .select('company_id, amount')
      .eq('investor_id', req.params.id);

    if (investmentError) throw investmentError;

    if (!investments || investments.length === 0) {
      return res.json([]);
    }

    // Get company details for the assigned companies
    const companyIds = investments.map(inv => inv.company_id);
    const { data: companies, error: companyError } = await supabase
      .from('companies')
      .select('id, name')
      .in('id', companyIds);

    if (companyError) throw companyError;

    // Merge company details with investment amounts
    const companiesWithAmounts = (companies || []).map(company => {
      const investment = investments.find(inv => inv.company_id === company.id);
      return {
        ...company,
        amount: investment ? investment.amount : 0
      };
    });

    res.json(companiesWithAmounts || []);
  } catch (err) {
    console.error('getInvestorCompanies error:', err.message, err);
    res.status(500).json({ error: err.message });
  }
};

export const getAvailableCompanies = async (req, res) => {
  try {
    const supabase = getAdminClient();

    // Get all companies since multiple investors can be assigned to same company
    const { data: allCompanies, error: companiesError } = await supabase
      .from('companies')
      .select('id, name');

    if (companiesError) throw companiesError;

    res.json(allCompanies || []);
  } catch (err) {
    console.error('getAvailableCompanies error:', err.message, err);
    res.status(500).json({ error: err.message });
  }
};

export const assignCompaniesToInvestor = async (req, res) => {
  try {
    const { companyIds } = req.body;
    const investorId = req.params.id;
    
    const supabase = getAdminClient();

    // Allow multiple investors per company - no conflict checking needed

    // First, delete existing assignments for this investor
    await supabase
      .from('investments')
      .delete()
      .eq('investor_id', investorId);

    // Then insert new assignments
    if (companyIds && companyIds.length > 0) {
      // Handle both formats:
      // 1. Array of IDs: ["id1", "id2"]
      // 2. Array of objects with amounts: [{company_id: "id1", amount: 1000}, ...]
      const investments = companyIds.map(item => ({
        investor_id: investorId,
        company_id: typeof item === 'string' ? item : item.company_id,
        amount: typeof item === 'string' ? 0 : (item.amount || 0),
        date: new Date().toISOString().split('T')[0]
      }));

      const { data, error } = await supabase
        .from('investments')
        .insert(investments)
        .select();

      if (error) throw error;
      res.json({ message: 'Companies assigned successfully', assignments: data });
    } else {
      res.json({ message: 'All companies unassigned successfully' });
    }
  } catch (err) {
    console.error('assignCompaniesToInvestor error:', err.message, err);
    res.status(500).json({ error: err.message });
  }
};
