import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Use service role key for admin operations (bypasses RLS)
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

console.log('🚀 Starting database population with dummy data...');
console.log(`📍 Using Supabase URL: ${supabaseUrl}`);
console.log(`🔑 Using ${process.env.SUPABASE_SERVICE_ROLE_KEY ? 'SERVICE_ROLE' : 'ANON'} key\n`);

// Dummy data arrays
const companies = [
  {
    name: 'TechVision AI',
    valuation: 15000000,
    logo_url: 'https://via.placeholder.com/100?text=TV',
    news: [
      {
        title: 'TechVision AI Raises $5M in Series A',
        date: '2025-11-15',
        content: 'Successfully closed Series A funding round led by top VCs.'
      },
      {
        title: 'New AI Product Launch',
        date: '2025-11-10',
        content: 'Launched revolutionary AI-powered analytics platform.'
      }
    ]
  },
  {
    name: 'GreenEnergy Solutions',
    valuation: 22000000,
    logo_url: 'https://via.placeholder.com/100?text=GES',
    news: [
      {
        title: 'Secured Major Partnership',
        date: '2025-11-12',
        content: 'Partnership with leading energy provider announced.'
      }
    ]
  },
  {
    name: 'HealthTech Innovations',
    valuation: 18500000,
    logo_url: 'https://via.placeholder.com/100?text=HTI',
    news: [
      {
        title: 'FDA Approval Received',
        date: '2025-11-08',
        content: 'Medical device received FDA clearance for market.'
      }
    ]
  },
  {
    name: 'FinanceFlow Pro',
    valuation: 12000000,
    logo_url: 'https://via.placeholder.com/100?text=FFP',
    news: [
      {
        title: 'Expanded to 5 New Markets',
        date: '2025-11-05',
        content: 'Successfully launched in European markets.'
      }
    ]
  },
  {
    name: 'EduLearn Platform',
    valuation: 8500000,
    logo_url: 'https://via.placeholder.com/100?text=ELP',
    news: [
      {
        title: 'Reached 100K Users Milestone',
        date: '2025-11-01',
        content: 'Platform now serves over 100,000 active learners.'
      }
    ]
  },
  {
    name: 'CloudSync Technologies',
    valuation: 25000000,
    logo_url: 'https://via.placeholder.com/100?text=CST',
    news: [
      {
        title: 'Series B Funding Announced',
        date: '2025-10-28',
        content: '$10M Series B round to expand cloud infrastructure.'
      }
    ]
  },
  {
    name: 'FoodTech Delivery',
    valuation: 16000000,
    logo_url: 'https://via.placeholder.com/100?text=FTD',
    news: [
      {
        title: 'Acquired Competitor',
        date: '2025-10-25',
        content: 'Strategic acquisition to expand market presence.'
      }
    ]
  }
];

const investors = [
  {
    name: 'Sarah Johnson',
    company: 'Apex Ventures',
    duration: '5 years',
    gender: 'Female',
    email: 'sarah.johnson@apexventures.com'
  },
  {
    name: 'Michael Chen',
    company: 'Global Capital Partners',
    duration: '7 years',
    gender: 'Male',
    email: 'michael.chen@globalcp.com'
  },
  {
    name: 'Emily Rodriguez',
    company: 'Innovation Fund',
    duration: '3 years',
    gender: 'Female',
    email: 'emily.rodriguez@innovationfund.com'
  },
  {
    name: 'David Kim',
    company: 'Tech Investors Group',
    duration: '6 years',
    gender: 'Male',
    email: 'david.kim@techig.com'
  },
  {
    name: 'Jennifer Williams',
    company: 'Future Capital',
    duration: '4 years',
    gender: 'Female',
    email: 'jennifer.williams@futurecapital.com'
  },
  {
    name: 'Robert Taylor',
    company: 'Venture Growth Partners',
    duration: '8 years',
    gender: 'Male',
    email: 'robert.taylor@vgpartners.com'
  },
  {
    name: 'Lisa Anderson',
    company: 'Strategic Investments',
    duration: '5 years',
    gender: 'Female',
    email: 'lisa.anderson@strategicinv.com'
  },
  {
    name: 'James Martinez',
    company: 'Capital First',
    duration: '9 years',
    gender: 'Male',
    email: 'james.martinez@capitalfirst.com'
  },
  {
    name: 'Amanda Thompson',
    company: 'Growth Equity Fund',
    duration: '4 years',
    gender: 'Female',
    email: 'amanda.thompson@growthef.com'
  },
  {
    name: 'Christopher Lee',
    company: 'Prime Ventures',
    duration: '6 years',
    gender: 'Male',
    email: 'christopher.lee@primeventures.com'
  }
];

