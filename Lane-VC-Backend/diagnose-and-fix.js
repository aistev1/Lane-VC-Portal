import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function diagnoseAndFix() {
  console.log('\n╔════════════════════════════════════════════════════════════╗');
  console.log('║     INVESTOR CREATION ISSUE - DIAGNOSIS & FIX             ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');

  let issuesFound = 0;

  // STEP 1: Check must_change_password column
  console.log('📋 STEP 1: Checking must_change_password column...');
  try {
    const { data: testData, error: colError } = await supabase
      .from('profiles')
      .select('must_change_password')
      .limit(1)
      .single();

    if (colError && (colError.code === 'PGRST116' || colError.message.includes('column') || colError.code === '42703')) {
      console.log('   ❌ ISSUE FOUND: must_change_password column DOES NOT EXIST\n');
      issuesFound++;
      console.log('   💡 FIX: Run this in Supabase SQL Editor:');
      console.log('   ─────────────────────────────────────────');
      console.log('   ALTER TABLE profiles');
      console.log('   ADD COLUMN must_change_password BOOLEAN DEFAULT FALSE;');
      console.log('   ─────────────────────────────────────────\n');
    } else {
      console.log('   ✅ Column exists\n');
    }
  } catch (error) {
    if (error.message.includes('column') || error.code === '42703') {
      console.log('   ❌ ISSUE FOUND: must_change_password column DOES NOT EXIST\n');
      issuesFound++;
      console.log('   💡 FIX: Run complete-fix.sql in Supabase SQL Editor\n');
    } else {
      console.log(`   ⚠️  Error checking column: ${error.message}\n`);
    }
  }

  // STEP 2: Find orphaned auth users
  console.log('📋 STEP 2: Checking for orphaned auth users...');
  try {
    const { data: { users }, error: usersError } = await supabase.auth.admin.listUsers();
    
    if (usersError) {
      console.log(`   ⚠️  Error fetching users: ${usersError.message}\n`);
    } else {
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id');
      
      const profileIds = new Set((profiles || []).map(p => p.id));
      const orphanedUsers = users.filter(u => !profileIds.has(u.id));

      if (orphanedUsers.length > 0) {
        console.log(`   ❌ ISSUE FOUND: ${orphanedUsers.length} orphaned auth user(s)\n`);
        issuesFound++;
        
        console.log('   Orphaned Users (these will prevent creation):');
        orphanedUsers.forEach((u, i) => {
          console.log(`   ${i + 1}. ${u.email}`);
          console.log(`      ID: ${u.id}`);
          console.log(`      Created: ${new Date(u.created_at).toLocaleString()}\n`);
        });

        console.log('   💡 FIX: Deleting these orphaned users now...');
        let deleteCount = 0;
        for (const user of orphanedUsers) {
          const { error: delError } = await supabase.auth.admin.deleteUser(user.id);
          if (!delError) {
            console.log(`      ✓ Deleted: ${user.email}`);
            deleteCount++;
          } else {
            console.log(`      ✗ Failed to delete ${user.email}: ${delError.message}`);
          }
        }
        console.log(`   \n   ✅ Deleted ${deleteCount}/${orphanedUsers.length} orphaned users\n`);
      } else {
        console.log('   ✅ No orphaned users found\n');
      }
    }
  } catch (error) {
    console.log(`   ⚠️  Error: ${error.message}\n`);
  }

  // STEP 3: Check current state
  console.log('📋 STEP 3: Checking current database state...');
  try {
    const { data: { users } } = await supabase.auth.admin.listUsers();
    const { data: profiles } = await supabase.from('profiles').select('id, email, role');
    const { data: investors } = await supabase.from('investors').select('id, name, email');

    console.log(`   📊 Auth Users: ${users?.length || 0}`);
    console.log(`   📊 Profiles: ${profiles?.length || 0}`);
    console.log(`   📊 Investors: ${investors?.length || 0}\n`);

    if (users?.length !== profiles?.length) {
      console.log(`   ⚠️  WARNING: Mismatch between auth users and profiles!`);
      console.log(`   This usually means orphaned users exist.\n`);
    }
  } catch (error) {
    console.log(`   ⚠️  Error: ${error.message}\n`);
  }

  // STEP 4: Summary
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║                        SUMMARY                             ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');

  if (issuesFound === 0) {
    console.log('   🎉 NO ISSUES FOUND!');
    console.log('   \n   Your database should be ready for investor creation.');
    console.log('   If you still get errors, check:');
    console.log('   1. Backend server is running (port 3000)');
    console.log('   2. Frontend dev server restarted');
    console.log('   3. No browser cache issues (hard refresh: Ctrl+Shift+R)\n');
  } else {
    console.log(`   Found ${issuesFound} issue(s).`);
    console.log('   \n   NEXT STEPS:');
    console.log('   1. If must_change_password column is missing:');
    console.log('      → Open complete-fix.sql');
    console.log('      → Run it in Supabase SQL Editor');
    console.log('   \n   2. Refresh your browser (Ctrl+Shift+R)');
    console.log('   3. Try creating the investor again\n');
  }

  process.exit(0);
}

diagnoseAndFix();
