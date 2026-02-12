-- ============================================
-- POPULATE DATABASE WITH DUMMY DATA
-- Run this script in Supabase SQL Editor
-- ============================================
-- This version includes data for all 4 users in your system

-- 0. CLEAR EXISTING DATA (Optional - uncomment if you want to start fresh)
-- DELETE FROM investments;
-- DELETE FROM documents WHERE description LIKE '%TechVision%' OR description LIKE '%GreenEnergy%';
-- DELETE FROM investors WHERE email LIKE '%@apexventures.com%' OR email LIKE '%@globalcp.com%';
-- DELETE FROM companies WHERE name IN ('TechVision AI', 'GreenEnergy Solutions', 'HealthTech Innovations', 'FinanceFlow Pro', 'EduLearn Platform', 'CloudSync Technologies', 'FoodTech Delivery');

-- 1. INSERT COMPANIES (Shared across all users) - Skip if already exists
INSERT INTO companies (name, valuation, logo_url, news) 
SELECT * FROM (VALUES
  ('TechVision AI', 15000000, 'https://via.placeholder.com/100?text=TV', 
   '[{"title":"TechVision AI Raises $5M in Series A","date":"2025-11-15","content":"Successfully closed Series A funding round led by top VCs."},{"title":"New AI Product Launch","date":"2025-11-10","content":"Launched revolutionary AI-powered analytics platform."}]'::jsonb),
  ('GreenEnergy Solutions', 22000000, 'https://via.placeholder.com/100?text=GES', 
   '[{"title":"Secured Major Partnership","date":"2025-11-12","content":"Partnership with leading energy provider announced."}]'::jsonb),
  ('HealthTech Innovations', 18500000, 'https://via.placeholder.com/100?text=HTI', 
   '[{"title":"FDA Approval Received","date":"2025-11-08","content":"Medical device received FDA clearance for market."}]'::jsonb),
  ('FinanceFlow Pro', 12000000, 'https://via.placeholder.com/100?text=FFP', 
   '[{"title":"Expanded to 5 New Markets","date":"2025-11-05","content":"Successfully launched in European markets."}]'::jsonb),
  ('EduLearn Platform', 8500000, 'https://via.placeholder.com/100?text=ELP', 
   '[{"title":"Reached 100K Users Milestone","date":"2025-11-01","content":"Platform now serves over 100,000 active learners."}]'::jsonb),
  ('CloudSync Technologies', 25000000, 'https://via.placeholder.com/100?text=CST', 
   '[{"title":"Series B Funding Announced","date":"2025-10-28","content":"$10M Series B round to expand cloud infrastructure."}]'::jsonb),
  ('FoodTech Delivery', 16000000, 'https://via.placeholder.com/100?text=FTD', 
   '[{"title":"Acquired Competitor","date":"2025-10-25","content":"Strategic acquisition to expand market presence."}]'::jsonb)
) AS v(name, valuation, logo_url, news)
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE companies.name = v.name);

-- 2. INSERT INVESTORS (Shared across all users) - Skip if already exists
INSERT INTO investors (name, company, duration, gender, email)
SELECT * FROM (VALUES
  ('Sarah Johnson', 'Apex Ventures', '5 years', 'Female', 'sarah.johnson@apexventures.com'),
  ('Michael Chen', 'Global Capital Partners', '7 years', 'Male', 'michael.chen@globalcp.com'),
  ('Emily Rodriguez', 'Innovation Fund', '3 years', 'Female', 'emily.rodriguez@innovationfund.com'),
  ('David Kim', 'Tech Investors Group', '6 years', 'Male', 'david.kim@techig.com'),
  ('Jennifer Williams', 'Future Capital', '4 years', 'Female', 'jennifer.williams@futurecapital.com'),
  ('Robert Taylor', 'Venture Growth Partners', '8 years', 'Male', 'robert.taylor@vgpartners.com'),
  ('Lisa Anderson', 'Strategic Investments', '5 years', 'Female', 'lisa.anderson@strategicinv.com'),
  ('James Martinez', 'Capital First', '9 years', 'Male', 'james.martinez@capitalfirst.com'),
  ('Amanda Thompson', 'Growth Equity Fund', '4 years', 'Female', 'amanda.thompson@growthef.com'),
  ('Christopher Lee', 'Prime Ventures', '6 years', 'Male', 'christopher.lee@primeventures.com')
) AS v(name, company, duration, gender, email)
WHERE NOT EXISTS (SELECT 1 FROM investors WHERE investors.email = v.email);


-- 3. INSERT DOCUMENTS FOR ADMIN USER
INSERT INTO documents (description, category, type, size, date_uploaded, time_uploaded, file_url, tab, user_id) VALUES
('Q3 2025 Financial Report', 'Financial', 'pdf', 2457600, '2025-11-15', '09:30 AM', '/documents/q3-2025-financial-report.pdf', 'Reports', '3f9dffe1-bbf0-4517-bb20-d885d6389284'),
('Investment Agreement - TechVision AI', 'Legal', 'docx', 1887436, '2025-11-14', '02:15 PM', '/documents/investment-agreement-techvision.docx', 'Contracts', '3f9dffe1-bbf0-4517-bb20-d885d6389284'),
('Due Diligence Report - GreenEnergy', 'Research', 'pdf', 5452595, '2025-11-13', '11:20 AM', '/documents/due-diligence-greenenergy.pdf', 'Reports', '3f9dffe1-bbf0-4517-bb20-d885d6389284'),
('Portfolio Performance Analysis Oct 2025', 'Analytics', 'xlsx', 3250585, '2025-11-12', '04:45 PM', '/documents/portfolio-performance-oct-2025.xlsx', 'Reports', '3f9dffe1-bbf0-4517-bb20-d885d6389284');

