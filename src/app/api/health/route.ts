import { NextResponse } from 'next/server';
import { config } from 'dotenv';
config();
import { getSupabaseServer } from '@/lib/supabase-server';
import { getGroqConfig } from '@/lib/ai-provider';

export const dynamic = 'force-dynamic';

export async function GET() {
  const groq = getGroqConfig();
  const supabase = getSupabaseServer();

  let dbStatus = 'not_configured_using_fallback';
  if (supabase) {
    try {
      const { error } = await supabase.from('tasks').select('id', { count: 'exact', head: true });
      dbStatus = error ? `error: ${error.message}` : 'connected';
    } catch (e: any) {
      dbStatus = `error: ${e?.message || 'unknown'}`;
    }
  }

  return NextResponse.json({
    status: 'ok',
    app: 'FestPulse',
    database: dbStatus,
    ai_provider: 'groq',
    ai_configured: groq.isConfigured,
    ai_model: groq.model,
    timestamp: new Date().toISOString(),
  });
}
