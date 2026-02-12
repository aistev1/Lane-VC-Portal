import { createClient } from '@supabase/supabase-js';

const getAdminClient = () => {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('Supabase service credentials missing (SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY)');
  }
  return createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
};

export const getCompanies = async (req, res) => {
  try {
    const supabase = getAdminClient();
    const userId = req.user?.id;
    const userEmail = req.user?.email;
    const normalizedEmail = typeof userEmail === 'string' ? userEmail.trim() : '';
    const debugEnabled = process.env.NODE_ENV !== 'production' && (req.query?.debug === '1' || req.query?.debug === 'true');
    const debug = debugEnabled ? { userId, userEmail: normalizedEmail } : null;

    if (!userId) {
      console.error('getCompanies: No user ID in request');
      return res.status(401).json({ error: 'Unauthorized' });
    }

    console.log('getCompanies: Fetching for user', userId, normalizedEmail);

    // Check profile role first to determine user type
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .maybeSingle();

    if (profileError) {
      console.error('getCompanies: Error fetching profile:', profileError);
    }

    const userRole = profile?.role || 'user';
    console.log('getCompanies: User role:', userRole);
    if (debug) debug.userRole = userRole;

    // If user is admin, return all companies
    if (userRole === 'admin') {
      console.log('getCompanies: User is admin, returning all companies');
      const { data, error } = await supabase
        .from('companies')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('getCompanies: Error fetching all companies:', error);
        throw error;
      }

      console.log('getCompanies: Returning', data?.length || 0, 'companies for admin');
      return res.json(data || []);
    }

    // For investors: return all companies (they can see all companies but only their own investment data)
    console.log('getCompanies: User is investor, returning all companies');
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('getCompanies: Error fetching companies:', error);
      throw error;
    }

    console.log('getCompanies: Returning', data?.length || 0, 'companies for investor');
    if (debug) return res.json({ data: data || [], debug });
    return res.json(data || []);
  } catch (err) {
    console.error('getCompanies error:', err.message, err);
    res.status(500).json({ error: err.message });
  }
};

export const getCompany = async (req, res) => {
  try {
    const supabase = getAdminClient();
    
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .eq('id', req.params.id)
      .single();
    
    if (error || !data) {
      return res.status(404).json({ error: "Company not found" });
    }
    res.json(data);
  } catch (err) {
    console.error('getCompany error:', err.message, err);
    res.status(500).json({ error: err.message });
  }
};

export const getCompanyInvestors = async (req, res) => {
  try {
    const supabase = getAdminClient();
    const companyId = req.params.id;

    // Fetch company
    const { data: company, error: companyError } = await supabase
      .from('companies')
      .select('id, name, valuation')
      .eq('id', companyId)
      .maybeSingle();

    if (companyError || !company) {
      return res.status(404).json({ error: 'Company not found' });
    }

    // Fetch investments for this company - only columns that exist on all schemas
    const { data: investments, error: invError } = await supabase
      .from('investments')
      .select('id, amount, investor_id, company_id')
      .eq('company_id', companyId);

    if (invError) {
      console.error('getCompanyInvestors investments query:', invError);
      throw invError;
    }

    if (!investments || investments.length === 0) {
      return res.json({ company, investors: [] });
    }

    // Fetch investor details in a separate query
    const investorIds = [...new Set((investments || []).map((inv) => inv.investor_id).filter(Boolean))];
    const { data: investorsList, error: investorsError } = await supabase
      .from('investors')
      .select('id, name, email')
      .in('id', investorIds);

    if (investorsError) {
      console.error('getCompanyInvestors investors query:', investorsError);
      throw investorsError;
    }

    const investorMap = new Map((investorsList || []).map((i) => [i.id, i]));

    // Build result mapping investors -> total invested and details
    const byInvestor = {};
    (investments || []).forEach((inv) => {
      const invId = inv.investor_id;
      const investorInfo = investorMap.get(invId) || { id: invId, name: null, email: null };
      if (!byInvestor[invId]) {
        byInvestor[invId] = {
          investor: investorInfo,
          totalInvested: 0,
          investments: [],
        };
      }
      byInvestor[invId].totalInvested += Number(inv.amount || 0);
      byInvestor[invId].investments.push({
        id: inv.id,
        amount: inv.amount,
        valuationAtInvestment: inv.company_valuation_at_investment ?? company.valuation ?? 0,
      });
    });

    const result = Object.values(byInvestor).map((b) => ({
      ...b,
      currentCompanyValuation: company.valuation || 0,
    }));

    res.json({ company, investors: result });
  } catch (err) {
    console.error('getCompanyInvestors error:', err);
    res.status(500).json({ error: err.message });
  }
};

// CREATE - Create new company
export const createCompany = async (req, res) => {
  try {
    const supabase = getAdminClient();
    
    const { data, error } = await supabase
      .from('companies')
      .insert([req.body])
      .select();
    
    if (error) throw error;
    res.status(201).json(data[0]);
  } catch (err) {
    console.error('createCompany error:', err.message, err);
    res.status(400).json({ error: err.message });
  }
};

// UPDATE - Update company
export const updateCompany = async (req, res) => {
  try {
    const supabase = getAdminClient();

    const { data, error } = await supabase
      .from('companies')
      .update(req.body)
      .eq('id', req.params.id)
      .select();

    if (error) throw error;

    if (!data || data.length === 0) {
      return res.status(404).json({ error: "Company not found" });
    }

    res.json(data[0]);
  } catch (err) {
    console.error('updateCompany error:', err.message, err);
    res.status(400).json({ error: err.message });
  }
};

// DELETE - Delete company
export const deleteCompany = async (req, res) => {
  try {
    const supabase = getAdminClient();

    const { error } = await supabase
      .from('companies')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;

    res.json({ message: "Company deleted successfully" });
  } catch (err) {
    console.error('deleteCompany error:', err.message, err);
    res.status(500).json({ error: err.message });
  }
};