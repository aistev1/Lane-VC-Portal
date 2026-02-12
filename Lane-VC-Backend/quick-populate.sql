-- Quick populate script for Lane VC Portal
-- Run this in Supabase SQL Editor

-- Insert Companies
INSERT INTO companies (name, valuation, logo_url) VALUES
('TechVision AI', 15000000, 'https://via.placeholder.com/100?text=TV'),
('GreenEnergy Solutions', 22000000, 'https://via.placeholder.com/100?text=GES'),
('HealthTech Innovations', 18500000, 'https://via.placeholder.com/100?text=HTI'),
('FinanceFlow Pro', 12000000, 'https://via.placeholder.com/100?text=FFP'),
('EduLearn Platform', 8500000, 'https://via.placeholder.com/100?text=ELP');

-- Insert Investors
INSERT INTO investors (name, company, duration, gender, email) VALUES
('Sarah Johnson', 'Apex Ventures', '5 years', 'Female', 'sarah.johnson@apexventures.com'),
('Michael Chen', 'Global Capital Partners', '7 years', 'Male', 'michael.chen@globalcp.com'),
('Emily Rodriguez', 'Innovation Fund', '3 years', 'Female', 'emily.rodriguez@innovationfund.com'),
('David Kim', 'Tech Investors Group', '6 years', 'Male', 'david.kim@techig.com'),
('Jennifer Williams', 'Future Capital', '4 years', 'Female', 'jennifer.williams@futurecapital.com');

-- Insert Documents (without user_id)
INSERT INTO documents (description, category, type, size, date_uploaded, time_uploaded, file_url, tab) VALUES
('Q3 2025 Financial Report', 'Financial', 'pdf', '2.4 MB', '2025-11-15', '09:30 AM', '/documents/q3-2025-financial-report.pdf', 'Reports'),
('Investment Agreement - TechVision AI', 'Legal', 'docx', '1.8 MB', '2025-11-14', '02:15 PM', '/documents/investment-agreement-techvision.docx', 'Contracts'),
('Due Diligence Report - GreenEnergy', 'Research', 'pdf', '5.2 MB', '2025-11-13', '11:20 AM', '/documents/due-diligence-greenenergy.pdf', 'Reports');

-- Verify counts
SELECT 'Companies' as table_name, COUNT(*) as count FROM companies
UNION ALL
SELECT 'Investors', COUNT(*) FROM investors
UNION ALL
SELECT 'Documents', COUNT(*) FROM documents;