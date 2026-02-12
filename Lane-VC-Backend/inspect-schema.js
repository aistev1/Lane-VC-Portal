import dotenv from 'dotenv';
import { supabase } from './config/database.js';

dotenv.config();

async function inspectSchema() {
  console.log('\n=== Inspecting Database Schema ===\n');

  // Check documents table
  console.log('1. Documents table schema:');
  const { data: docs, error: docsErr } = await supabase
    .from('documents')
    .select('*')
    .limit(1);
  
  if (docs && docs.length > 0) {
    console.log('   Columns:', Object.keys(docs[0]));
  } else if (docsErr) {
    console.log('   Error:', docsErr.message);
  } else {
    console.log('   Table is empty, inserting a test row to see schema...');
    const { data: testDoc, error: testErr } = await supabase
      .from('documents')
      .insert({ description: 'test' })
      .select()
      .single();
    
    if (testDoc) {
      console.log('   Columns:', Object.keys(testDoc));
      // Delete test row
      await supabase.from('documents').delete().eq('id', testDoc.id);
    } else {
      console.log('   Error:', testErr?.message);
    }
  }

  // Check companies table
  console.log('\n2. Companies table schema:');
  const { data: companies, error: compErr } = await supabase
    .from('companies')
    .select('*')
    .limit(1);
  
  if (companies && companies.length > 0) {
    console.log('   Columns:', Object.keys(companies[0]));
  } else {
    console.log('   Table is empty or error:', compErr?.message || 'No data');
  }

  // Check investors table
  console.log('\n3. Investors table schema:');
  const { data: investors, error: invErr } = await supabase
    .from('investors')
    .select('*')
    .limit(1);
  
  if (investors && investors.length > 0) {
    console.log('   Columns:', Object.keys(investors[0]));
  } else {
    console.log('   Table is empty or error:', invErr?.message || 'No data');
  }

  // Check profiles table
  console.log('\n4. Profiles table schema:');
  const { data: profiles, error: profErr } = await supabase
    .from('profiles')
    .select('*')
    .limit(1);
  
  if (profiles && profiles.length > 0) {
    console.log('   Columns:', Object.keys(profiles[0]));
  } else {
    console.log('   Table is empty or error:', profErr?.message || 'No data');
  }

  console.log('\n=== Inspection Complete ===\n');
  process.exit(0);
}

inspectSchema();
