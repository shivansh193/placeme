'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GraduationCap, Briefcase, Code2, Wrench, Award,
  Send, Trash2, ChevronDown, FolderOpen,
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

interface ChatMessage { id: string; role: 'user' | 'assistant'; content: string; }

const CAT_ICONS: Record<string, typeof GraduationCap> = {
  education: GraduationCap, experience: Briefcase, project: Code2, skill: Wrench, certification: Award,
};

export default function PortfolioPage() {
  const router = useRouter();
  const [state, setState] = useState<AppState | null>(null);
  const [category, setCategory] = useState<Category>('education');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const s = loadState();
    if (!s.profile.onboarded) { router.replace('/app'); return; }
    setState(s);
  }, [router]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  if (!state) return null;
  const cat = CATEGORIES.find(c => c.value === category)!;

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg: ChatMessage = { id: uuid(), role: 'user', content: input.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    try {
      const extracted = await extractPortfolioItem(category, userMsg.content);
      const newItem: PortfolioItem = {
        id: uuid(), category,
        title: extracted.title, subtitle: extracted.subtitle,
        description: extracted.description, details: extracted.details,
        date: new Date().toISOString(), raw: userMsg.content,
      };
      const updated: AppState = { ...state, portfolio: [...state.portfolio, newItem] };
      saveState(updated); setState(updated);
      setMessages(prev => [...prev, {
        id: uuid(), role: 'assistant',
        content: `Added: ${extracted.title}${extracted.subtitle ? ` — ${extracted.subtitle}` : ''}\n\n${extracted.description}`,
      }]);
    } catch {
      setMessages(prev => [...prev, { id: uuid(), role: 'assistant', content: 'Could not process that. Try again with more detail.' }]);
    } finally { setLoading(false); }
  };

  const removeItem = (id: string) => {
    const updated: AppState = { ...state, portfolio: state.portfolio.filter(p => p.id !== id) };
    saveState(updated); setState(updated);
  };

  return (
    <Shell>
      <div className="flex flex-col md:flex-row h-[calc(100vh)] md:h-screen">
        {/* Chat */}
        <div className="flex-1 flex flex-col min-w-0 border-r" style={{ borderColor: 'var(--border)' }}>
          <div className="px-6 py-3 border-b flex items-center gap-3" style={{ borderColor: 'var(--border)' }}>
            <div className="relative">
              <button onClick={() => setShowPicker(!showPicker)}
                className="flex items-center gap-2 px-3 py-1.5 border text-[13px] font-medium"
                style={{ borderColor: 'var(--border)', borderRadius: 0, background: 'var(--bg)', color: 'var(--fg)' }}>
                <cat.icon className="w-3.5 h-3.5" style={{ color: 'var(--fg-muted)' }} />
                {cat.label}
                <ChevronDown className="w-3 h-3" style={{ color: 'var(--fg-muted)' }} />
              </button>
              <AnimatePresence>
                {showPicker && (
                  <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
                    className="absolute top-full left-0 mt-1 w-44 border z-10 overflow-hidden"
                    style={{ background: 'var(--bg)', borderColor: 'var(--border)', borderRadius: '4px' }}>
                    {CATEGORIES.map(c => (
                      <button key={c.value}
                        onClick={() => { setCategory(c.value); setShowPicker(false); }}
                        className="flex items-center gap-2 w-full px-3 py-2 text-[13px] text-left"
                        style={{
                          color: c.value === category ? 'var(--fg)' : 'var(--body)',
                          fontWeight: c.value === category ? 600 : 400,
                        }}>
                        <c.icon className="w-3.5 h-3.5" /> {c.label}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <span className="text-[12px]" style={{ color: 'var(--fg-muted)' }}>Describe your {category} in natural language</span>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-3">
            {messages.length === 0 && (
              <div className="text-center py-20">
                <p className="text-sm mb-1" style={{ color: 'var(--fg-muted)' }}>Start typing about your {category}</p>
                <p className="text-xs" style={{ color: 'var(--fg-muted)' }}>e.g. &quot;{cat.example}&quot;</p>
              </div>
            )}
            {messages.map(msg => (
              <motion.div key={msg.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className="max-w-[75%] px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap"
                  style={{
                    background: msg.role === 'user' ? 'var(--surface)' : 'transparent',
                    color: msg.role === 'user' ? 'var(--fg)' : 'var(--body)',
                    borderRadius: 0,
                  }}>
                  {msg.content}
                </div>
              </motion.div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="px-3.5 py-2.5" style={{ color: 'var(--fg-muted)' }}>
                  <div className="flex gap-1.5"><span className="typing-dot" /><span className="typing-dot" /><span className="typing-dot" /></div>
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="p-4 border-t" style={{ borderColor: 'var(--border)' }}>
            <div className="flex gap-2">
              <input value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                placeholder={`Tell me about your ${category}...`}
                className="flex-1 px-3 py-2.5 border text-sm outline-none"
                style={{ borderColor: 'var(--border)', background: 'var(--bg)', color: 'var(--fg)', borderRadius: 0 }}
              />
              <button onClick={handleSend} disabled={!input.trim() || loading}
                className="px-3 py-2.5 text-sm font-medium disabled:opacity-40 cursor-pointer"
                style={{ background: 'var(--btn-bg)', color: 'var(--btn-fg)', borderRadius: 0, border: 'none' }}>
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="w-full md:w-72 overflow-y-auto p-6" style={{ background: 'var(--bg)' }}>
          <div className="flex items-center justify-between mb-5">
            <p className="section-label" style={{ fontSize: '12px' }}>Portfolio</p>
            <span className="text-[12px]" style={{ color: 'var(--fg-muted)' }}>{state.portfolio.length}</span>
          </div>
          {state.portfolio.length === 0 ? (
            <div className="py-12 text-center">
              <FolderOpen className="w-8 h-8 mx-auto mb-3" style={{ color: 'var(--border)' }} />
              <p className="text-[13px]" style={{ color: 'var(--fg-muted)' }}>Items appear here as you add them.</p>
              <p className="text-[11px] mt-1" style={{ color: 'var(--fg-muted)' }}>Describe your experiences in the chat</p>
            </div>
          ) : (
            <div className="border-t" style={{ borderColor: 'var(--border)' }}>
              {state.portfolio.map(item => {
                const Icon = CAT_ICONS[item.category] || Code2;
                return (
                  <motion.div key={item.id} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }}
                    className="py-3 border-b group" style={{ borderColor: 'var(--border)' }}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <Icon className="w-4 h-4 mt-0.5 shrink-0" style={{ color: 'var(--fg-muted)' }} />
                        <div className="min-w-0">
                          <p className="text-[13px] font-medium truncate" style={{ color: 'var(--fg)' }}>{item.title}</p>
                          {item.subtitle && <p className="text-[12px] truncate" style={{ color: 'var(--fg-muted)' }}>{item.subtitle}</p>}
                          <p className="text-[12px] mt-1 line-clamp-2" style={{ color: 'var(--body)' }}>{item.description}</p>
                        </div>
                      </div>
                      <button onClick={() => removeItem(item.id)}
                        className="opacity-0 group-hover:opacity-100 p-1 transition-opacity" style={{ color: 'var(--red)' }}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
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
