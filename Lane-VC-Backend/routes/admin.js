import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { adminOnly } from '../middleware/adminAuth.js';
import { createClient } from '@supabase/supabase-js';

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authenticateToken, adminOnly);

router.get('/investors', async (req, res) => {
  try {
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY
    );

    // Fetch all investors (admin-wide)
    const { data: investors, error: investorsError } = await supabase
      .from('investors')
      .select('*')
      .order('created_at', { ascending: false });

    if (investorsError) throw investorsError;

    // Fetch investments with company names and amounts for enrichment
    const { data: investments, error: investmentsError } = await supabase
      .from('investments')
      .select('investor_id, amount, companies(name)');

    if (investmentsError) throw investmentsError;

    const enriched = (investors || []).map((inv) => {
      const myInv = (investments || []).filter((x) => x.investor_id === inv.id);
      const companies = myInv.map((x) => x.companies?.name).filter(Boolean);
      const totalInvestment = myInv.reduce((sum, x) => sum + (x.amount || 0), 0);
      return { ...inv, companies, totalInvestment };
    });

    res.json({ investors: enriched });
  } catch (error) {
    console.error('Error fetching investors:', error);
    res.status(500).json({ error: 'Failed to fetch investors' });
  }
});

router.get('/investments', async (req, res) => {
  try {
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY
    );
    
    const { data, error } = await supabase
      .from('investments')
      .select('*');
    
    if (error) throw error;
    res.json({ investments: data || [] });
  } catch (error) {
    console.error('Error fetching investments:', error);
    res.json({ investments: [] });
  }
});

router.get('/dashboard', async (req, res) => {
  try {
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY
    );

    // Counts
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const [investorsResult, companiesResult, newInvestorsResult] = await Promise.all([
      supabase.from('investors').select('*', { count: 'exact', head: true }),
      supabase.from('companies').select('*', { count: 'exact', head: true }),
      supabase.from('investors').select('*', { count: 'exact', head: true }).gte('created_at', thirtyDaysAgo)
    ]);

    // Monetary aggregates from investments
    const { data: investmentRows, error: investmentsError } = await supabase
      .from('investments')
      .select('amount');

    if (investmentsError) throw investmentsError;

    const amounts = (investmentRows || []).map(r => Number(r.amount) || 0);
    const income = amounts.filter(a => a > 0).reduce((s, a) => s + a, 0);
    const expenseRaw = amounts.filter(a => a < 0).reduce((s, a) => s + a, 0); // negative sum
    const expense = Math.abs(expenseRaw); // display as positive amount
    const totalRevenue = income - expense;

    res.json({
      totalInvestors: investorsResult.count || 0,
      totalCompanies: companiesResult.count || 0,
      income,
      expense,
      totalRevenue,
      newInvestors30d: newInvestorsResult?.count || 0
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
});

export default router;

// Analytics: monthly revenue/expense for last 12 months
router.get('/analytics/timeseries', async (req, res) => {
  try {
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY
    );

    const { data, error } = await supabase
      .from('investments')
      .select('amount, date, created_at');

    if (error) throw error;

    // Build last 12 months buckets
    const now = new Date();
    const months = [];
    const keyFor = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const monthName = (m) => ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m];
    const map = new Map();
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const k = keyFor(d);
      map.set(k, { key: k, name: `${monthName(d.getMonth())} ${String(d.getFullYear()).slice(-2)}`, revenue: 0, expense: 0 });
      months.push(k);
    }

    (data || []).forEach((row) => {
      const ds = row.date || row.created_at;
      if (!ds) return;
      const d = new Date(ds);
      if (isNaN(d)) return;
      const k = keyFor(new Date(d.getFullYear(), d.getMonth(), 1));
      if (!map.has(k)) return; // outside last 12 months
      const amt = Number(row.amount || 0);
      if (amt < 0) map.get(k).expense += Math.abs(amt);
      else map.get(k).revenue += amt;
    });

    const series = months.map((k) => map.get(k));
    res.json({ series });
  } catch (err) {
    console.error('Timeseries error:', err);
    res.status(500).json({ error: 'Failed to compute analytics timeseries' });
  }
});
