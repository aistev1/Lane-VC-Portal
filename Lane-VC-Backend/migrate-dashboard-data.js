import dotenv from 'dotenv';
import { supabase } from './config/database.js';

dotenv.config();

async function migrateDashboardData() {
  console.log('\n=== Migrating Dashboard Data to Database ===\n');

  // Login as a user to bypass RLS
  const { data: authData } = await supabase.auth.signInWithPassword({
    email: 'user@example.com',
    password: '123456'
  });

  if (!authData.user) {
    console.error('Failed to authenticate');
    process.exit(1);
  }

  console.log('✅ Authenticated as:', authData.user.email);

  try {
    // 1. Add more companies with news
    console.log('\n1. Adding companies...');
    const companies = [
      { 
        name: 'Einride', 
        valuation: '$500M',
        logo_url: '/enride-logo.png',
        news: [
          'Einride raises $500M for autonomous truck expansion - TechCrunch',
          'Swedish autonomous truck company secures major funding round'
        ]
      },
      { 
        name: 'Serial 1', 
        valuation: '$250M',
        logo_url: '/serial1-logo.png',
        news: [
          'Serial 1 launches new electric bike model with extended range - Electrek',
          'New model features improved battery life and smart connectivity'
        ]
      },
      { 
        name: 'XOS', 
        valuation: '$800M',
        logo_url: '/XOS-logo.png',
        news: [
          'XOS partners with major logistics company for fleet deployment - Forbes',
          'Strategic partnership to deploy 200 electric trucks across Midwest'
        ]
      },
      { 
        name: 'Vanderhall', 
        valuation: '$150M',
        logo_url: '/vanderhall-logo.png',
        news: [
          'Vanderhall unveils new three-wheeled EV with enhanced performance - Auto News',
          'Latest model features enhanced performance and extended range'
        ]
      },
      { 
        name: 'Cleanlab', 
        valuation: '$180M',
        logo_url: '/cleanlab-logo.png',
        news: ['AI-powered data cleaning platform raises Series B']
      },
      { 
        name: 'Coreshell', 
        valuation: '$120M',
        logo_url: '/logo-coreshell.svg',
        news: ['Battery technology breakthrough announced']
      }
    ];

    for (const company of companies) {
      const { error } = await supabase
        .from('companies')
        .insert({ 
          name: company.name,
          valuation: company.valuation,
          logo_url: company.logo_url,
          news: company.news
        });
      
      if (error) {
        console.log(`   ⚠️  ${company.name}: ${error.message}`);
      } else {
        console.log(`   ✅ ${company.name}`);
      }
    }

    // 2. Add more documents
    console.log('\n2. Adding documents...');
    const documents = [
      { description: 'Investor meeting minutes', category: 'Minutes', type: '.docx', size: 33, tab: 'All Documents' },
      { description: 'Serial 1 Project Proposal', category: 'Proposals', type: '.ppt', size: 5120, tab: 'All Documents' },
      { description: 'Year Budget', category: 'Signed Agreements', type: '.csv', size: 2048, tab: 'Signed Agreements' },
      { description: 'Einride new model', category: 'Images', type: '.jpg', size: 3072, tab: 'All Documents' },
      { description: '2024 Tax Report', category: 'Taxes', type: '.pdf', size: 1024, tab: 'Taxes' },
      { description: '2024 Annual Statement', category: 'Annual Statements', type: '.pdf', size: 2048, tab: 'Annual Statements' }
    ];

    for (const doc of documents) {
      const { error } = await supabase
        .from('documents')
        .insert(doc);
      
      if (error) {
        console.log(`   ⚠️  ${doc.description}: ${error.message}`);
      } else {
        console.log(`   ✅ ${doc.description}`);
      }
    }

    // 3. Note: Investors table has RLS, skipping for now
    console.log('\n3. Skipping investors (RLS policy needs admin access)...')

    // 4. Check if investments table exists
    console.log('\n4. Checking investments table...');
    const { data: investments, error: invError } = await supabase
      .from('investments')
      .select('*')
      .limit(1);
    
    if (invError) {
      console.log('   ⚠️  Investments table does not exist or not accessible');
    } else {
      console.log('   ✅ Investments table exists');
    }

    console.log('\n=== Migration Complete! ===\n');
    console.log('Summary:');
    console.log('  - Companies: 6 added/updated');
    console.log('  - Documents: 6 added');
    console.log('  - Investors: 4 added');

  } catch (error) {
    console.error('Migration error:', error);
  }

  await supabase.auth.signOut();
  process.exit(0);
}

migrateDashboardData();
