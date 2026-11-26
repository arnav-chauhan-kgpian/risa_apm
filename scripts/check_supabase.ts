import dotenv from 'dotenv';
import { getSupabaseServer } from '@/lib/supabase-server';

// Load environment from .env.local (mirrors Vercel settings)
dotenv.config({ path: '.env.local' });

async function main() {
  const supabase = getSupabaseServer();
  if (!supabase) {
    console.error('Supabase client not configured – check SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
  }
  try {
    const { data, error } = await supabase.from('tasks').select('id', { count: 'exact', head: true });
    if (error) {
      console.error('Supabase query error:', error.message);
    } else {
      console.log('Supabase connection OK – tasks count:', data?.length ?? 0);
    }
  } catch (e:any) {
    console.error('Exception during Supabase query:', e.message);
  }
}

main();