const documents = [
  {
    description: 'Q3 2025 Financial Report',
    category: 'Financial',
    type: 'pdf',
    size: '2.4 MB',
    date_uploaded: '2025-11-15',
    time_uploaded: '09:30 AM',
    file_url: '/documents/q3-2025-financial-report.pdf',
    tab: 'Reports'
  },
  {
    description: 'Investment Agreement - TechVision AI',
    category: 'Legal',
    type: 'docx',
    size: '1.8 MB',
    date_uploaded: '2025-11-14',
    time_uploaded: '02:15 PM',
    file_url: '/documents/investment-agreement-techvision.docx',
    tab: 'Contracts'
  },
  {
    description: 'Due Diligence Report - GreenEnergy',
    category: 'Research',
    type: 'pdf',
    size: '5.2 MB',
    date_uploaded: '2025-11-13',
    time_uploaded: '11:20 AM',
    file_url: '/documents/due-diligence-greenenergy.pdf',
    tab: 'Reports'
  },
  {
    description: 'Portfolio Performance Analysis Oct 2025',
    category: 'Analytics',
    type: 'xlsx',
    size: '3.1 MB',
    date_uploaded: '2025-11-12',
    time_uploaded: '04:45 PM',
    file_url: '/documents/portfolio-performance-oct-2025.xlsx',
    tab: 'Reports'
  },
  {
    description: 'Term Sheet - HealthTech Innovations',
    category: 'Legal',
    type: 'pdf',
    size: '890 KB',
    date_uploaded: '2025-11-11',
    time_uploaded: '10:00 AM',
    file_url: '/documents/term-sheet-healthtech.pdf',
    tab: 'Contracts'
  },
  {
    description: 'Market Research Report - FinTech Sector',
    category: 'Research',
    type: 'pdf',
    size: '4.7 MB',
    date_uploaded: '2025-11-10',
    time_uploaded: '03:30 PM',
    file_url: '/documents/market-research-fintech.pdf',
    tab: 'Reports'
  },
  {
    description: 'Board Meeting Minutes November 2025',
    category: 'Administrative',
    type: 'docx',
    size: '1.2 MB',
    date_uploaded: '2025-11-09',
    time_uploaded: '05:00 PM',
    file_url: '/documents/board-meeting-nov-2025.docx',
    tab: 'Minutes'
  },
  {
    description: 'Investor Pitch Deck - CloudSync',
    category: 'Presentation',
    type: 'pptx',
    size: '8.9 MB',
    date_uploaded: '2025-11-08',
    time_uploaded: '01:20 PM',
    file_url: '/documents/pitch-deck-cloudsync.pptx',
    tab: 'Presentations'
  },
  {
    description: 'Valuation Report - EduLearn Platform',
    category: 'Financial',
    type: 'pdf',
    size: '2.8 MB',
    date_uploaded: '2025-11-07',
    time_uploaded: '09:15 AM',
    file_url: '/documents/valuation-edulearn.pdf',
    tab: 'Reports'
  },
  {
    description: 'Partnership Agreement - FoodTech Delivery',
    category: 'Legal',
    type: 'docx',
    size: '2.1 MB',
    date_uploaded: '2025-11-06',
    time_uploaded: '11:45 AM',
    file_url: '/documents/partnership-foodtech.docx',
    tab: 'Contracts'
  },
  {
    description: 'Risk Assessment Report Q4 2025',
    category: 'Compliance',
    type: 'pdf',
    size: '3.5 MB',
    date_uploaded: '2025-11-05',
    time_uploaded: '02:30 PM',
    file_url: '/documents/risk-assessment-q4-2025.pdf',
    tab: 'Reports'
  },
  {
    description: 'Quarterly Portfolio Review',
    category: 'Analytics',
    type: 'xlsx',
    size: '4.2 MB',
    date_uploaded: '2025-11-04',
    time_uploaded: '10:30 AM',
    file_url: '/documents/quarterly-portfolio-review.xlsx',
    tab: 'Reports'
  }
];

