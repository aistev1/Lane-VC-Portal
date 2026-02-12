import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY
);

async function quickPopulate() {
  try {
    // Companies
    const { data: companies, error: compError } = await supabase
      .from('companies')
      .insert([
        { name: 'TechVision AI', valuation: 15000000, logo_url: 'https://via.placeholder.com/100?text=TV' },
        { name: 'GreenEnergy Solutions', valuation: 22000000, logo_url: 'https://via.placeholder.com/100?text=GES' },
        { name: 'HealthTech Innovations', valuation: 18500000, logo_url: 'https://via.placeholder.com/100?text=HTI' }
      ])
      .select();

    if (compError) console.error('Companies error:', compError);
    else console.log('✅ Companies inserted:', companies.length);

    // Investors
    const { data: investors, error: invError } = await supabase
      .from('investors')
      .insert([
        { name: 'Sarah Johnson', company: 'Apex Ventures', duration: '5 years', gender: 'Female', email: 'sarah.johnson@apexventures.com' },
        { name: 'Michael Chen', company: 'Global Capital Partners', duration: '7 years', gender: 'Male', email: 'michael.chen@globalcp.com' },
        { name: 'Emily Rodriguez', company: 'Innovation Fund', duration: '3 years', gender: 'Female', email: 'emily.rodriguez@innovationfund.com' }
      ])
      .select();

    if (invError) console.error('Investors error:', invError);
    else console.log('✅ Investors inserted:', investors.length);

    console.log('✨ Quick populate complete!');
  } catch (error) {
    console.error('Error:', error);
  }
}

quickPopulate();