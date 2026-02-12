import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function fixDuplicateProfiles() {
  console.log('\n=== Fixing Duplicate Profile Issues ===\n');

  try {
    // 1. First, add the must_change_password column if it doesn't exist
    console.log('Step 1: Checking for must_change_password column...');
    const { data: testProfile, error: testError } = await supabase
      .from('profiles')
      .select('must_change_password')
      .limit(1)
      .single();

    if (testError && testError.code === 'PGRST116') {
      console.log('⚠ Column must_change_password does NOT exist.');
      console.log('\nYou MUST run this SQL in Supabase SQL Editor first:\n');
      console.log('----------------------------------------');
      console.log('ALTER TABLE profiles');
      console.log('ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN DEFAULT FALSE;\n');
      console.log('UPDATE profiles SET must_change_password = FALSE WHERE must_change_password IS NULL;');
      console.log('----------------------------------------\n');
    } else {
      console.log('✓ Column must_change_password exists\n');
    }

    // 2. Find auth users without profiles
    console.log('Step 2: Finding orphaned auth users...');
    const { data: { users }, error: usersError } = await supabase.auth.admin.listUsers();
    
    if (usersError) {
      console.error('Error fetching users:', usersError.message);
      process.exit(1);
    }

    console.log(`Found ${users.length} total auth users`);

    // Get all profiles
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('id, email');
    
    if (profilesError) {
      console.error('Error fetching profiles:', profilesError.message);
      process.exit(1);
    }

    const profileIds = new Set(profiles.map(p => p.id));
    const orphanedUsers = users.filter(u => !profileIds.has(u.id));

    console.log(`Found ${orphanedUsers.length} orphaned auth users (without profiles)\n`);

    if (orphanedUsers.length > 0) {
      console.log('Orphaned users:');
      orphanedUsers.forEach(u => {
        console.log(`  - ${u.email} (ID: ${u.id})`);
      });

      console.log('\n⚠ Options to fix:');
      console.log('1. Delete these orphaned auth users (recommended if they were failed creation attempts)');
      console.log('2. Create missing profiles for them\n');

      // For the specific user in the screenshot
      const owenUser = orphanedUsers.find(u => u.email === 'owenkaule.m.2018@gmail.com');
      if (owenUser) {
        console.log('✓ Found Owen K Muhereza\'s orphaned auth account');
        console.log('  Deleting this user so you can recreate...\n');
        
        const { error: deleteError } = await supabase.auth.admin.deleteUser(owenUser.id);
        if (deleteError) {
          console.error('  ✗ Error deleting user:', deleteError.message);
        } else {
          console.log('  ✓ Successfully deleted orphaned auth user');
          console.log('  → You can now create this investor again in the UI\n');
        }
      }

      // Ask about other orphaned users
      if (orphanedUsers.length > 1 || !owenUser) {
        console.log('To delete ALL orphaned users, uncomment the code below and run again:');
        console.log('/*');
        console.log('for (const user of orphanedUsers) {');
        console.log('  await supabase.auth.admin.deleteUser(user.id);');
        console.log('  console.log(`Deleted ${user.email}`);');
        console.log('}');
        console.log('*/');
      }
    } else {
      console.log('✓ No orphaned auth users found\n');
    }

    // 3. Find profiles without investors
    console.log('Step 3: Finding profiles without investor records...');
    const { data: investors, error: investorsError } = await supabase
      .from('investors')
      .select('profile_id');
    
    if (investorsError) {
      console.error('Error fetching investors:', investorsError.message);
    } else {
      const investorProfileIds = new Set(investors.map(i => i.profile_id));
      const investorProfiles = profiles.filter(p => p.email && !p.email.includes('admin'));
      const profilesWithoutInvestors = investorProfiles.filter(p => !investorProfileIds.has(p.id));

      console.log(`Found ${profilesWithoutInvestors.length} investor profiles without investor records\n`);
      
      if (profilesWithoutInvestors.length > 0) {
        console.log('Profiles without investors:');
        profilesWithoutInvestors.forEach(p => {
          console.log(`  - ${p.email} (ID: ${p.id})`);
        });
      }
    }

  } catch (error) {
    console.error('Error:', error.message);
  }

  console.log('\n=== Analysis Complete ===\n');
  process.exit(0);
}

fixDuplicateProfiles();