async function populateData() {
  try {
    // Get user ID for documents (use first user in system)
    const { data: users, error: usersError } = await supabase
      .from('profiles')
      .select('id, email')
      .limit(1)
      .single();

    let userId = null;
    if (!usersError && users) {
      userId = users.id;
      console.log(`✅ Using user: ${users.email}\n`);
    } else {
      console.log('⚠️  No user found in profiles. Documents will be inserted without user_id.\n');
    }

    // 1. Insert Companies
    console.log('📊 Inserting companies...');
    const { data: insertedCompanies, error: companiesError } = await supabase
      .from('companies')
      .insert(companies)
      .select();

    if (companiesError) {
      console.error('❌ Error inserting companies:', companiesError.message);
      if (companiesError.code === '42501') {
        console.log('💡 RLS Policy Error: Please insert companies via Supabase Dashboard.');
      }
    } else {
      console.log(`✅ Inserted ${insertedCompanies.length} companies`);
    }

    // 2. Insert Investors
    console.log('\n👥 Inserting investors...');
    const { data: insertedInvestors, error: investorsError } = await supabase
      .from('investors')
      .insert(investors)
      .select();

    if (investorsError) {
      console.error('❌ Error inserting investors:', investorsError.message);
      if (investorsError.code === '42501') {
        console.log('💡 RLS Policy Error: Please insert investors via Supabase Dashboard.');
      }
    } else {
      console.log(`✅ Inserted ${insertedInvestors.length} investors`);
    }

    // 3. Insert Documents (with user_id if available)
    console.log('\n📄 Inserting documents...');
    const documentsWithUser = documents.map(doc => ({
      ...doc,
      ...(userId && { user_id: userId })
    }));

    const { data: insertedDocuments, error: documentsError } = await supabase
      .from('documents')
      .insert(documentsWithUser)
      .select();

    if (documentsError) {
      console.error('❌ Error inserting documents:', documentsError.message);
      if (documentsError.code === '42501') {
        console.log('💡 RLS Policy Error: Please insert documents via Supabase Dashboard.');
      }
    } else {
      console.log(`✅ Inserted ${insertedDocuments.length} documents`);
    }

    // 4. Insert Investments (if we have companies and investors)
    if (insertedCompanies && insertedInvestors && insertedCompanies.length > 0 && insertedInvestors.length > 0) {
      console.log('\n💰 Inserting investments...');
      
      const investments = [
        {
          investor_id: insertedInvestors[0].id,
          company_id: insertedCompanies[0].id,
          amount: 1500000,
          date: '2025-10-15',
          equity: 12.5
        },
        {
          investor_id: insertedInvestors[1].id,
          company_id: insertedCompanies[1].id,
          amount: 2200000,
          date: '2025-10-20',
          equity: 15.0
        },
        {
          investor_id: insertedInvestors[2].id,
          company_id: insertedCompanies[2].id,
          amount: 1850000,
          date: '2025-10-25',
          equity: 10.5
        },
        {
          investor_id: insertedInvestors[3].id,
          company_id: insertedCompanies[3].id,
          amount: 1200000,
          date: '2025-11-01',
          equity: 14.0
        },
        {
          investor_id: insertedInvestors[4].id,
          company_id: insertedCompanies[4].id,
          amount: 850000,
          date: '2025-11-05',
          equity: 11.0
        },
        {
          investor_id: insertedInvestors[5].id,
          company_id: insertedCompanies[5].id,
          amount: 2500000,
          date: '2025-11-08',
          equity: 13.5
        },
        {
          investor_id: insertedInvestors[6].id,
          company_id: insertedCompanies[6].id,
          amount: 1600000,
          date: '2025-11-10',
          equity: 12.0
        },
        {
          investor_id: insertedInvestors[7].id,
          company_id: insertedCompanies[0].id,
          amount: 1000000,
          date: '2025-11-12',
          equity: 8.5
        },
        {
          investor_id: insertedInvestors[8].id,
          company_id: insertedCompanies[1].id,
          amount: 1750000,
          date: '2025-11-13',
          equity: 10.0
        },
        {
          investor_id: insertedInvestors[9].id,
          company_id: insertedCompanies[2].id,
          amount: 1300000,
          date: '2025-11-15',
          equity: 9.5
        }
      ];

      const { data: insertedInvestments, error: investmentsError } = await supabase
        .from('investments')
        .insert(investments)
        .select();

      if (investmentsError) {
        console.error('❌ Error inserting investments:', investmentsError.message);
        if (investmentsError.code === '42501') {
          console.log('💡 RLS Policy Error: Please insert investments via Supabase Dashboard.');
        }
      } else {
        console.log(`✅ Inserted ${insertedInvestments.length} investments`);
      }
    }

    // Final count check
    console.log('\n📊 Final Database Counts:');
    const { count: companiesCount } = await supabase
      .from('companies')
      .select('*', { count: 'exact', head: true });
    console.log(`   Companies: ${companiesCount}`);

    const { count: investorsCount } = await supabase
      .from('investors')
      .select('*', { count: 'exact', head: true });
    console.log(`   Investors: ${investorsCount}`);

    const { count: documentsCount } = await supabase
      .from('documents')
      .select('*', { count: 'exact', head: true });
    console.log(`   Documents: ${documentsCount}`);

    const { count: investmentsCount } = await supabase
      .from('investments')
      .select('*', { count: 'exact', head: true });
    console.log(`   Investments: ${investmentsCount}`);

    console.log('\n✨ Database population complete!');

  } catch (error) {
    console.error('\n❌ Unexpected error:', error);
  }
}

populateData();
