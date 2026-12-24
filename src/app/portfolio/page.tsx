'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GraduationCap, Briefcase, Code2, Wrench, Award,
  Send, Trash2, ChevronDown, Sparkles,
} from 'lucide-react';
import Shell from '@/components/Shell';
import { loadState, saveState, type AppState, type PortfolioItem } from '@/lib/store';
import { extractPortfolioItem } from '@/lib/ai';
import { v4 as uuid } from 'uuid';

type Category = PortfolioItem['category'];

const CATEGORIES: { value: Category; label: string; icon: typeof GraduationCap; example: string }[] = [
  { value: 'education', label: 'Education', icon: GraduationCap, example: 'I studied CS at MIT, graduated 2024 with a 3.8 GPA...' },
  { value: 'experience', label: 'Experience', icon: Briefcase, example: 'I interned at Google on the Search team for 3 months...' },
  { value: 'project', label: 'Project', icon: Code2, example: 'I built a real-time chat app using Next.js and WebSockets...' },
  { value: 'skill', label: 'Skill', icon: Wrench, example: 'I know Python, TypeScript, React, and machine learning...' },
  { value: 'certification', label: 'Certification', icon: Award, example: 'AWS Solutions Architect Associate, earned December 2024...' },
];

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export default function PortfolioPage() {
  const router = useRouter();
  const [state, setState] = useState<AppState | null>(null);
  const [category, setCategory] = useState<Category>('education');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCatPicker, setShowCatPicker] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const s = loadState();
    if (!s.profile.onboarded) { router.replace('/'); return; }
    setState(s);
  }, [router]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!state) return null;

  const selectedCat = CATEGORIES.find(c => c.value === category)!;

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg: ChatMessage = { id: uuid(), role: 'user', content: input.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const extracted = await extractPortfolioItem(category, userMsg.content);
      const newItem: PortfolioItem = {
        id: uuid(),
        category,
        title: extracted.title,
        subtitle: extracted.subtitle,
        description: extracted.description,
        details: extracted.details,
        date: new Date().toISOString(),
        raw: userMsg.content,
      };

      const updatedState: AppState = {
        ...state,
        portfolio: [...state.portfolio, newItem],
      };
      saveState(updatedState);
      setState(updatedState);

      const assistantMsg: ChatMessage = {
        id: uuid(),
        role: 'assistant',
        content: `Added to your portfolio:\n\n**${extracted.title}**${extracted.subtitle ? ` — ${extracted.subtitle}` : ''}\n\n${extracted.description}\n\nYou can see it in the preview on the right. Keep adding more items or switch categories!`,
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch {
      setMessages(prev => [...prev, {
        id: uuid(),
        role: 'assistant',
        content: 'Sorry, I had trouble processing that. Could you try again with more detail?',
      }]);
    } finally {
      setLoading(false);
    }
  };

  const removeItem = (id: string) => {
    const updated: AppState = {
      ...state,
      portfolio: state.portfolio.filter(p => p.id !== id),
    };
    saveState(updated);
    setState(updated);
  };

  const categoryIcons: Record<string, typeof GraduationCap> = {
    education: GraduationCap,
    experience: Briefcase,
    project: Code2,
    skill: Wrench,
    certification: Award,
  };

  return (
    <Shell>
      <div className="flex flex-col md:flex-row h-[calc(100vh-0px)] md:h-screen">
        {/* Chat panel */}
        <div className="flex-1 flex flex-col min-w-0 border-r" style={{ borderColor: 'var(--border-color)' }}>
          {/* Category picker header */}
          <div className="px-6 py-4 border-b flex items-center gap-3" style={{ borderColor: 'var(--border-color)' }}>
            <div className="relative">
              <button
                onClick={() => setShowCatPicker(!showCatPicker)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl border text-sm font-medium transition-all"
                style={{ borderColor: 'var(--border-color)', background: 'var(--card)' }}
              >
                <div className="w-6 h-6 rounded-lg flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, var(--gradient-from), var(--gradient-to))' }}>
                  <selectedCat.icon className="w-3.5 h-3.5 text-white" />
                </div>
                {selectedCat.label}
                <ChevronDown className="w-3.5 h-3.5" style={{ color: 'var(--muted)' }} />
              </button>
              <AnimatePresence>
                {showCatPicker && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}
                    className="absolute top-full left-0 mt-1 w-56 rounded-2xl border shadow-lg z-10 overflow-hidden"
                    style={{ background: 'var(--card)', borderColor: 'var(--border-color)', backdropFilter: 'blur(16px)' }}
                  >
                    {CATEGORIES.map(cat => (
                      <button key={cat.value}
                        onClick={() => { setCategory(cat.value); setShowCatPicker(false); }}
                        className="flex items-center gap-3 w-full px-4 py-3 text-sm text-left transition-all"
                        style={{
                          background: cat.value === category ? 'var(--accent-bg)' : 'transparent',
                          color: cat.value === category ? 'var(--color-accent)' : 'var(--foreground)',
                        }}>
                        <cat.icon className="w-4 h-4" />
                        {cat.label}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <p className="text-xs" style={{ color: 'var(--muted)' }}>
              Tell me about your {category} in natural language
            </p>
          </div>

          {/* Chat messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.length === 0 && (
              <div className="text-center py-16 space-y-4">
                <div className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center animate-float"
                  style={{ background: 'var(--glow)' }}>
                  <selectedCat.icon className="w-7 h-7" style={{ color: 'var(--muted-2)' }} />
                </div>
                <div>
                  <p className="text-sm font-medium mb-1" style={{ color: 'var(--muted)' }}>
                    Start typing about your {category}
                  </p>
                  <p className="text-xs max-w-sm mx-auto" style={{ color: 'var(--muted-2)' }}>
                    Try: &quot;{selectedCat.example}&quot;
                  </p>
                </div>
              </div>
            )}
            {messages.map(msg => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className="max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap"
                  style={{
                    background: msg.role === 'user'
                      ? 'linear-gradient(135deg, var(--gradient-from), var(--gradient-to))'
                      : 'var(--card)',
                    color: msg.role === 'user' ? 'white' : 'var(--foreground)',
                    border: msg.role === 'assistant' ? '1px solid var(--border-color)' : 'none',
                  }}
                >
                  {msg.content}
                </div>
              </motion.div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="px-4 py-3 rounded-2xl glass-card">
                  <div className="flex gap-1.5">
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t" style={{ borderColor: 'var(--border-color)' }}>
            <div className="flex gap-2">
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                placeholder={`Tell me about your ${category}...`}
                className="flex-1 px-4 py-3 rounded-xl border text-sm outline-none transition-all"
                style={{ background: 'var(--background)', borderColor: 'var(--border-color)', color: 'var(--foreground)' }}
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || loading}
                className="btn-primary px-4 py-3 rounded-xl disabled:opacity-40"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Portfolio preview */}
        <div className="w-full md:w-[400px] overflow-y-auto p-6" style={{ background: 'var(--background)' }}>
          <div className="flex items-center gap-2 mb-5">
            <Sparkles className="w-4 h-4" style={{ color: 'var(--color-accent)' }} />
            <h2 className="font-semibold text-sm">Portfolio Preview</h2>
          </div>
          {state.portfolio.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-sm" style={{ color: 'var(--muted)' }}>
                Your portfolio items will appear here as you add them.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {state.portfolio.map(item => {
                const Icon = categoryIcons[item.category] || Code2;
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="glass-card p-4 group"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                          style={{ background: 'var(--accent-bg)' }}>
                          <Icon className="w-4 h-4" style={{ color: 'var(--color-accent)' }} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{item.title}</p>
                          {item.subtitle && (
                            <p className="text-xs truncate" style={{ color: 'var(--muted)' }}>{item.subtitle}</p>
                          )}
                          <p className="text-xs mt-1.5 line-clamp-2" style={{ color: 'var(--muted)' }}>
                            {item.description}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg transition-opacity"
                        style={{ color: 'var(--color-danger)' }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {Object.keys(item.details).length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {Object.entries(item.details).map(([key, val]) => (
                          <span key={key} className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                            style={{ background: 'var(--accent-bg)', color: 'var(--color-accent)' }}>
                            {key}: {val}
                          </span>
                        ))}
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Shell>
  );
}
