import React, { useEffect, useMemo, useState, useCallback } from 'react';
import Layout from "../components/admin/Layout.jsx";
import { motion } from 'framer-motion';
import { adminAPI, companiesAPI, investmentsAPI, investorsAPI } from '../services/api';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, Legend, PieChart, Pie, Cell, BarChart, Bar, AreaChart, Area } from 'recharts';
import { DashboardSkeleton } from "../components/Skeletons.jsx";
import { Download, RefreshCw, Calendar, TrendingUp, TrendingDown, Minus, DollarSign, Users, Building, Target } from 'lucide-react';
import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';

function Analytics() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [exportLoading, setExportLoading] = useState(false);

  // Core VC Metrics
  const [totalInvestors, setTotalInvestors] = useState(0);
  const [aum, setAum] = useState(0); // Assets Under Management
  const [newInvestors, setNewInvestors] = useState(0);
  const [irr, setIrr] = useState(0); // Internal Rate of Return
  const [totalInvestments, setTotalInvestments] = useState(0);
  const [totalInvested, setTotalInvested] = useState(0);
  const [portfolioCompanies, setPortfolioCompanies] = useState(0);
  const [avgDealSize, setAvgDealSize] = useState(0);
  const [portfolioValue, setPortfolioValue] = useState(0);
  const [trends, setTrends] = useState({
    investors: 'flat',
    aum: 'flat',
    newInvestors: 'flat',
    irr: 'flat'
  });
  
  // Chart Data
  const [investmentTrend, setInvestmentTrend] = useState([]);
  const [portfolioPerformance, setPortfolioPerformance] = useState([]);
  const [stageDistribution, setStageDistribution] = useState([]);
  const [monthlyDeployment, setMonthlyDeployment] = useState([]);
  const [topPerformers, setTopPerformers] = useState([]);

  const fmtCurrency = useMemo(() => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }), []);

  const exportToPDF = useCallback(async () => {
    setExportLoading(true);
    try {
      const pdf = new jsPDF();
      pdf.setFontSize(20);
      pdf.text('VC Portfolio Analytics Report', 20, 20);
      pdf.setFontSize(12);
      pdf.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 35);
      
      let yPos = 50;
      
      // Key Metrics
      pdf.setFontSize(16);
      pdf.text('Key Metrics', 20, yPos);
      yPos += 15;
      pdf.setFontSize(12);
      pdf.text(`Total Investors: ${totalInvestors}`, 20, yPos);
      pdf.text(`AUM: ${fmtCurrency.format(aum)}`, 20, yPos + 10);
      pdf.text(`New Investors: ${newInvestors}`, 20, yPos + 20);
      pdf.text(`IRR: ${irr.toFixed(2)}%`, 20, yPos + 30);
      yPos += 50;
      
      // Portfolio Summary
      pdf.setFontSize(16);
      pdf.text('Portfolio Summary', 20, yPos);
      yPos += 15;
      pdf.setFontSize(12);
      pdf.text(`Portfolio Companies: ${portfolioCompanies}`, 20, yPos);
      pdf.text(`Average Deal Size: ${fmtCurrency.format(avgDealSize)}`, 20, yPos + 10);
      pdf.text(`Portfolio Value: ${fmtCurrency.format(portfolioValue)}`, 20, yPos + 20);
      pdf.text(`Portfolio Multiple: ${totalInvested > 0 ? (portfolioValue / totalInvested).toFixed(1) : '0'}x`, 20, yPos + 30);
      yPos += 50;
      
      // Top Performers
      if (topPerformers.length > 0) {
        pdf.setFontSize(16);
        pdf.text('Top Portfolio Companies', 20, yPos);
        yPos += 15;
        pdf.setFontSize(12);
        topPerformers.forEach((company, index) => {
          pdf.text(`${index + 1}. ${company.name}: ${fmtCurrency.format(company.value)}`, 20, yPos);
          yPos += 10;
        });
        yPos += 10;
      }
      
      // Investment Trend Data
      if (investmentTrend.length > 0) {
        pdf.setFontSize(16);
        pdf.text('Investment Trend (Last 12 Months)', 20, yPos);
        yPos += 15;
        pdf.setFontSize(12);
        investmentTrend.forEach(trend => {
          pdf.text(`${trend.month}: ${fmtCurrency.format(trend.amount)}`, 20, yPos);
          yPos += 8;
        });
      }
      
      pdf.save('vc-analytics-report.pdf');
    } catch (error) {
      console.error('PDF export failed:', error);
    } finally {
      setExportLoading(false);
    }
  }, [totalInvestors, aum, newInvestors, irr, portfolioCompanies, avgDealSize, portfolioValue, totalInvested, topPerformers, investmentTrend, fmtCurrency]);

  const exportToExcel = useCallback(() => {
    setExportLoading(true);
    try {
      const wb = XLSX.utils.book_new();
      
      // Key Metrics Sheet
      const metricsData = [
        ['Metric', 'Value'],
        ['Total Investors', totalInvestors],
        ['AUM', aum],
        ['New Investors', newInvestors],
        ['IRR %', irr.toFixed(2)],
        ['Portfolio Companies', portfolioCompanies],
        ['Portfolio Value', portfolioValue],
        ['Average Deal Size', avgDealSize],
        ['Portfolio Multiple', totalInvested > 0 ? (portfolioValue / totalInvested).toFixed(1) + 'x' : '0x']
      ];
      const metricsWs = XLSX.utils.aoa_to_sheet(metricsData);
      XLSX.utils.book_append_sheet(wb, metricsWs, 'Key Metrics');
      
      // Investment Trend Sheet
      if (investmentTrend.length > 0) {
        const trendData = [['Month', 'Investment Amount'], ...investmentTrend.map(t => [t.month, t.amount])];
        const trendWs = XLSX.utils.aoa_to_sheet(trendData);
        XLSX.utils.book_append_sheet(wb, trendWs, 'Investment Trend');
      }
      
      // Portfolio Performance Sheet
      if (portfolioPerformance.length > 0) {
        const performanceData = [['Valuation Range', 'Company Count'], ...portfolioPerformance.map(p => [p.name, p.value])];
        const performanceWs = XLSX.utils.aoa_to_sheet(performanceData);
        XLSX.utils.book_append_sheet(wb, performanceWs, 'Portfolio Performance');
      }
      
      // Investor Commitment Sheet
      if (stageDistribution.length > 0) {
        const commitmentData = [['Commitment Range', 'Investor Count'], ...stageDistribution.map(s => [s.name, s.value])];
        const commitmentWs = XLSX.utils.aoa_to_sheet(commitmentData);
        XLSX.utils.book_append_sheet(wb, commitmentWs, 'Investor Commitments');
      }
      
      // Monthly Deployment Sheet
      if (monthlyDeployment.length > 0) {
        const deploymentData = [['Month', 'Capital Deployed'], ...monthlyDeployment.map(d => [d.month, d.deployed])];
        const deploymentWs = XLSX.utils.aoa_to_sheet(deploymentData);
        XLSX.utils.book_append_sheet(wb, deploymentWs, 'Monthly Deployment');
      }
      
      // Top Performers Sheet
      if (topPerformers.length > 0) {
        const performersData = [['Company', 'Valuation'], ...topPerformers.map(p => [p.name, p.value])];
        const performersWs = XLSX.utils.aoa_to_sheet(performersData);
        XLSX.utils.book_append_sheet(wb, performersWs, 'Top Performers');
      }
      
      XLSX.writeFile(wb, 'vc-analytics-report.xlsx');
    } catch (error) {
      console.error('Excel export failed:', error);
    } finally {
      setExportLoading(false);
    }
  }, [totalInvestors, aum, newInvestors, irr, portfolioCompanies, portfolioValue, avgDealSize, totalInvested, investmentTrend, portfolioPerformance, stageDistribution, monthlyDeployment, topPerformers]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [companies, investments, investors] = await Promise.all([
        companiesAPI.getAll(),
        investmentsAPI.getAll(),
        investorsAPI.getAll().catch(() => [])
      ]);

      const companyList = Array.isArray(companies) ? companies : companies?.companies || [];
      const investmentList = Array.isArray(investments?.investments) ? investments.investments : investments || [];
      const investorList = Array.isArray(investors) ? investors : investors?.investors || [];

      const now = new Date();
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const sixtyDaysAgo = new Date();
      sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);

      const getTrend = (currentValue, previousValue) => {
        if (currentValue > previousValue) return 'up';
        if (currentValue < previousValue) return 'down';
        return 'flat';
      };

      const parseDate = (value) => {
        const date = new Date(value);
        return isNaN(date) ? null : date;
      };

      const investmentsWithDates = investmentList.map(inv => ({
        ...inv,
        _date: parseDate(inv.date || inv.created_at)
      }));

      const investorsWithDates = investorList.map(inv => ({
        ...inv,
        _date: parseDate(inv.created_at)
      }));

      // Core Metrics
      setTotalInvestments(investmentList.length);
      setPortfolioCompanies(companyList.length);
      setTotalInvestors(investorList.length);
      
      const totalInvestedAmount = investmentList.reduce((sum, inv) => sum + (Number(inv.amount) || 0), 0);
      setTotalInvested(totalInvestedAmount);
      setAvgDealSize(investmentList.length > 0 ? totalInvestedAmount / investmentList.length : 0);
      
      // AUM (Assets Under Management) - sum of all managed capital
      const aumValue = totalInvestedAmount + investorList.reduce((sum, inv) => sum + (Number(inv.committed_capital) || Number(inv.amount_invested) || 0), 0);
      setAum(aumValue);
      
      // Portfolio value (sum of company valuations)
      const portfolioVal = companyList.reduce((sum, comp) => sum + (Number(comp.valuation) || 0), 0);
      setPortfolioValue(portfolioVal);
      
      // New Investors (last 30 days)
      const newInvestorCount = investorsWithDates.filter(inv => inv._date && inv._date >= thirtyDaysAgo).length;
      setNewInvestors(newInvestorCount);
      
      // IRR Calculation (simplified)
      const totalReturns = portfolioVal;
      const totalInvested = totalInvestedAmount;
      const avgHoldingPeriod = 3; // years (simplified assumption)
      const irrValue = totalInvested > 0 ? (Math.pow(totalReturns / totalInvested, 1 / avgHoldingPeriod) - 1) * 100 : 0;
      setIrr(isNaN(irrValue) ? 0 : irrValue);

      // Investment Trend (last 12 months)
      const monthlyData = {};
      for (let i = 11; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = date.toISOString().slice(0, 7);
        monthlyData[key] = { month: date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }), amount: 0, count: 0 };
      }
      
      investmentList.forEach(inv => {
        const date = new Date(inv.date || inv.created_at);
        if (!isNaN(date)) {
          const key = date.toISOString().slice(0, 7);
          if (monthlyData[key]) {
            monthlyData[key].amount += Number(inv.amount) || 0;
            monthlyData[key].count += 1;
          }
        }
      });
      setInvestmentTrend(Object.values(monthlyData));

      // Portfolio Performance (companies by valuation ranges)
      const valuationRanges = {
        'Under $1M': 0,
        '$1M - $10M': 0,
        '$10M - $50M': 0,
        '$50M - $100M': 0,
        'Over $100M': 0
      };
      companyList.forEach(comp => {
        const val = Number(comp.valuation) || 0;
        if (val < 1000000) valuationRanges['Under $1M']++;
        else if (val < 10000000) valuationRanges['$1M - $10M']++;
        else if (val < 50000000) valuationRanges['$10M - $50M']++;
        else if (val < 100000000) valuationRanges['$50M - $100M']++;
        else valuationRanges['Over $100M']++;
      });
      setPortfolioPerformance(Object.entries(valuationRanges).map(([name, value]) => ({ name, value })));

      // Investor Commitment Analysis
      const commitmentRanges = {
        'Under $100K': 0,
        '$100K - $500K': 0,
        '$500K - $1M': 0,
        '$1M - $5M': 0,
        'Over $5M': 0
      };
      investorList.forEach(inv => {
        const commitment = Number(inv.committed_capital) || Number(inv.amount_invested) || 0;
        if (commitment < 100000) commitmentRanges['Under $100K']++;
        else if (commitment < 500000) commitmentRanges['$100K - $500K']++;
        else if (commitment < 1000000) commitmentRanges['$500K - $1M']++;
        else if (commitment < 5000000) commitmentRanges['$1M - $5M']++;
        else commitmentRanges['Over $5M']++;
      });
      setStageDistribution(Object.entries(commitmentRanges).map(([name, value]) => ({ name, value })));

      // Monthly Deployment
      setMonthlyDeployment(Object.values(monthlyData).map(d => ({ month: d.month, deployed: d.amount })));

      // Top Performers (by valuation)
      const topComps = companyList
        .filter(comp => comp.valuation > 0)
        .sort((a, b) => (Number(b.valuation) || 0) - (Number(a.valuation) || 0))
        .slice(0, 5)
        .map(comp => ({ name: comp.name, value: Number(comp.valuation) || 0 }));
      setTopPerformers(topComps);

      // Trend calculations (data-driven)
      const totalInvestorsPrev = investorsWithDates.filter(inv => inv._date && inv._date <= thirtyDaysAgo).length;
      const newInvestorsPrev = investorsWithDates.filter(inv => inv._date && inv._date < thirtyDaysAgo && inv._date >= sixtyDaysAgo).length;

      const investedPrev = investmentsWithDates
        .filter(inv => inv._date && inv._date <= thirtyDaysAgo)
        .reduce((sum, inv) => sum + (Number(inv.amount) || 0), 0);

      const committedPrev = investorsWithDates
        .filter(inv => inv._date && inv._date <= thirtyDaysAgo)
        .reduce((sum, inv) => sum + (Number(inv.committed_capital) || Number(inv.amount_invested) || 0), 0);

      const aumPrev = investedPrev + committedPrev;
      const irrPrev = investedPrev > 0 ? (Math.pow(portfolioVal / investedPrev, 1 / avgHoldingPeriod) - 1) * 100 : 0;

      setTrends({
        investors: getTrend(totalInvestors, totalInvestorsPrev),
        aum: getTrend(aumValue, aumPrev),
        newInvestors: getTrend(newInvestorCount, newInvestorsPrev),
        irr: getTrend(isNaN(irrValue) ? 0 : irrValue, isNaN(irrPrev) ? 0 : irrPrev)
      });

    } catch (e) {
      console.error('Analytics load failed:', e);
      setError(e?.message || 'Failed to load analytics');
    } finally {
      setLoading(false);
    }
  }, [dateRange]);

  useEffect(() => {
    load();
  }, [load]);

  const stats = useMemo(() => [
    { label: "Investors", value: String(totalInvestors), icon: Users, trend: trends.investors },
    { label: "AUM", value: fmtCurrency.format(aum), icon: DollarSign, trend: trends.aum },
    { label: "New Investors", value: String(newInvestors), icon: Target, trend: trends.newInvestors },
    { label: "IRR", value: `${irr.toFixed(1)}%`, icon: TrendingUp, trend: trends.irr }
  ], [totalInvestors, aum, newInvestors, irr, fmtCurrency, trends]);

  const COLORS = ['#BD984D', '#8B7355', '#A68B5B', '#C4A661', '#D4B86A', '#E4C873'];

  if (loading) {
    return (
      <Layout>
        <DashboardSkeleton />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="text-gray-900 dark:text-white relative">
        <div className="absolute inset-0 -z-10">
          <div className="absolute -top-24 -right-16 h-64 w-64 rounded-full bg-[#BD984D]/15 blur-3xl" />
          <div className="absolute top-32 -left-20 h-72 w-72 rounded-full bg-amber-300/10 blur-3xl" />
          <div className="absolute bottom-10 right-10 h-48 w-48 rounded-full bg-amber-500/10 blur-2xl" />
        </div>
        {/* Header */}
        <div className="flex flex-col gap-6 mb-6">
          <div className="rounded-2xl border border-amber-200/60 dark:border-amber-900/30 bg-gradient-to-br from-white via-[#FFF8EC] to-white dark:from-[#111111] dark:via-[#191919] dark:to-[#111111] p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200 mb-3">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  Live Portfolio Intel
                </div>
                <h1 className="text-3xl font-semibold tracking-tight text-[#8F6F2E] dark:text-[#D9B66B]">
                  Portfolio Analytics
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Comprehensive venture capital portfolio insights
                </p>
              </div>

              <div className="flex flex-wrap gap-2 items-center">
                <div className="flex items-center gap-2 bg-white/80 dark:bg-gray-900/70 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <input
                    type="date"
                    value={dateRange.start}
                    onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                    className="bg-transparent text-xs text-gray-700 dark:text-gray-300 focus:outline-none"
                  />
                  <span className="text-xs text-gray-400">to</span>
                  <input
                    type="date"
                    value={dateRange.end}
                    onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                    className="bg-transparent text-xs text-gray-700 dark:text-gray-300 focus:outline-none"
                  />
                </div>

                <button
                  onClick={exportToPDF}
                  disabled={exportLoading}
                  className="flex items-center gap-2 px-3 py-2 text-xs font-semibold bg-[#BD984D] text-black rounded-lg hover:bg-[#D6A354] transition disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export PDF
                </button>

                <button
                  onClick={exportToExcel}
                  disabled={exportLoading}
                  className="flex items-center gap-2 px-3 py-2 text-xs font-semibold bg-white text-gray-800 border border-gray-200 rounded-lg hover:bg-gray-50 transition disabled:opacity-50 dark:bg-gray-900 dark:text-gray-200 dark:border-gray-700"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export Excel
                </button>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg border border-red-300 bg-red-50 text-red-700 text-sm">{error}</div>
        )}

        {/* Key Metrics */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6"
          initial="hidden"
          animate="show"
          variants={{ hidden: { opacity: 1 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } }}
        >
          {stats.map((stat, index) => {
            const IconComponent = stat.icon;
            const TrendIcon = stat.trend === 'down' ? TrendingDown : stat.trend === 'up' ? TrendingUp : Minus;
            return (
              <motion.div
                key={index}
                className="bg-white/80 dark:bg-gray-900/70 backdrop-blur rounded-2xl p-6 border border-gray-200/60 dark:border-gray-700 shadow-sm"
                variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}
                transition={{ duration: 0.5 }}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="h-9 w-9 rounded-xl bg-[#BD984D]/15 text-[#8F6F2E] dark:text-[#D9B66B] flex items-center justify-center">
                      <IconComponent className="h-5 w-5" />
                    </span>
                    <h3 className="text-gray-500 text-sm font-medium">{stat.label}</h3>
                  </div>
                  <span className={`text-xs font-semibold inline-flex items-center gap-1 px-2 py-1 rounded-full ${stat.trend === 'down' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300' : stat.trend === 'up' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'}`}>
                    <TrendIcon className="h-3 w-3" />
                    {stat.trend === 'down' ? 'Down' : stat.trend === 'up' ? 'Up' : 'Flat'}
                  </span>
                </div>
                <p className="text-2xl font-semibold text-[#8F6F2E] dark:text-[#D9B66B]">{stat.value}</p>
              </motion.div>
            );
          })}
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Investment Trend */}
          <motion.div
            className="bg-white/80 dark:bg-gray-900/70 backdrop-blur rounded-2xl p-6 border border-gray-200/60 dark:border-gray-700 shadow-sm"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <h2 className="text-lg font-semibold text-[#BD984D] mb-4">Investment Trend (12 Months)</h2>
            <div className="h-64">
              <ResponsiveContainer>
                <AreaChart data={investmentTrend}>
                  <XAxis dataKey="month" tick={{ fill: '#9ca3af' }} axisLine={false} />
                  <YAxis tick={{ fill: '#9ca3af' }} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
                    formatter={(value) => [fmtCurrency.format(value), 'Invested']}
                  />
                  <Area type="monotone" dataKey="amount" stroke="#BD984D" fill="#BD984D" fillOpacity={0.3} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Portfolio Performance */}
          <motion.div
            className="bg-white/80 dark:bg-gray-900/70 backdrop-blur rounded-2xl p-6 border border-gray-200/60 dark:border-gray-700 shadow-sm"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <h2 className="text-lg font-semibold text-[#BD984D] mb-4">Portfolio Performance by Valuation</h2>
            <div className="h-64">
              <ResponsiveContainer>
                <PieChart>
                  <Pie 
                    data={portfolioPerformance}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    paddingAngle={2}
                  >
                    {portfolioPerformance.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Monthly Deployment */}
          <motion.div
            className="bg-white/80 dark:bg-gray-900/70 backdrop-blur rounded-2xl p-6 border border-gray-200/60 dark:border-gray-700 shadow-sm"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <h2 className="text-lg font-semibold text-[#BD984D] mb-4">Monthly Capital Deployment</h2>
            <div className="h-64">
              <ResponsiveContainer>
                <BarChart data={monthlyDeployment}>
                  <XAxis dataKey="month" tick={{ fill: '#9ca3af' }} axisLine={false} />
                  <YAxis tick={{ fill: '#9ca3af' }} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
                    formatter={(value) => [fmtCurrency.format(value), 'Deployed']}
                  />
                  <Bar dataKey="deployed" fill="#BD984D" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Investor Commitment Analysis */}
          <motion.div
            className="bg-white/80 dark:bg-gray-900/70 backdrop-blur rounded-2xl p-6 border border-gray-200/60 dark:border-gray-700 shadow-sm"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <h2 className="text-lg font-semibold text-[#BD984D] mb-4">Investor Commitment Analysis</h2>
            <div className="h-64">
              <ResponsiveContainer>
                <PieChart>
                  <Pie 
                    data={stageDistribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    paddingAngle={2}
                  >
                    {stageDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>

        {/* Portfolio Performance */}
        {topPerformers.length > 0 && (
          <motion.div
            className="mt-6 bg-white/80 dark:bg-gray-900/70 backdrop-blur rounded-2xl p-6 border border-gray-200/60 dark:border-gray-700 shadow-sm"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
          >
            <h2 className="text-lg font-semibold text-[#BD984D] mb-4">Top Portfolio Companies by Valuation</h2>
            <div className="space-y-3">
              {topPerformers.map((company, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gradient-to-r from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 rounded-lg border border-gray-200/60 dark:border-gray-700">
                  <span className="font-medium">{company.name}</span>
                  <span className="text-[#BD984D] font-semibold">{fmtCurrency.format(company.value)}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Portfolio Summary */}
        <motion.div
          className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
        >
          <div className="bg-white/80 dark:bg-gray-900/70 backdrop-blur rounded-2xl p-6 border border-gray-200/60 dark:border-gray-700 shadow-sm">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Average Deal Size</h3>
            <p className="text-2xl font-semibold text-[#8F6F2E] dark:text-[#D9B66B]">{fmtCurrency.format(avgDealSize)}</p>
          </div>
          <div className="bg-white/80 dark:bg-gray-900/70 backdrop-blur rounded-2xl p-6 border border-gray-200/60 dark:border-gray-700 shadow-sm">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Portfolio Value</h3>
            <p className="text-2xl font-semibold text-[#8F6F2E] dark:text-[#D9B66B]">{fmtCurrency.format(portfolioValue)}</p>
          </div>
          <div className="bg-white/80 dark:bg-gray-900/70 backdrop-blur rounded-2xl p-6 border border-gray-200/60 dark:border-gray-700 shadow-sm">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Portfolio Multiple</h3>
            <p className="text-2xl font-semibold text-[#8F6F2E] dark:text-[#D9B66B]">
              {totalInvested > 0 ? `${(portfolioValue / totalInvested).toFixed(1)}x` : '0x'}
            </p>
          </div>
        </motion.div>
      </div>
    </Layout>
  );
}

export default Analytics;
