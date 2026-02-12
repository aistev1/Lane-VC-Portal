import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY
);

// Helper function to normalize duration to years format
const normalizeDuration = (duration) => {
  if (!duration) return duration;
  
  // Check if it's "Until <date>" format
  if (duration.startsWith('Until ')) {
    const dateStr = duration.replace('Until ', '');
    try {
      const endDate = new Date(dateStr);
      const now = new Date();
      
      // Calculate years difference
      const yearsDiff = (endDate - now) / (1000 * 60 * 60 * 24 * 365.25);
      const years = Math.max(0, Math.round(yearsDiff * 10) / 10); // Round to 1 decimal
      
      return `${years} years`;
    } catch (error) {
      return duration; // Return original if date parsing fails
    }
  }
  
  // Check if it's in months format
  const monthsMatch = duration.match(/^(\d+)\s+months?$/i);
  if (monthsMatch) {
    const months = parseInt(monthsMatch[1]);
    const years = Math.round((months / 12) * 10) / 10; // Round to 1 decimal
    return `${years} years`;
  }
  
  // If already in years format or other format, return as is
  return duration;
};

async function migrateInvestorDurations() {
  try {
    console.log('Starting investor duration migration...\n');
    
    // Fetch all investors
    const { data: investors, error: fetchError } = await supabase
      .from('investors')
      .select('*');
    
    if (fetchError) {
      throw fetchError;
    }
    
    console.log(`Found ${investors.length} investors to process\n`);
    
    let updatedCount = 0;
    let unchangedCount = 0;
    
    // Process each investor
    for (const investor of investors) {
      const originalDuration = investor.duration;
      const normalizedDuration = normalizeDuration(originalDuration);
      
      // Only update if duration changed
      if (originalDuration !== normalizedDuration) {
        const { error: updateError } = await supabase
          .from('investors')
          .update({ duration: normalizedDuration })
          .eq('id', investor.id);
        
        if (updateError) {
          console.error(`Error updating investor ${investor.name} (${investor.id}):`, updateError.message);
        } else {
          console.log(`✓ Updated: ${investor.name}`);
          console.log(`  Before: "${originalDuration}"`);
          console.log(`  After:  "${normalizedDuration}"\n`);
          updatedCount++;
        }
      } else {
        unchangedCount++;
      }
    }
    
    console.log('\n=== Migration Complete ===');
    console.log(`Total investors: ${investors.length}`);
    console.log(`Updated: ${updatedCount}`);
    console.log(`Unchanged: ${unchangedCount}`);
    
  } catch (error) {
    console.error('Migration failed:', error.message);
    process.exit(1);
  }
}

// Run the migration
migrateInvestorDurations();
