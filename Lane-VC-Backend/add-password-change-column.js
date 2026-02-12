import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function addPasswordChangeColumn() {
  console.log('\n=== Adding must_change_password Column to Profiles Table ===\n');

  try {
    // First, check if column already exists by querying a profile
    const { data: testProfile, error: testError } = await supabase
      .from('profiles')
      .select('must_change_password')
      .limit(1)
      .single();

    if (!testError || testError.code !== 'PGRST116') {
      // Column exists or there's a different error
      console.log('✓ Column must_change_password already exists in profiles table');
      
      // Check if any profiles have the column set
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, email, must_change_password');
      
      if (profiles) {
        console.log(`\nFound ${profiles.length} profiles:`);
        profiles.forEach(p => {
          console.log(`  - ${p.email}: must_change_password = ${p.must_change_password !== null ? p.must_change_password : 'null'}`);
        });
      }
      
      process.exit(0);
      return;
    }

    // Column doesn't exist, we need to add it using SQL
    console.log('Column does not exist. Adding it now...\n');
    console.log('Please run this SQL command in your Supabase SQL Editor:\n');
    console.log('----------------------------------------');
    console.log('ALTER TABLE profiles');
    console.log('ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN DEFAULT FALSE;');
    console.log('');
    console.log('-- Update existing profiles to not require password change');
    console.log('UPDATE profiles SET must_change_password = FALSE WHERE must_change_password IS NULL;');
    console.log('----------------------------------------\n');
    
    console.log('After running the SQL command, run this script again to verify.');
    
  } catch (error) {
    console.error('Error:', error.message);
  }

  process.exit(0);
}

addPasswordChangeColumn();
