import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import dns from 'node:dns';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

try { dns.setDefaultResultOrder('ipv4first'); } catch {}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '.env'), quiet: true });

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error('❌ Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(url, key);

async function applyMigration() {
  console.log('🔍 Checking if migration is needed...\n');

  // Check if assigned_to_all column exists
  const { data: docs, error: docsError } = await supabase
    .from('documents')
    .select('id, assigned_to_all')
    .limit(1);

  if (docsError) {
    const msg = String(docsError.message || '').toLowerCase();
    if (msg.includes('assigned_to_all') || msg.includes('column')) {
      console.log('✅ Migration needed: assigned_to_all column does not exist\n');
      await runMigration();
    } else {
      console.error('❌ Unexpected error checking documents table:', docsError);
      process.exit(1);
    }
  } else {
    console.log('✅ Column assigned_to_all already exists');

    // Check if document_assignments table exists
    const { data: assigns, error: assignError } = await supabase
      .from('document_assignments')
      .select('id')
      .limit(1);

    if (assignError) {
      const msg2 = String(assignError.message || '').toLowerCase();
      if (msg2.includes('document_assignments') || msg2.includes('relation')) {
        console.log('✅ Migration needed: document_assignments table does not exist\n');
        await runMigration();
      } else {
        console.error('❌ Unexpected error checking document_assignments:', assignError);
        process.exit(1);
      }
    } else {
      console.log('✅ Table document_assignments already exists');
      console.log('\n✅ Migration already applied! All schema changes are in place.');
      process.exit(0);
    }
  }
}

async function runMigration() {
  console.log('📋 Reading migration SQL file...\n');
  
  const sqlFile = path.join(__dirname, 'add-document-assignments.sql');
  const sql = fs.readFileSync(sqlFile, 'utf8');

  console.log('🚀 Applying migration to Supabase...\n');
  console.log('⚠️  NOTE: Supabase client library does not support raw SQL execution.');
  console.log('⚠️  You must apply this migration manually in the Supabase Dashboard.\n');
  
  console.log('📝 Instructions:');
  console.log('1. Go to: https://supabase.com/dashboard');
  console.log('2. Select your project');
  console.log('3. Go to SQL Editor');
  console.log('4. Click "New Query"');
  console.log('5. Copy and paste the SQL below:');
  console.log('\n' + '='.repeat(80));
  console.log(sql);
  console.log('='.repeat(80) + '\n');
  console.log('6. Click "Run" to execute');
  console.log('7. Verify: You should see "Success. No rows returned"\n');

  console.log('💡 After running the SQL, test the assignment feature again.');
  process.exit(0);
}

applyMigration().catch((err) => {
  console.error('❌ Migration check failed:', err);
  process.exit(1);
});
