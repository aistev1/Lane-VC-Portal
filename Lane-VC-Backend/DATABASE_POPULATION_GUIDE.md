# 🚀 Database Population Guide

## Overview
This guide helps you populate your Lane VC Portal database with realistic dummy data to make the application look production-ready.

---

## 📊 Data to be Added

### Companies (7 items)
- TechVision AI ($15M valuation)
- GreenEnergy Solutions ($22M valuation)
- HealthTech Innovations ($18.5M valuation)
- FinanceFlow Pro ($12M valuation)
- EduLearn Platform ($8.5M valuation)
- CloudSync Technologies ($25M valuation)
- FoodTech Delivery ($16M valuation)

### Investors (10 items)
- Sarah Johnson (Apex Ventures)
- Michael Chen (Global Capital Partners)
- Emily Rodriguez (Innovation Fund)
- David Kim (Tech Investors Group)
- Jennifer Williams (Future Capital)
- Robert Taylor (Venture Growth Partners)
- Lisa Anderson (Strategic Investments)
- James Martinez (Capital First)
- Amanda Thompson (Growth Equity Fund)
- Christopher Lee (Prime Ventures)

### Documents (12 items)
- Financial reports, legal documents, research reports, presentations, etc.

### Investments (10 items)
- Relationships between investors and companies with amounts and equity percentages

---

## 🎯 Option 1: Using Supabase Dashboard (RECOMMENDED)

This method bypasses RLS policies and is the easiest way to populate data.

### Steps:

1. **Open Supabase Dashboard**
   - Go to: https://supabase.com/dashboard
   - Navigate to your project: Lane-VC-Portal

2. **Open SQL Editor**
   - Click on "SQL Editor" in the left sidebar
   - Click "+ New query"

3. **Get Your User ID**
   ```sql
   -- Run this first to get your user ID
   SELECT id, email FROM auth.users;
   ```
   Copy the `id` value for your user (e.g., `user@example.com`)

4. **Edit the SQL File**
   - Open: `Lane-VC-Backend/populate-dummy-data.sql`
   - Replace **ALL instances** of `USER_ID_HERE` with your actual user ID
   - Example: `'a1b2c3d4-e5f6-7890-abcd-ef1234567890'`

5. **Run the SQL Script**
   - Copy the entire contents of `populate-dummy-data.sql`
   - Paste it into the Supabase SQL Editor
   - Click "Run" button

6. **Verify Results**
   The script will show a count table at the end:
   ```
   table_name    | count
   --------------|------
   Companies     | 10
   Investors     | 13
   Documents     | 16
   Investments   | 10
   ```

---

## 🔧 Option 2: Using Service Role Key (Advanced)

If you have admin access and want to use the Node.js script:

### Steps:

1. **Get Service Role Key**
   - Go to Supabase Dashboard → Project Settings → API
   - Copy the `service_role` key (⚠️ Keep this secret!)

2. **Add to .env File**
   ```bash
   cd Lane-VC-Backend
   echo "SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here" >> .env
   ```

3. **Run the Script**
   ```bash
   node populate-dummy-data.js
   ```

4. **Verify**
   ```bash
   node verify-all-data-sources.js
   ```

---

## 🐛 Troubleshooting

### Issue: RLS Policy Errors
**Error**: `new row violates row-level security policy`

**Solution**: Use Option 1 (Supabase Dashboard) or add service role key

### Issue: User ID Not Found
**Error**: `No user found in profiles`

**Solution**: 
1. Log in to the app first at http://localhost:5173
2. Use credentials: `user@example.com` / `123456`
3. Then run the script again

### Issue: Documents Size Field Error
**Error**: `invalid input syntax for type integer`

**Solution**: Check that the `documents.size` column in Supabase is type `TEXT` not `INTEGER`

To fix:
```sql
-- Run in Supabase SQL Editor
ALTER TABLE documents 
ALTER COLUMN size TYPE TEXT;
```

---

## ✅ Expected Results

After successful population, your pages will show:

### Dashboard
- 📊 **10 Companies** with valuations and news
- 📄 **16 Documents** in the documents table
- 👥 **13 Investors** count
- 📰 **News feed** with company updates

### Investors Page (Admin)
- List of 13 investors with their firms and experience

### Documents Page
- 16 documents with various categories (Financial, Legal, Research, etc.)

### Admin Dashboard
- Overview with real investor count
- Investment statistics

---

## 🔄 Reset Database (If Needed)

To clear all data and start fresh:

```sql
-- Run in Supabase SQL Editor
DELETE FROM investments;
DELETE FROM documents;
DELETE FROM investors;
DELETE FROM companies;
```

Then re-run the population script.

---

## 📝 Next Steps

After populating the database:

1. **Test the Application**
   ```bash
   # Start backend (if not running)
   cd Lane-VC-Backend
   node server.js
   
   # Start frontend (if not running)
   cd ..
   npm run dev
   ```

2. **Browse All Pages**
   - Dashboard → Should show 10 companies, 16 documents, 13 investors
   - Documents → Should show 16 documents
   - Investors → Should show 13 investors
   - Admin Dashboard → Should show real statistics

3. **Verify Consistency**
   ```bash
   cd Lane-VC-Backend
   node verify-all-data-sources.js
   ```

---

## 🎨 Customization

Want to add more data? Edit these files:

- `populate-dummy-data.js` - Node.js script
- `populate-dummy-data.sql` - SQL script

Add your own:
- Company names and valuations
- Investor information
- Document descriptions
- Investment amounts

Then re-run the population script!

---

## 🔒 Security Notes

- ⚠️ **NEVER** commit `SUPABASE_SERVICE_ROLE_KEY` to Git
- ✅ The `.env` file is already in `.gitignore`
- 🔐 Service role key bypasses ALL security policies - use carefully
- 👥 For production, configure proper RLS policies for each user role

---

## 📞 Support

If you encounter issues:

1. Check the troubleshooting section above
2. Verify your Supabase connection in `.env`
3. Ensure you're logged in to the application
4. Check Supabase Dashboard for any error logs

**Current Database Schema**:
- ✅ companies (id, name, valuation, logo_url, news)
- ✅ investors (id, name, company, duration, gender, email)
- ✅ documents (id, description, category, type, size, date_uploaded, time_uploaded, file_url, tab, user_id)
- ✅ investments (id, investor_id, company_id, amount, date, equity)
