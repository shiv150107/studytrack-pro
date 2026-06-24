'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Send, Brain, Sparkles, MessageSquare, Plus, Loader2, ArrowRight, BookOpen, AlertCircle, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
}

const SUGGESTED_PROMPTS = [
  { text: 'Create a JEE study plan for Math', icon: '📐' },
  { text: 'Explain quadratic equations in simple terms', icon: '📝' },
  { text: 'Tips to manage stress before CBSE board exam', icon: '🧘' },
  { text: 'What is the best way to revise Biology chapters?', icon: '🧬' },
];

export default function AIAssistantPage() {
  const { profile } = useAuth();
  const [sessions, setSessions] = useState<ChatSession[]>([
    {
      id: 'session-1',
      title: 'General Study Strategies',
      messages: [
        {
          id: 'msg-1',
          role: 'assistant',
          content: 'Hello! I am your StudyTrack AI Assistant. Ask me anything about your studies, subject doubts, revision techniques, or exam preparation tips!',
          createdAt: new Date().toISOString(),
        },
      ],
    },
  ]);
  const [activeSessionId, setActiveSessionId] = useState<string>('session-1');
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [requestsUsed, setRequestsUsed] = useState(3); // Mock request counter for free tier

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [sessions, activeSessionId]);

  const activeSession = sessions.find((s) => s.id === activeSessionId) || sessions[0];
  const isPremium = profile?.plan === 'premium';
  const requestsRemaining = Math.max(0, 10 - requestsUsed);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isSending) return;

    if (!isPremium && requestsRemaining <= 0) {
      toast.error('Daily AI limit reached. Please upgrade to Premium for unlimited AI Assistant coaching.');
      return;
    }

    const newUserMessage: Message = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: textToSend,
      createdAt: new Date().toISOString(),
    };

    // Update session messages instantly
    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId
          ? { ...s, messages: [...s.messages, newUserMessage] }
          : s
      )
    );
    setInputText('');
    setIsSending(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...activeSession.messages, newUserMessage].map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to reach AI API');
      }

      // Handle streaming or JSON response
      const contentType = response.headers.get('content-type') || '';
      let replyContent = '';

      if (contentType.includes('application/json')) {
        const body = await response.json();
        replyContent = body.content || '';
      } else {
        // Stream text reader
        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        if (!reader) throw new Error('Failed to initialize stream reader');

        // Create placeholder AI message
        const placeholderId = `ai-${Date.now()}`;
        setSessions((prev) =>
          prev.map((s) =>
            s.id === activeSessionId
              ? {
                  ...s,
                  messages: [
                    ...s.messages,
                    {
                      id: placeholderId,
                      role: 'assistant',
                      content: '',
                      createdAt: new Date().toISOString(),
                    },
                  ],
                }
              : s
          )
        );

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value);
          replyContent += chunk;

          // Update AI message content chunk-by-chunk
          setSessions((prev) =>
            prev.map((s) =>
              s.id === activeSessionId
                ? {
                    ...s,
                    messages: s.messages.map((m) =>
                      m.id === placeholderId ? { ...m, content: replyContent } : m
                    ),
                  }
                : s
            )
          );
        }
      }

      setRequestsUsed((c) => c + 1);
    } catch (err: any) {
      console.error(err);
      toast.error('AI chat failed. Using offline tutoring fallback.');
      
      // Fallback message
      const fallbackMsg: Message = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: `I couldn't reach the server right now. For offline studies, make sure to read your subjects: ${profile?.targetExam || 'CBSE Board'} syllabus has specific high-weightage chapters. Let me know if you need specific tips!`,
        createdAt: new Date().toISOString(),
      };
      setSessions((prev) =>
        prev.map((s) =>
          s.id === activeSessionId
            ? { ...s, messages: [...s.messages, fallbackMsg] }
            : s
        )
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleCreateNewChat = () => {
    const newSession: ChatSession = {
      id: `session-${Date.now()}`,
      title: `Session ${sessions.length + 1}`,
      messages: [
        {
          id: `msg-${Date.now()}`,
          role: 'assistant',
          content: 'Hello! I am your study companion. Ask me doubts, planner suggestions, or revision advice.',
          createdAt: new Date().toISOString(),
        },
      ],
    };
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
  };

  return (
    <div className="mx-auto w-full max-w-7xl p-4 md:p-6 lg:p-8 flex flex-col h-[calc(100vh-100px)]">
      {/* Title */}
      <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Brain className="h-6 w-6 text-indigo-400" />
            AI Study Coach
          </h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Your personal mentor for academic doubts, revision calendars, and active recall.
          </p>
        </div>

        {/* Premium Limits indicator */}
        {!isPremium && (
          <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/10 px-4 py-2 flex items-center gap-2 text-xs font-semibold text-indigo-400">
            <Sparkles className="h-4 w-4 animate-pulse" />
            AI Queries Remaining: {requestsRemaining}/10 Today
          </div>
        )}
      </div>

      {/* Main chat window container */}
      <div className="flex-1 min-h-0 flex rounded-2xl border border-white/5 bg-white/[0.01] overflow-hidden">
        {/* Left Side: Session list */}
        <div className="w-64 border-r border-white/5 bg-black/20 flex flex-col hidden md:flex">
          <div className="p-3">
            <button
              onClick={handleCreateNewChat}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-white/5 hover:bg-white/10 text-sm font-semibold py-2.5 text-white border border-white/10 transition"
            >
              <Plus className="h-4 w-4" />
              New Mentoring Session
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {sessions.map((s) => {
              const isActive = s.id === activeSessionId;
              return (
                <button
                  key={s.id}
                  onClick={() => setActiveSessionId(s.id)}
                  className={cn(
                    'w-full flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs transition duration-150',
                    isActive
                      ? 'bg-indigo-600/25 border border-indigo-500/30 text-white font-medium'
                      : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'
                  )}
                >
                  <MessageSquare className="h-4 w-4 text-indigo-400" />
                  <span className="truncate">{s.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Side: Message log & input box */}
        <div className="flex-1 flex flex-col bg-white/[0.002]">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <AnimatePresence initial={false}>
              {activeSession.messages.map((message) => {
                const isAI = message.role === 'assistant';
                return (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn('flex gap-3 max-w-[80%]', isAI ? 'mr-auto' : 'ml-auto flex-row-reverse')}
                  >
                    {/* Icon indicator */}
                    <div
                      className={cn(
                        'h-8 w-8 rounded-full border flex items-center justify-center flex-shrink-0 text-xs font-bold',
                        isAI
                          ? 'bg-indigo-950/40 border-indigo-500/30 text-indigo-400'
                          : 'bg-white/5 border-white/10 text-white'
                      )}
                    >
                      {isAI ? 'AI' : 'U'}
                    </div>

                    {/* Content Box */}
                    <div
                      className={cn(
                        'rounded-2xl p-4 text-sm leading-relaxed whitespace-pre-wrap shadow-md font-sans',
                        isAI
                          ? 'bg-[#18112c]/80 border border-white/5 text-zinc-300'
                          : 'bg-indigo-600 text-white'
                      )}
                    >
                      {message.content}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {isSending && (
              <div className="flex gap-3 mr-auto items-center text-zinc-500 text-xs font-medium pl-2">
                <Loader2 className="h-4 w-4 animate-spin text-indigo-500" />
                Study Coach is thinking...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick suggestions */}
          {activeSession.messages.length === 1 && (
            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-2xl mx-auto w-full">
              {SUGGESTED_PROMPTS.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => handleSendMessage(prompt.text)}
                  className="flex items-center justify-between text-left rounded-xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.03] hover:border-white/10 p-3.5 text-xs text-zinc-400 hover:text-white transition group"
                >
                  <span className="flex items-center gap-2">
                    <span className="text-base">{prompt.icon}</span>
                    {prompt.text}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-zinc-600 group-hover:text-indigo-400 transition" />
                </button>
              ))}
            </div>
          )}

          {/* Input Box */}
          <div className="p-4 border-t border-white/5 bg-black/10">
            <div className="relative max-w-3xl mx-auto flex items-center">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSendMessage(inputText);
                }}
                disabled={isSending}
                placeholder="Ask your query (e.g. physics concepts, maths doubts, custom timetables)..."
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition pr-12 disabled:opacity-50"
              />
              <button
                onClick={() => handleSendMessage(inputText)}
                disabled={!inputText.trim() || isSending}
                className="absolute right-2 top-2 rounded-lg bg-indigo-600 p-1.5 text-white hover:bg-indigo-500 active:scale-95 disabled:opacity-50 disabled:pointer-events-none transition"
              >
                <Send className="h-4.5 w-4.5 fill-current" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
