import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import dns from 'node:dns';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Load environment variables
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Always load the backend-local .env, even when the server is started from repo root
dotenv.config({ path: path.resolve(__dirname, '../.env'), quiet: true, debug: false });

// On some Linux setups Node will try IPv6 first and hang on outbound HTTPS.
// Supabase traffic relies on HTTPS; prefer IPv4 to avoid request timeouts.
try {
	dns.setDefaultResultOrder('ipv4first');
} catch {}

const supabaseUrl = process.env.SUPABASE_URL || 'supabase-url';
// Prefer service role for server-side operations, fall back to anon for local/dev
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || 'supabase-anon-key';

export const supabase = createClient(supabaseUrl, supabaseKey);
