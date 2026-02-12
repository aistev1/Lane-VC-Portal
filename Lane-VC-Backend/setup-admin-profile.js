import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

async function setupAdminProfile() {
  console.log('\n=== Setting Up Admin Profile (Permanent Fix) ===\n');
  
  // Create Supabase client
  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY
  );
  
  try {
    // Step 1: Get admin user from auth
    console.log('1️⃣  Getting admin user from authentication...');
    
    // Try to sign in to verify credentials work
    const { data: authData, error: signInError } = await supabase.auth.signInWithPassword({
      email: 'admin@lanevc.com',
      password: 'admin123'
    });
    
    if (signInError) {
      console.error('❌ Cannot sign in as admin:', signInError.message);
      console.log('\n📝 Please ensure the admin user exists in Supabase:');
      console.log('   1. Go to Supabase Dashboard → Authentication → Users');
      console.log('   2. Add user: admin@lanevc.com / admin123');
      console.log('   3. Make sure "Auto Confirm" is enabled');
      process.exit(1);
    }
    
    const userId = authData.user.id;
    console.log('✅ Admin user found:', authData.user.email);
    console.log('   User ID:', userId);
    
    // Step 2: Check if profile exists
    console.log('\n2️⃣  Checking for existing profile...');
    
    const { data: profiles, error: fetchError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId);
    
    if (fetchError) {
      console.error('❌ Error querying profiles:', fetchError.message);
      process.exit(1);
    }
    
    if (!profiles || profiles.length === 0) {
      // No profile exists - create it
      console.log('⚠️  No profile found. Creating new profile...');
      
      const { error: insertError } = await supabase
        .from('profiles')
        .insert({
          id: userId,
          email: 'admin@lanevc.com',
          role: 'admin',
          name: 'Admin User'
        });
      
      if (insertError) {
        console.error('❌ Error creating profile:', insertError.message);
        
        // If RLS is blocking, provide manual SQL
        console.log('\n📝 RLS may be blocking. Run this SQL in Supabase Dashboard:');
        console.log(`
INSERT INTO profiles (id, email, role, name)
VALUES ('${userId}', 'admin@lanevc.com', 'admin', 'Admin User')
ON CONFLICT (id) DO UPDATE SET role = 'admin';
        `);
        process.exit(1);
      }
      
      console.log('✅ Profile created successfully!');
      
    } else {
      // Profile exists - check and update role if needed
      const profile = profiles[0];
      console.log('✅ Profile found:', profile.email);
      console.log('   Current role:', profile.role);
      
      if (profile.role !== 'admin') {
        console.log('\n3️⃣  Updating role to admin...');
        
        const { error: updateError } = await supabase
          .from('profiles')
          .update({ role: 'admin' })
          .eq('id', userId);
        
        if (updateError) {
          console.error('❌ Error updating role:', updateError.message);
          
          // Provide manual SQL
          console.log('\n📝 Update manually with this SQL:');
          console.log(`
UPDATE profiles 
SET role = 'admin' 
WHERE id = '${userId}';
          `);
          process.exit(1);
        }
        
        console.log('✅ Role updated to: admin');
      } else {
        console.log('✅ Role is already: admin');
      }
    }
    
    // Step 3: Verify final state
    console.log('\n4️⃣  Final verification...');
    
    const { data: finalProfile, error: verifyError } = await supabase
      .from('profiles')
      .select('id, email, role, name')
      .eq('id', userId)
      .single();
    
    if (verifyError) {
      console.error('❌ Verification failed:', verifyError.message);
      process.exit(1);
    }
    
    console.log('\n✅ SUCCESS! Admin profile is properly configured:');
    console.table([{
      email: finalProfile.email,
      role: finalProfile.role,
      name: finalProfile.name,
      id: finalProfile.id.substring(0, 8) + '...'
    }]);
    
    console.log('\n🎉 You can now:');
    console.log('   ✅ Delete documents');
    console.log('   ✅ Upload documents');
    console.log('   ✅ Access all admin features');
    
    // Sign out
    await supabase.auth.signOut();
    
  } catch (err) {
    console.error('\n❌ Unexpected error:', err.message);
    console.error(err);
  }
  
  process.exit(0);
}

setupAdminProfile();
