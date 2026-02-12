import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function fixInvestorProfiles() {
  console.log('Fixing investor profile_id links...\n');
  
  try {
    // Get all investors
    const { data: investors, error: invError } = await supabase
      .from('investors')
      .select('id, email, profile_id');
    
    if (invError) throw invError;
    
    console.log(`Found ${investors.length} investors`);
    
    for (const investor of investors) {
      if (investor.profile_id) {
        console.log(`✓ ${investor.email} already has profile_id: ${investor.profile_id}`);
        continue;
      }
      
      // Find matching profile by email
      const { data: profile, error: profError } = await supabase
        .from('profiles')
        .select('id, role')
        .eq('email', investor.email)
        .maybeSingle();
      
      if (profError) {
        console.error(`✗ Error finding profile for ${investor.email}:`, profError.message);
        continue;
      }
      
      if (!profile) {
        console.log(`⚠ No profile found for ${investor.email}`);
        continue;
      }
      
      // Update investor with profile_id
      const { error: updateError } = await supabase
        .from('investors')
        .update({ profile_id: profile.id })
        .eq('id', investor.id);
      
      if (updateError) {
        console.error(`✗ Failed to update ${investor.email}:`, updateError.message);
      } else {
        console.log(`✓ Updated ${investor.email} with profile_id: ${profile.id} (role: ${profile.role})`);
      }
    }
    
    console.log('\nDone!');
  } catch (err) {
    console.error('Error:', err);
  }
  
  process.exit(0);
}

fixInvestorProfiles();
