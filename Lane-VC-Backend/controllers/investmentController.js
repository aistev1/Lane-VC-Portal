import { Investment } from "../models/Investment.js";
import { createClient } from '@supabase/supabase-js';

const getAdminClient = () => {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('Supabase service credentials missing');
  }
  return createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
};

export const getInvestments = async (req, res) => {
  try {
    const supabase = getAdminClient();
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Check if user is admin
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .maybeSingle();

    const userRole = profile?.role || 'user';

    // If admin, return all investments
    if (userRole === 'admin') {
      const investments = await Investment.find();
      return res.json({ investments });
    }

    // For investors, find their investor record and return only their investments
    const { data: investor } = await supabase
      .from('investors')
      .select('id')
      .or(`profile_id.eq.${userId},email.ilike.${req.user?.email}`)
      .maybeSingle();

    if (!investor) {
      return res.json({ investments: [] });
    }

    // Get investments for this investor only
    const { data: investments, error } = await supabase
      .from('investments')
      .select('*')
      .eq('investor_id', investor.id);

    if (error) throw error;
    res.json({ investments: investments || [] });
  } catch (err) {
    console.error('Get investments error:', err);
    res.status(500).json({ 
      error: "Failed to retrieve investments",
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

export const getInvestment = async (req, res) => {
  try {
    const investment = await Investment.findById(req.params.id);
    if (!investment) {
      return res.status(404).json({ error: "Investment not found" });
    }
    res.json({ investment });
  } catch (err) {
    console.error('Get investment error:', err);
    res.status(500).json({ 
      error: "Failed to retrieve investment",
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

export const createInvestment = async (req, res) => {
  try {
    const supabase = getAdminClient();

    const allowedFields = [
      'company_id',
      'investor_id',
      'amount',
      'investment_date',
      'status',
      'notes',
    ];

    const investmentData = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        // Map investment_date -> date for model compatibility
        if (field === 'investment_date') investmentData.date = req.body[field];
        else investmentData[field] = req.body[field];
      }
    });

    // Capture company valuation at time of investment
    if (investmentData.company_id) {
      const { data: company } = await supabase
        .from('companies')
        .select('valuation')
        .eq('id', investmentData.company_id)
        .maybeSingle();
      investmentData.company_valuation_at_investment = company?.valuation || 0;
    }

    const investment = new Investment(investmentData);
    await investment.save();
    res.status(201).json({ investment });
  } catch (err) {
    console.error('Create investment error:', err);
    res.status(400).json({ 
      error: "Failed to create investment",
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

// UPDATE - Update investment
export const updateInvestment = async (req, res) => {
  try {
    const investment = await Investment.findById(req.params.id);
    if (!investment) {
      return res.status(404).json({ error: "Investment not found" });
    }
    
    const supabase = getAdminClient();

    const allowedFields = [
      'company_id',
      'investor_id',
      'amount',
      'investment_date',
      'status',
      'notes',
    ];
    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (field === 'investment_date') updateData.date = req.body[field];
        else updateData[field] = req.body[field];
      }
    });

    // If company changed, refresh stored valuation at time
    if (updateData.company_id) {
      const { data: company } = await supabase
        .from('companies')
        .select('valuation')
        .eq('id', updateData.company_id)
        .maybeSingle();
      updateData.company_valuation_at_investment = company?.valuation || 0;
    }

    Object.assign(investment, updateData);
    await investment.update();
    res.json({ investment });
  } catch (err) {
    console.error('Update investment error:', err);
    res.status(400).json({ 
      error: "Failed to update investment",
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

// DELETE - Delete investment
export const deleteInvestment = async (req, res) => {
  try {
    const investment = await Investment.findById(req.params.id);
    if (!investment) {
      return res.status(404).json({ error: "Investment not found" });
    }
    await investment.delete();
    res.json({ message: "Investment deleted successfully" });
  } catch (err) {
    console.error('Delete investment error:', err);
    res.status(500).json({ 
      error: "Failed to delete investment",
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};