-- 4. INSERT DOCUMENTS FOR USER 1
INSERT INTO documents (description, category, type, size, date_uploaded, time_uploaded, file_url, tab, user_id) VALUES
('Term Sheet - HealthTech Innovations', 'Legal', 'pdf', 911770, '2025-11-11', '10:00 AM', '/documents/term-sheet-healthtech.pdf', 'Contracts', '1eb5af8f-6c62-4b2e-8721-780c6841f9fa'),
('Market Research Report - FinTech Sector', 'Research', 'pdf', 4928307, '2025-11-10', '03:30 PM', '/documents/market-research-fintech.pdf', 'Reports', '1eb5af8f-6c62-4b2e-8721-780c6841f9fa'),
('Board Meeting Minutes November 2025', 'Administrative', 'docx', 1258291, '2025-11-09', '05:00 PM', '/documents/board-meeting-nov-2025.docx', 'Minutes', '1eb5af8f-6c62-4b2e-8721-780c6841f9fa'),
('Investor Pitch Deck - CloudSync', 'Presentation', 'pptx', 9330278, '2025-11-08', '01:20 PM', '/documents/pitch-deck-cloudsync.pptx', 'Presentations', '1eb5af8f-6c62-4b2e-8721-780c6841f9fa');

-- 5. INSERT DOCUMENTS FOR USER 2
INSERT INTO documents (description, category, type, size, date_uploaded, time_uploaded, file_url, tab, user_id) VALUES
('Valuation Report - EduLearn Platform', 'Financial', 'pdf', 2936012, '2025-11-07', '09:15 AM', '/documents/valuation-edulearn.pdf', 'Reports', 'c627e625-d9bf-4d19-97f9-60a97fcfd87e'),
('Partnership Agreement - FoodTech Delivery', 'Legal', 'docx', 2202009, '2025-11-06', '11:45 AM', '/documents/partnership-foodtech.docx', 'Contracts', 'c627e625-d9bf-4d19-97f9-60a97fcfd87e'),
('Risk Assessment Report Q4 2025', 'Compliance', 'pdf', 3670016, '2025-11-05', '02:30 PM', '/documents/risk-assessment-q4-2025.pdf', 'Reports', 'c627e625-d9bf-4d19-97f9-60a97fcfd87e');

-- 6. INSERT DOCUMENTS FOR USER 3
INSERT INTO documents (description, category, type, size, date_uploaded, time_uploaded, file_url, tab, user_id) VALUES
('Quarterly Portfolio Review', 'Analytics', 'xlsx', 4404019, '2025-11-04', '10:30 AM', '/documents/quarterly-portfolio-review.xlsx', 'Reports', 'df8431bf-5f51-46f7-92b7-d2dffaaf5ff4'),
('Investor Relations Update', 'Communication', 'pdf', 1572864, '2025-11-03', '03:45 PM', '/documents/investor-relations-update.pdf', 'Reports', 'df8431bf-5f51-46f7-92b7-d2dffaaf5ff4'),
('Compliance Audit Report', 'Compliance', 'pdf', 3984588, '2025-11-02', '11:15 AM', '/documents/compliance-audit-report.pdf', 'Reports', 'df8431bf-5f51-46f7-92b7-d2dffaaf5ff4');

-- 7. INSERT INVESTMENTS (Skip if already exists)
-- This creates relationships between investors and companies
INSERT INTO investments (investor_id, company_id, amount, date, equity)
SELECT 
  i.id as investor_id,
  c.id as company_id,
  inv.amount,
  inv.date,
  inv.equity
FROM (VALUES
  ('Sarah Johnson', 'TechVision AI', 1500000, '2025-10-15'::date, 12.5),
  ('Michael Chen', 'GreenEnergy Solutions', 2200000, '2025-10-20'::date, 15.0),
  ('Emily Rodriguez', 'HealthTech Innovations', 1850000, '2025-10-25'::date, 10.5),
  ('David Kim', 'FinanceFlow Pro', 1200000, '2025-11-01'::date, 14.0),
  ('Jennifer Williams', 'EduLearn Platform', 850000, '2025-11-05'::date, 11.0),
  ('Robert Taylor', 'CloudSync Technologies', 2500000, '2025-11-08'::date, 13.5),
  ('Lisa Anderson', 'FoodTech Delivery', 1600000, '2025-11-10'::date, 12.0),
  ('James Martinez', 'TechVision AI', 1000000, '2025-11-12'::date, 8.5),
  ('Amanda Thompson', 'GreenEnergy Solutions', 1750000, '2025-11-13'::date, 10.0),
  ('Christopher Lee', 'HealthTech Innovations', 1300000, '2025-11-15'::date, 9.5)
) AS inv(investor_name, company_name, amount, date, equity)
JOIN investors i ON i.name = inv.investor_name
JOIN companies c ON c.name = inv.company_name
WHERE NOT EXISTS (
  SELECT 1 FROM investments 
  WHERE investments.investor_id = i.id 
  AND investments.company_id = c.id
);

-- 8. VERIFY DATA
SELECT 'Companies' as table_name, COUNT(*) as count FROM companies
UNION ALL
SELECT 'Investors', COUNT(*) FROM investors
UNION ALL
SELECT 'Documents', COUNT(*) FROM documents
UNION ALL
SELECT 'Investments', COUNT(*) FROM investments;

-- Expected Results:
-- Companies: 7
-- Investors: 10
-- Documents: 15 (distributed across 4 users)
-- Investments: 10
