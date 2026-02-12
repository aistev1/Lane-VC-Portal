import dotenv from 'dotenv';
import { supabase } from './config/database.js';

dotenv.config();

async function checkUsers() {
  try {
    console.log('\n=== Checking Database Users ===\n');
    
    // Check profiles
    const { data: profiles, error: profileError } = await supabase
      .from('profiles')
      .select('email, role, full_name')
      .limit(20);
    
    if (profileError) {
      console.error('❌ Error fetching profiles:', profileError.message);
    } else {
      console.log(`✅ Found ${profiles.length} users in profiles table:`);
      console.table(profiles);
    }
    
    // Try to create admin user if doesn't exist
    const adminEmail = 'admin@lanevc.com';
    const adminExists = profiles?.some(p => p.email === adminEmail);
    
    if (!adminExists) {
      console.log(`\n⚠️  Admin user ${adminEmail} not found. Creating...`);
      
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: adminEmail,
        password: 'admin123',
        options: {
          data: {
            full_name: 'Admin User'
          }
        }
      });
      
      if (authError) {
        console.error('❌ Error creating admin user:', authError.message);
      } else {
        console.log('✅ Admin user created successfully!');
        
        // Create profile
        if (authData.user) {
          const { error: profileInsertError } = await supabase
            .from('profiles')
            .upsert({
              id: authData.user.id,
              email: adminEmail,
              role: 'admin',
              full_name: 'Admin User'
            });
          
          if (profileInsertError) {
            console.error('❌ Error creating profile:', profileInsertError.message);
          } else {
            console.log('✅ Admin profile created!');
          }
        }
      }
    } else {
      console.log(`\n✅ Admin user ${adminEmail} already exists`);
    }
    
  } catch (err) {
    console.error('❌ Error:', err.message);
  }
  
  process.exit(0);
}

checkUsers();
