import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

async function makeCurrentUserAdmin() {
  console.log('\n=== Making Current User Admin ===\n');
  console.log('This will give admin role to the user you\'re currently logged in with.');
  console.log('');
  
  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY
  );
  
  try {
    // Get all users from profiles table
    const { data: profiles, error } = await supabase
      .from('profiles')
      .select('*')
      .limit(10);
    
    if (error) {
      console.error('❌ Error fetching profiles:', error.message);
      
      console.log('\n📝 Manual fix: Run this SQL in Supabase Dashboard → SQL Editor:');
      console.log(`
-- First, find your user ID
SELECT id, email FROM auth.users;

-- Then, create or update profile with admin role
-- Replace YOUR_USER_ID_HERE with the actual ID from above
INSERT INTO profiles (id, email, role, name)
VALUES ('YOUR_USER_ID_HERE', 'admin@lanevc.com', 'admin', 'Admin User')
ON CONFLICT (id) DO UPDATE SET role = 'admin';
      `);
      process.exit(1);
    }
    
    console.log(`Found ${profiles.length} users in profiles table:\n`);
    
    if (profiles.length === 0) {
      console.log('⚠️  No profiles found. You need to:');
      console.log('   1. Log in to the application first');
      console.log('   2. Then run this script again');
      console.log('\n   OR');
      console.log('\n   Create admin user manually in Supabase Dashboard:');
      console.log('   → Authentication → Users → Add User');
      console.log('   → Email: admin@lanevc.com, Password: admin123');
      process.exit(1);
    }
    
    // Show all profiles
    profiles.forEach((p, index) => {
      console.log(`${index + 1}. ${p.email || 'No email'} (Role: ${p.role || 'none'})`);
    });
    
    console.log('\n📝 Manual SQL to make a user admin:');
    console.log('\nCopy and run this in Supabase Dashboard → SQL Editor:\n');
    
    profiles.forEach((p, index) => {
      const email = p.email || 'unknown';
      console.log(`-- Make ${email} an admin:`);
      console.log(`UPDATE profiles SET role = 'admin' WHERE id = '${p.id}';\n`);
    });
    
    console.log('\n✅ After running the SQL:');
    console.log('   1. Refresh your browser');
    console.log('   2. Log out and log back in');
    console.log('   3. Admin features will work!');
    
  } catch (err) {
    console.error('\n❌ Error:', err.message);
  }
  
  process.exit(0);
}

makeCurrentUserAdmin();
