'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useAppState } from '@/components/AppContext';
import { 
  Sparkles, 
  Send, 
  Bot, 
  User, 
  ShieldCheck, 
  Plus, 
  HelpCircle,
  CheckCircle2,
  AlertCircle,
  Copy,
  Terminal,
  Cpu
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  model?: string;
  proposedAction?: any;
  actionConfirmed?: boolean;
}

const PRESET_PROMPTS = [
  'Why did C02 (Paid Social) underperform compared to C04?',
  'What is our attendance show-up rate and no-show volume?',
  'Why can’t the ₹2.24M confirmed sponsor value be treated as cash?',
  'What is the recommended budget reallocation for Delhi NCR 2026?',
  'Can you create an urgent task to audit the 575 no-shows?',
  'What was our ticket revenue from student admissions?'
];

export function AnalystView() {
  const { addTask, snapshotDate } = useAppState();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: `### 🎯 Welcome to FestPulse AI Growth Analyst

I am trained specifically on the **CampusFest 2025 dataset** and the **Delhi NCR 2026 expansion scenario**.

**Core Operational Highlights:**
- **Audited Attendees:** 2,050 unique verified humans (1,925 campaign-attributed + 125 walk-ins).
- **No-Show Gap:** 575 confirmed registrants failed to attend (77.0% show-up rate).
- **Efficiency Gap:** C04 College Partnerships delivered attendees at **₹80.52 CAC** (91.7% show-up), while C02 Paid Social burned ₹93k at **₹273.53 CAC** (58.6% show-up).
- **Sponsor Reality:** ₹2.24M confirmed value includes ₹240k in-kind and zero liquid bank receipts.

Select a recommended question below or query me directly on funnel math, channel attribution, or execution tasks.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      model: 'FestPulse Grounded Engine'
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [taskCreatedMsg, setTaskCreatedMsg] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async (messageText?: string) => {
    const textToSend = messageText || input;
    if (!textToSend.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!messageText) setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/analyst', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          conversationHistory: messages.slice(-6),
          snapshotDate,
        })
      });

      const data = await res.json();
      if (data.reply) {
        const errorNote = data.groqError ? `\n\n> ⚠️ *Groq fallback reason: ${data.groqError}*` : '';
        setMessages((prev) => [
          ...prev,
          {
            id: `ast-${Date.now()}`,
            sender: 'assistant',
            text: `${data.reply}${errorNote}`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            model: data.model || 'Groq Grounded Engine',
            proposedAction: data.proposedAction,
          }
        ]);
      } else {
        throw new Error(data.error || 'Failed to get response');
      }
    } catch (e: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `ast-${Date.now()}`,
          sender: 'assistant',
          text: `⚠️ Error processing query: ${e.message}. The system remains fully operational via offline rule-enforced responses.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          model: 'System Error Fallback'
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDispatchTaskFromChat = (text: string) => {
    const created = addTask({
      title: 'Action from AI Copilot: Optimize Reconfirmation & Mitigate No-Shows',
      description: 'Trigger automated WhatsApp seat reconfirmation at T-72 hours to unblock waitlisted applicants and recover no-show drop-offs.',
      owner_name: 'Dev Malhotra',
      campaign_id: 'C01',
      priority: 'urgent',
      status: 'todo',
      due_date: new Date(Date.now() + 5*24*60*60*1000).toISOString().split('T')[0],
      created_by: 'ai_analyst'
    });

    setTaskCreatedMsg(`Action item dispatched to Kanban: "${created.title}"`);
    setTimeout(() => setTaskCreatedMsg(null), 4000);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] space-y-4">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-200/80 gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-600" />
            <span>AI Growth Analyst & Copilot</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Grounded on CampusFest 2025 actuals, 10 data rules, and Delhi NCR strategic planning
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Deterministic Grounding</span>
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200/60 font-semibold font-mono text-[11px]">
            <Cpu className="w-3 h-3" />
            <span>Groq gpt-oss-20b / Grounded</span>
          </span>
        </div>
      </div>

      {taskCreatedMsg && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            {taskCreatedMsg}
          </span>
          <span className="text-[10px] text-emerald-700 uppercase">View in Tasks tab</span>
        </div>
      )}

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1">
        {messages.map((m) => {
          const isUser = m.sender === 'user';
          return (
            <div key={m.id} className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                isUser ? 'bg-blue-600 text-white' : 'bg-[#0B132B] text-blue-400 border border-slate-800'
              }`}>
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div className={`max-w-2xl rounded-2xl p-4 text-xs leading-relaxed ${
                isUser 
                  ? 'bg-blue-600 text-white rounded-tr-none' 
                  : 'bg-white border border-slate-200/90 text-slate-800 rounded-tl-none shadow-xs'
              }`}>
                <div className="prose prose-xs max-w-none text-xs space-y-2 whitespace-pre-wrap">
                  {m.text}
                </div>

                {m.proposedAction && (
                  <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-blue-200 space-y-2 text-xs">
                    <div className="font-semibold text-slate-900">Proposed Action (Confirmation Required)</div>
                    <div className="text-slate-700"><strong>Title:</strong> {m.proposedAction.title}</div>
                    <div className="text-slate-600"><strong>Owner:</strong> {m.proposedAction.owner_name} · <strong>Priority:</strong> {m.proposedAction.priority} · <strong>Due:</strong> {m.proposedAction.due_date}</div>
                    <div className="text-slate-600"><strong>Expected Impact:</strong> {m.proposedAction.expected_impact}</div>
                    {m.actionConfirmed ? (
                      <div className="text-emerald-700 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Confirmed & saved to Tasks
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          const created = addTask({
                            title: m.proposedAction.title,
                            description: m.proposedAction.description || '',
                            owner_name: m.proposedAction.owner_name || 'Growth APM',
                            campaign_id: m.proposedAction.campaign_id,
                            priority: m.proposedAction.priority || 'high',
                            status: 'todo',
                            due_date: m.proposedAction.due_date || '2026-03-15',
                            created_by: 'ai_analyst',
                          });
                          setMessages((prev) =>
                            prev.map((msg) => (msg.id === m.id ? { ...msg, actionConfirmed: true } : msg))
                          );
                          setTaskCreatedMsg(`Confirmed & persisted task: "${created.title}"`);
                          setTimeout(() => setTaskCreatedMsg(null), 4000);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition"
                      >
                        Confirm & Create Task
                      </button>
                    )}
                  </div>
                )}

                <div className={`mt-3 pt-2 border-t flex items-center justify-between text-[10px] ${
                  isUser ? 'border-blue-500/50 text-blue-200' : 'border-slate-100 text-slate-400'
                }`}>
                  <span>{m.timestamp}</span>
                  {!isUser && (
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[9px] bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100 text-slate-500">
                        {m.model}
                      </span>
                      <button
                        onClick={() => handleDispatchTaskFromChat(m.text)}
                        className="text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Create Action</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#0B132B] text-blue-400 border border-slate-800 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-white border border-slate-200 p-4 rounded-2xl rounded-tl-none text-xs text-slate-500 flex items-center gap-2 shadow-xs">
              <div className="w-2 h-2 rounded-full bg-blue-600 animate-bounce" />
              <div className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:0.2s]" />
              <div className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:0.4s]" />
              <span className="ml-2 font-medium">Computing grounded analysis across 7 tables...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Preset Prompts Row */}
      <div className="pt-2">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
          Suggested Growth Queries
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {PRESET_PROMPTS.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(prompt)}
              className="text-[11px] font-medium bg-white hover:bg-slate-50 text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200/80 shrink-0 transition"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Input Form */}
      <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex gap-2 items-center">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question about campaign CAC, show-up rates, sponsor cash limits, or execution..."
          className="flex-1 bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-xs text-slate-900 focus:outline-blue-600 shadow-xs"
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2.5 rounded-xl text-xs font-semibold shadow transition flex items-center gap-1.5"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Send</span>
        </button>
      </form>
    </div>
  );
}
