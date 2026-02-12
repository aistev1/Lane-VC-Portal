import dotenv from 'dotenv';
import { supabase } from './config/database.js';

dotenv.config();

async function updateValuations() {
  console.log('\n=== Updating Company Valuations ===\n');

  // Login as admin
  const { data: authData } = await supabase.auth.signInWithPassword({
    email: 'admin@example.com',
    password: 'admin123'
  });

  if (!authData.user) {
    console.error('Failed to authenticate');
    process.exit(1);
  }

  console.log('✅ Authenticated as:', authData.user.email, '\n');

  // Update valuations to numeric format (millions)
  const updates = [
    { name: 'Einride', valuation: 500 },  // $500M
    { name: 'XOS', valuation: 800 },      // $800M
    { name: 'Searial 1', valuation: 250 } // $250M
  ];

  for (const update of updates) {
    const { data, error } = await supabase
      .from('companies')
      .update({ valuation: update.valuation })
      .eq('name', update.name)
      .select();

    if (error) {
      console.error(`❌ Failed to update ${update.name}:`, error.message);
    } else {
      console.log(`✅ Updated ${update.name} valuation to $${update.valuation}M`);
    }
  }

  // Verify updates
  console.log('\n📊 Current company valuations:');
  const { data: companies } = await supabase
    .from('companies')
    .select('name, valuation')
    .order('name');

  companies.forEach(c => {
    console.log(`   ${c.name}: $${c.valuation}M`);
  });

  await supabase.auth.signOut();
  console.log('\n✅ Complete!\n');
}

updateValuations().catch(console.error);
