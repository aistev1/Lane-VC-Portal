import dotenv from 'dotenv';
import { supabase } from './config/database.js';
import { createClient } from '@supabase/supabase-js';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

async function cleanupOrphanedDocs() {
  console.log('\n=== Cleaning Up Orphaned Documents ===\n');
  
  const adminSupabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY
  );
  
  try {
    // Get all documents
    const { data: docs, error } = await adminSupabase
      .from('documents')
      .select('*');
    
    if (error) throw error;
    
    console.log(`Found ${docs.length} documents in database\n`);
    
    const orphaned = [];
    const valid = [];
    
    for (const doc of docs) {
      if (!doc.file_url || !doc.file_url.startsWith('/uploads/')) {
        // Placeholder or demo document - skip
        console.log(`⚠️  Demo doc: ${doc.description} (${doc.file_url || 'no URL'})`);
        continue;
      }
      
      // Check if file exists
      const filename = path.basename(doc.file_url);
      const filepath = path.join(__dirname, 'uploads', filename);
      
      if (fs.existsSync(filepath)) {
        console.log(`✅ Valid: ${doc.description} → ${filename}`);
        valid.push(doc);
      } else {
        console.log(`❌ Orphaned: ${doc.description} → ${filename} (file missing)`);
        orphaned.push(doc);
      }
    }
    
    console.log(`\n📊 Summary:`);
    console.log(`   Valid documents: ${valid.length}`);
    console.log(`   Orphaned documents: ${orphaned.length}`);
    
    if (orphaned.length > 0) {
      console.log(`\n🗑️  Deleting orphaned documents...`);
      
      for (const doc of orphaned) {
        const { error: deleteError } = await adminSupabase
          .from('documents')
          .delete()
          .eq('id', doc.id);
        
        if (deleteError) {
          console.error(`   ❌ Failed to delete ${doc.id}:`, deleteError.message);
        } else {
          console.log(`   ✅ Deleted: ${doc.description}`);
        }
      }
    }
    
    console.log('\n✅ Cleanup complete!\n');
    
  } catch (err) {
    console.error('❌ Error:', err.message);
  }
  
  process.exit(0);
}

cleanupOrphanedDocs();
