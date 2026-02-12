import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

async function fixAdminRole() {
  console.log('\n=== Fixing Admin Role ===\n');
  
  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY
  );
  
  try {
    // Check current admin profile
    const { data: profile, error: fetchError } = await supabase
      .from('profiles')
      .select('*')
      .eq('email', 'admin@lanevc.com')
      .single();
    
    if (fetchError) {
      console.error('❌ Error fetching admin profile:', fetchError.message);
      
      // Try to create profile if it doesn't exist
      console.log('Attempting to create admin profile...');
      
      // First get the user ID from auth
      const { data: { users }, error: usersError } = await supabase.auth.admin.listUsers();
      
      if (usersError) {
        console.error('Cannot list users:', usersError.message);
        process.exit(1);
      }
      
      const adminUser = users.find(u => u.email === 'admin@lanevc.com');
      
      if (!adminUser) {
        console.error('❌ Admin user not found in auth.users');
        console.log('Please create the user first using the Supabase dashboard');
        process.exit(1);
      }
      
      // Create profile
      const { error: insertError } = await supabase
        .from('profiles')
        .insert({
          id: adminUser.id,
          email: 'admin@lanevc.com',
          role: 'admin',
          full_name: 'Admin User'
        });
      
      if (insertError) {
        console.error('❌ Error creating profile:', insertError.message);
        process.exit(1);
      }
      
      console.log('✅ Admin profile created with role: admin');
    } else {
      console.log('Current admin profile:', profile);
      
      if (profile.role !== 'admin') {
        console.log(`\n⚠️  Role is '${profile.role}', updating to 'admin'...`);
        
        const { error: updateError } = await supabase
          .from('profiles')
          .update({ role: 'admin' })
          .eq('id', profile.id);
        
        if (updateError) {
          console.error('❌ Error updating role:', updateError.message);
          process.exit(1);
        }
        
        console.log('✅ Role updated to: admin');
      } else {
        console.log('✅ Role is already set to: admin');
      }
    }
    
    // Verify
    const { data: verified, error: verifyError } = await supabase
      .from('profiles')
      .select('email, role, full_name')
      .eq('email', 'admin@lanevc.com')
      .single();
    
    if (verifyError) {
      console.error('❌ Verification failed:', verifyError.message);
    } else {
      console.log('\n✅ Final verification:');
      console.table([verified]);
    }
    
  } catch (err) {
    console.error('❌ Error:', err.message);
  }
  
  process.exit(0);
}

fixAdminRole();
