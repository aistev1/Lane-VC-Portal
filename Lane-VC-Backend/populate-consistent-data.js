import dotenv from 'dotenv';
import { supabase } from './config/database.js';

dotenv.config();

async function populateConsistentData() {
  console.log('\n=== Populating Consistent Database ===\n');

  // Login as user
  const { data: authData } = await supabase.auth.signInWithPassword({
    email: 'user@example.com',
    password: '123456'
  });

  if (!authData.user) {
    console.error('Failed to authenticate');
    process.exit(1);
  }

  const userId = authData.user.id;
  console.log('✅ Authenticated as:', authData.user.email);
  console.log('   User ID:', userId, '\n');

  try {
    // 1. Update existing companies with proper valuations and news
    console.log('1. Updating companies...');
    const companyUpdates = [
      { 
        name: 'Einride',
        valuation: '$500M',
        logo_url: '/enride-logo.png',
        news: [
          'Raises $500M for autonomous truck expansion',
          'Secures major funding round for fleet expansion',
          'Partnership with European logistics companies'
        ],
        description: 'Swedish autonomous electric truck company'
      },
      { 
        name: 'XOS',
        valuation: '$800M',
        logo_url: '/XOS-logo.png',
        news: [
          'Partners with major logistics company for fleet deployment',
          'Deploys 200 electric trucks across the Midwest',
          'Reduces carbon emissions by 45,000 tons annually'
        ],
        description: 'Electric commercial vehicle manufacturer'
      },
      { 
        name: 'Searial 1',
        valuation: '$250M',
        logo_url: '/serial1-logo.png',
        news: [
          'Launches new electric bike model with extended range',
          'Improved battery life and smart connectivity',
          'Enhanced safety features for urban commuters'
        ],
        description: 'Electric bicycle manufacturer'
      }
    ];

    for (const company of companyUpdates) {
      const { error } = await supabase
        .from('companies')
        .update({
          valuation: company.valuation,
          logo_url: company.logo_url,
          news: company.news,
          description: company.description
        })
        .eq('name', company.name);
      
      if (error) {
        console.log(`   ⚠️  ${company.name}: ${error.message}`);
      } else {
        console.log(`   ✅ Updated ${company.name}`);
      }
    }

    // 2. Add more companies
    console.log('\n2. Adding new companies...');
    const newCompanies = [
      {
        name: 'Vanderhall',
        valuation: '$150M',
        logo_url: '/vanderhall-logo.png',
        news: [
          'Unveils new three-wheeled EV with enhanced performance',
          'Extended range and advanced driver assistance systems'
        ],
        description: 'Three-wheeled electric vehicle manufacturer',
        user_id: userId
      },
      {
        name: 'Cleanlab',
        valuation: '$180M',
        logo_url: '/cleanlab-logo.png',
        news: ['AI-powered data cleaning platform raises Series B'],
        description: 'AI data quality platform',
        user_id: userId
      },
      {
        name: 'Coreshell',
        valuation: '$120M',
        logo_url: '/logo-coreshell.svg',
        news: ['Battery technology breakthrough announced'],
        description: 'Advanced battery technology company',
        user_id: userId
      }
    ];

    for (const company of newCompanies) {
      const { error } = await supabase
        .from('companies')
        .insert(company);
      
      if (error) {
        if (error.message.includes('duplicate') || error.message.includes('already exists')) {
          console.log(`   ⚠️  ${company.name}: Already exists`);
        } else {
          console.log(`   ⚠️  ${company.name}: ${error.message}`);
        }
      } else {
        console.log(`   ✅ Added ${company.name}`);
      }
    }

    // 3. Add more documents with proper schema
    console.log('\n3. Adding documents...');
    const newDocuments = [
      {
        user_id: userId,
        description: 'Q4 2024 Financial Report',
        category: 'Financial Reports',
        type: '.pdf',
        size: 2500,
        file_url: '/documents/q4-2024-report.pdf',
        date_uploaded: '2025-01-15',
        time_uploaded: '10:30 AM',
        tab: 'All Documents'
      },
      {
        user_id: userId,
        description: 'Investor Meeting Minutes',
        category: 'Minutes',
        type: '.docx',
        size: 350,
        file_url: '/documents/meeting-minutes.docx',
        date_uploaded: '2025-01-20',
        time_uploaded: '02:15 PM',
        tab: 'All Documents'
      },
      {
        user_id: userId,
        description: 'Serial 1 Partnership Proposal',
        category: 'Proposals',
        type: '.pptx',
        size: 5120,
        file_url: '/documents/serial1-proposal.pptx',
        date_uploaded: '2025-01-25',
        time_uploaded: '11:00 AM',
        tab: 'All Documents'
      },
      {
        user_id: userId,
        description: '2024 Annual Budget',
        category: 'Financial Reports',
        type: '.xlsx',
        size: 1800,
        file_url: '/documents/budget-2024.xlsx',
        date_uploaded: '2025-01-10',
        time_uploaded: '09:00 AM',
        tab: 'Signed Agreements'
      },
      {
        user_id: userId,
        description: '2024 Tax Filing Documents',
        category: 'Taxes',
        type: '.pdf',
        size: 1200,
        file_url: '/documents/tax-2024.pdf',
        date_uploaded: '2025-01-08',
        time_uploaded: '03:45 PM',
        tab: 'Taxes'
      }
    ];

    for (const doc of newDocuments) {
      const { error } = await supabase
        .from('documents')
        .insert(doc);
      
      if (error) {
        console.log(`   ⚠️  ${doc.description}: ${error.message}`);
      } else {
        console.log(`   ✅ Added ${doc.description}`);
      }
    }

    // 4. Add admin profile if doesn't exist
    console.log('\n4. Checking admin profile...');
    const { data: adminAuth } = await supabase.auth.signInWithPassword({
      email: 'admin@example.com',
      password: 'admin123'
    });

    if (adminAuth?.user) {
      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', adminAuth.user.id)
        .single();

      if (!existingProfile) {
        const { error } = await supabase
          .from('profiles')
          .insert({
            id: adminAuth.user.id,
            name: 'Charlene Reed',
            email: 'admin@example.com',
            role: 'admin',
            avatar_url: 'https://i.pravatar.cc/150?u=charlene'
          });
        
        if (error) {
          console.log(`   ⚠️  Admin profile: ${error.message}`);
        } else {
          console.log('   ✅ Created admin profile');
        }
      } else {
        // Update admin profile
        const { error } = await supabase
          .from('profiles')
          .update({
            name: 'Charlene Reed',
            role: 'admin',
            avatar_url: 'https://i.pravatar.cc/150?u=charlene'
          })
          .eq('id', adminAuth.user.id);
        
        if (!error) {
          console.log('   ✅ Updated admin profile');
        }
      }
    }

    // Sign back as regular user
    await supabase.auth.signInWithPassword({
      email: 'user@example.com',
      password: '123456'
    });

    console.log('\n=== Data Population Complete! ===\n');
    
    // Final audit
    const { data: finalDocs } = await supabase.from('documents').select('*');
    const { data: finalCompanies } = await supabase.from('companies').select('*');
    
    console.log('📊 Final Counts:');
    console.log(`   Documents: ${finalDocs?.length || 0}`);
    console.log(`   Companies: ${finalCompanies?.length || 0}`);
    console.log('');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }

  await supabase.auth.signOut();
  process.exit(0);
}

populateConsistentData();
