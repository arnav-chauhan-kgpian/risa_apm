import { ANALYST_TOOL_DEFINITIONS, executeAnalystTool } from '@/lib/analyst-tools';

const GROQ_BASE_URL = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_GROQ_MODEL = 'openai/gpt-oss-20b';
const REQUEST_TIMEOUT_MS = 15000;
const MAX_RETRIES = 2;

export function getGroqConfig() {
  const apiKey = process.env.GROQ_API_KEY;
  const model = process.env.GROQ_MODEL || DEFAULT_GROQ_MODEL;
  const isConfigured = Boolean(apiKey && !apiKey.includes('your-groq'));
  return { apiKey, model, isConfigured };
}

async function callGroqWithRetry(payload: Record<string, any>, apiKey: string): Promise<any> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

      const res = await fetch(GROQ_BASE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      clearTimeout(timer);

      if (res.ok) {
        return await res.json();
      }

      const errText = await res.text();
      if (res.status === 429 || res.status >= 500) {
        lastError = new Error(`Groq transient error (${res.status}): ${errText.slice(0, 200)}`);
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
        continue;
      }

      throw new Error(`Groq API error (${res.status}): ${errText.slice(0, 200)}`);
    } catch (err: any) {
      lastError = err;
      if (attempt < MAX_RETRIES) {
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
        continue;
      }
    }
  }

  throw lastError || new Error('Groq request failed');
}

export async function askGroqWithTools(params: {
  systemPrompt: string;
  userMessage: string;
  conversationHistory: Array<{ sender: string; text: string }>;
  snapshotDate?: string;
}): Promise<{
  reply: string;
  model: string;
  proposedAction?: any;
  toolsUsed: string[];
}> {
  const { apiKey, model, isConfigured } = getGroqConfig();
  if (!isConfigured || !apiKey) {
    throw new Error('GROQ_API_KEY is not configured');
  }

  const messages: any[] = [
    { role: 'system', content: params.systemPrompt },
    ...params.conversationHistory.slice(-8).map((m) => ({
      role: m.sender === 'user' ? 'user' : 'assistant',
      content: m.text,
    })),
    { role: 'user', content: params.userMessage },
  ];

  const toolsUsed: string[] = [];
  let proposedAction: any = undefined;

  for (let round = 0; round < 4; round++) {
    const completion = await callGroqWithRetry(
      {
        model,
        messages,
        tools: ANALYST_TOOL_DEFINITIONS,
        tool_choice: 'auto',
        temperature: 0.1,
        max_tokens: 1500,
      },
      apiKey
    );

    const choice = completion?.choices?.[0];
    const assistantMsg = choice?.message;
    if (!assistantMsg) {
      throw new Error('Empty response from Groq');
    }

    const toolCalls = assistantMsg.tool_calls;
    if (!toolCalls || toolCalls.length === 0) {
      return {
        reply: assistantMsg.content || 'No analytical output returned.',
        model,
        proposedAction,
        toolsUsed,
      };
    }

    messages.push(assistantMsg);

    for (const tc of toolCalls) {
      const fnName = tc?.function?.name;
      let fnArgs: Record<string, any> = {};
      try {
        fnArgs = tc?.function?.arguments ? JSON.parse(tc.function.arguments) : {};
      } catch {
        fnArgs = {};
      }

      toolsUsed.push(fnName);
      const exec = await executeAnalystTool(fnName, fnArgs, params.snapshotDate || '2025-04-20');
      if (exec.proposedAction) {
        proposedAction = exec.proposedAction;
      }

      messages.push({
        role: 'tool',
        tool_call_id: tc.id,
        content: JSON.stringify(exec.result),
      });
    }
  }

  return {
    reply: 'Completed tool lookups. Please refine your question if you need further breakdown.',
    model,
    proposedAction,
    toolsUsed,
  };
}
