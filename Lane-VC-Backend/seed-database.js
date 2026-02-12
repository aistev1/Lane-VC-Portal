import dotenv from 'dotenv';
import { supabase } from './config/database.js';

dotenv.config();

async function seedDatabase() {
  console.log('\n=== Seeding Database with Test Data ===\n');

  try {
    // Step 1: Create test users
    console.log('1. Creating test users...');
    
    const testUsers = [
      { email: 'admin@lanevc.com', password: 'admin123', role: 'admin', full_name: 'Admin User' },
      { email: 'investor@lanevc.com', password: 'investor123', role: 'investor', full_name: 'John Investor' },
      { email: 'company@lanevc.com', password: 'company123', role: 'company', full_name: 'Company Representative' }
    ];

    for (const user of testUsers) {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: user.email,
        password: user.password,
        options: {
          data: {
            full_name: user.full_name
          }
        }
      });

      if (authError) {
        console.log(`   ⚠️  User ${user.email} might already exist: ${authError.message}`);
        
        // Try to sign in to get the user ID
        const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
          email: user.email,
          password: user.password
        });
        
        if (signInData?.user) {
          console.log(`   ✅ Signed in as existing user: ${user.email}`);
          
          // Update/insert profile
          const { error: profileError } = await supabase
            .from('profiles')
            .upsert({
              id: signInData.user.id,
              full_name: user.full_name,
              role: user.role,
              email: user.email
            });
          
          if (!profileError) {
            console.log(`   ✅ Profile updated for: ${user.email}`);
          }
        }
      } else if (authData.user) {
        console.log(`   ✅ Created user: ${user.email}`);
        
        // Create profile
        const { error: profileError } = await supabase
          .from('profiles')
          .insert({
            id: authData.user.id,
            full_name: user.full_name,
            role: user.role,
            email: user.email
          });
        
        if (!profileError) {
          console.log(`   ✅ Profile created for: ${user.email}`);
        }
      }
    }

    // Step 2: Create test companies
    console.log('\n2. Creating test companies...');
    const companies = [
      { name: 'TechStart Inc', valuation: '$5M', logo_url: null, news: ['Series A funding completed', 'New AI product launch'] },
      { name: 'GreenEnergy Co', valuation: '$2M', logo_url: null, news: ['Seed round raised', 'Partnership with major utility'] },
      { name: 'HealthTech Solutions', valuation: '$15M', logo_url: null, news: ['Series B announced', 'FDA approval received'] }
    ];

    const { data: companiesData, error: companiesError } = await supabase
      .from('companies')
      .insert(companies)
      .select();

    if (companiesError) {
      console.log(`   ⚠️  Error creating companies: ${companiesError.message}`);
    } else {
      console.log(`   ✅ Created ${companiesData.length} companies`);
    }

    // Step 3: Create test investors
    console.log('\n3. Creating test investors...');
    const investors = [
      { name: 'John Smith', company: 'Capital Ventures', duration: '5 years', gender: 'Male', email: 'john@capitalventures.com' },
      { name: 'Sarah Johnson', company: 'Angel Investment Group', duration: '3 years', gender: 'Female', email: 'sarah@angelinvest.com' },
      { name: 'Michael Chen', company: 'Growth Equity Partners', duration: '7 years', gender: 'Male', email: 'michael@growthequity.com' }
    ];

    const { data: investorsData, error: investorsError } = await supabase
      .from('investors')
      .insert(investors)
      .select();

    if (investorsError) {
      console.log(`   ⚠️  Error creating investors: ${investorsError.message}`);
    } else {
      console.log(`   ✅ Created ${investorsData.length} investors`);
    }

    // Step 4: Create test documents
    console.log('\n4. Creating test documents...');
    const documents = [
      { description: 'Q4 Financial Report', category: 'Financial', type: 'PDF', size: '2.5 MB', date: '2024-01-15', time: '10:30 AM', file: '/documents/q4-report.pdf', tab: 'reports' },
      { description: 'Investment Proposal 2024', category: 'Business', type: 'PDF', size: '1.8 MB', date: '2024-01-10', time: '2:15 PM', file: '/documents/proposal.pdf', tab: 'proposals' },
      { description: 'Legal Agreement Draft', category: 'Legal', type: 'PDF', size: '3.2 MB', date: '2024-01-12', time: '4:45 PM', file: '/documents/legal-draft.pdf', tab: 'legal' },
      { description: 'Market Analysis Report', category: 'Research', type: 'XLSX', size: '5.1 MB', date: '2024-01-08', time: '9:00 AM', file: '/documents/market-analysis.xlsx', tab: 'reports' }
    ];

    const { data: documentsData, error: documentsError } = await supabase
      .from('documents')
      .insert(documents)
      .select();

    if (documentsError) {
      console.log(`   ⚠️  Error creating documents: ${documentsError.message}`);
    } else {
      console.log(`   ✅ Created ${documentsData.length} documents`);
    }

    console.log('\n=== Database Seeded Successfully! ===\n');
    console.log('Test Credentials:');
    console.log('  Admin:    admin@lanevc.com / admin123');
    console.log('  Investor: investor@lanevc.com / investor123');
    console.log('  Company:  company@lanevc.com / company123');
    console.log('');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
  }

  process.exit(0);
}

seedDatabase();
