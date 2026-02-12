import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function inspectDatabase() {
  console.log('\n╔════════════════════════════════════════════════════════════╗');
  console.log('║           DATABASE FULL INSPECTION                        ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');

  try {
    // 1. Get all auth users
    console.log('📊 STEP 1: Fetching all auth users...');
    const { data: { users }, error: usersError } = await supabase.auth.admin.listUsers();
    
    if (usersError) {
      console.log(`   ❌ Error: ${usersError.message}\n`);
      process.exit(1);
    }

    console.log(`   Total Auth Users: ${users.length}\n`);
    users.forEach((u, i) => {
      console.log(`   ${i + 1}. ${u.email}`);
      console.log(`      ID: ${u.id}`);
      console.log(`      Created: ${new Date(u.created_at).toLocaleString()}\n`);
    });

    // 2. Get all profiles
    console.log('📊 STEP 2: Fetching all profiles...');
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (profilesError) {
      console.log(`   ❌ Error: ${profilesError.message}\n`);
    } else {
      console.log(`   Total Profiles: ${profiles.length}\n`);
      profiles.forEach((p, i) => {
        console.log(`   ${i + 1}. ${p.email || 'No email'}`);
        console.log(`      ID: ${p.id}`);
        console.log(`      Name: ${p.name || 'No name'}`);
        console.log(`      Role: ${p.role || 'No role'}`);
        console.log(`      Must Change Password: ${p.must_change_password}`);
        console.log(`      Created: ${p.created_at ? new Date(p.created_at).toLocaleString() : 'Unknown'}\n`);
      });
    }

    // 3. Get all investors
    console.log('📊 STEP 3: Fetching all investors...');
    const { data: investors, error: investorsError } = await supabase
      .from('investors')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (investorsError) {
      console.log(`   ❌ Error: ${investorsError.message}\n`);
    } else {
      console.log(`   Total Investors: ${investors.length}\n`);
      investors.forEach((inv, i) => {
        console.log(`   ${i + 1}. ${inv.name}`);
        console.log(`      Email: ${inv.email}`);
        console.log(`      Profile ID: ${inv.profile_id || 'No profile_id'}`);
        console.log(`      Company: ${inv.company || 'No company'}`);
        console.log(`      Duration: ${inv.duration || 'No duration'}\n`);
      });
    }

    // 4. Find mismatches
    console.log('🔍 STEP 4: Finding data mismatches...\n');

    const profileIds = new Set(profiles.map(p => p.id));
    const authUserIds = new Set(users.map(u => u.id));
    const investorProfileIds = new Set(investors.map(i => i.profile_id).filter(Boolean));

    // Orphaned auth users (no profile)
    const orphanedAuthUsers = users.filter(u => !profileIds.has(u.id));
    if (orphanedAuthUsers.length > 0) {
      console.log(`   ⚠️  Found ${orphanedAuthUsers.length} ORPHANED AUTH USER(S) (no profile):`);
      orphanedAuthUsers.forEach(u => {
        console.log(`      - ${u.email} (ID: ${u.id})`);
      });
      console.log('');
    } else {
      console.log('   ✅ No orphaned auth users\n');
    }

    // Orphaned profiles (no auth user)
    const orphanedProfiles = profiles.filter(p => !authUserIds.has(p.id));
    if (orphanedProfiles.length > 0) {
      console.log(`   ⚠️  Found ${orphanedProfiles.length} ORPHANED PROFILE(S) (no auth user):`);
      orphanedProfiles.forEach(p => {
        console.log(`      - ${p.email} (ID: ${p.id})`);
      });
      console.log('');
    } else {
      console.log('   ✅ No orphaned profiles\n');
    }

    // Profiles without investors (excluding admins)
    const investorProfiles = profiles.filter(p => p.role === 'investor');
    const profilesWithoutInvestors = investorProfiles.filter(p => !investorProfileIds.has(p.id));
    if (profilesWithoutInvestors.length > 0) {
      console.log(`   ⚠️  Found ${profilesWithoutInvestors.length} INVESTOR PROFILE(S) without investor record:`);
      profilesWithoutInvestors.forEach(p => {
        console.log(`      - ${p.email} (ID: ${p.id})`);
      });
      console.log('');
    } else {
      console.log('   ✅ All investor profiles have investor records\n');
    }

    // 5. Cleanup recommendations
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║                 CLEANUP RECOMMENDATIONS                    ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    if (orphanedAuthUsers.length > 0) {
      console.log('   🔧 TO FIX ORPHANED AUTH USERS:');
      console.log('   Run this in Supabase SQL Editor:\n');
      console.log('   DELETE FROM auth.users WHERE id IN (');
      orphanedAuthUsers.forEach((u, i) => {
        console.log(`     '${u.id}'${i < orphanedAuthUsers.length - 1 ? ',' : ''}`);
      });
      console.log('   );\n');
    }

    if (orphanedProfiles.length > 0) {
      console.log('   🔧 TO FIX ORPHANED PROFILES:');
      console.log('   Run this in Supabase SQL Editor:\n');
      console.log('   DELETE FROM profiles WHERE id IN (');
      orphanedProfiles.forEach((p, i) => {
        console.log(`     '${p.id}'${i < orphanedProfiles.length - 1 ? ',' : ''}`);
      });
      console.log('   );\n');
    }

    if (profilesWithoutInvestors.length > 0) {
      console.log('   ⚠️  Investor profiles without investor records:');
      console.log('   These might be incomplete creations. Review manually.\n');
    }

    if (orphanedAuthUsers.length === 0 && orphanedProfiles.length === 0 && profilesWithoutInvestors.length === 0) {
      console.log('   ✅ Database is clean! No cleanup needed.\n');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  }

  process.exit(0);
}

inspectDatabase();
