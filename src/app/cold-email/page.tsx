'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail, Sparkles, Copy, Check, ArrowRight, Building2, AlertCircle,
} from 'lucide-react';
import Shell from '@/components/Shell';
import { loadState, saveState, type AppState, type Application } from '@/lib/store';
import { generateColdEmail } from '@/lib/ai';

export default function ColdEmailPage() {
  const router = useRouter();
  const [state, setState] = useState<AppState | null>(null);
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ draft: string; humanized: string; changes: string[] } | null>(null);
  const [showDraft, setShowDraft] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const s = loadState();
    if (!s.profile.onboarded) { router.replace('/'); return; }
    setState(s);
  }, [router]);

  if (!state) return null;

  const handleGenerate = async () => {
    if (!selectedApp || loading) return;
    setLoading(true); setResult(null);
    try {
      const res = await generateColdEmail(state.profile, selectedApp, state.portfolio);
      setResult(res);
      const updated = {
        ...state,
        applications: state.applications.map(a =>
          a.id === selectedApp.id ? { ...a, coldEmail: res.humanized, lastUpdated: new Date().toISOString() } : a
        ),
      };
      saveState(updated); setState(updated);
    } catch {
      setResult({ draft: 'Failed to generate.', humanized: 'Failed to generate.', changes: [] });
    } finally { setLoading(false); }
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(showDraft ? result.draft : result.humanized);
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Shell>
      <div className="max-w-3xl mx-auto px-6 py-10">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="display text-4xl mb-1">Cold Email</h1>
          <p className="text-sm mb-8" style={{ color: 'var(--fg-2)' }}>
            Generate a personalized email, then humanize it.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Left */}
          <div className="space-y-4">
            <p className="text-xs font-medium" style={{ color: 'var(--fg-3)' }}>Select application</p>
            {state.applications.length === 0 ? (
              <div className="flex items-center gap-2.5 p-3 rounded-md border" style={{ borderColor: 'var(--border)', color: 'var(--amber)' }}>
                <AlertCircle className="w-4 h-4 shrink-0" />
                <p className="text-[13px]">Add applications first.</p>
              </div>
            ) : (
              <div className="space-y-1 max-h-72 overflow-y-auto">
                {state.applications.map(app => (
                  <button key={app.id} onClick={() => setSelectedApp(app)}
                    className="w-full text-left p-3 rounded-md border transition-colors"
                    style={{
                      borderColor: selectedApp?.id === app.id ? 'var(--accent)' : 'var(--border)',
                      background: selectedApp?.id === app.id ? 'var(--accent-muted)' : 'transparent',
                    }}>
                    <div className="flex items-center gap-2.5">
                      <Building2 className="w-4 h-4 shrink-0" style={{ color: 'var(--fg-3)' }} />
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] font-medium truncate">{app.company}</p>
                        <p className="text-[12px]" style={{ color: 'var(--fg-3)' }}>{app.role}</p>
                      </div>
                      {app.coldEmail && <span className="text-[11px]" style={{ color: 'var(--green)' }}>Drafted</span>}
                    </div>
                  </button>
                ))}
              </div>
            )}

            <button onClick={handleGenerate} disabled={!selectedApp || loading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium text-white cursor-pointer disabled:opacity-40"
              style={{ background: 'var(--accent)' }}>
              {loading ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full" style={{ animation: 'spin 0.6s linear infinite' }} /> Generating...</>
              ) : (
                <><Sparkles className="w-4 h-4" /> Generate email</>
              )}
            </button>
          </div>

          {/* Right */}
          <div>
            {result ? (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                <div className="flex gap-1 p-0.5 rounded-md" style={{ background: 'var(--surface)' }}>
                  {['Humanized', 'Original'].map((label, i) => (
                    <button key={label}
                      onClick={() => setShowDraft(i === 1)}
                      className="flex-1 py-1.5 rounded text-[12px] font-medium transition-colors"
                      style={{
                        background: (i === 0 ? !showDraft : showDraft) ? 'var(--bg)' : 'transparent',
                        color: (i === 0 ? !showDraft : showDraft) ? 'var(--fg)' : 'var(--fg-3)',
                        boxShadow: (i === 0 ? !showDraft : showDraft) ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
                      }}>
                      {label}
                    </button>
                  ))}
                </div>

                <div className="rounded-md border overflow-hidden" style={{ borderColor: 'var(--border)' }}>
                  <div className="flex items-center justify-between px-4 py-2.5 border-b" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
                    <span className="text-[13px] font-medium">{showDraft ? 'AI draft' : 'Humanized'}</span>
                    <button onClick={handleCopy} className="flex items-center gap-1 text-[12px]" style={{ color: 'var(--accent)' }}>
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <div className="p-4">
                    <AnimatePresence mode="wait">
                      <motion.pre key={showDraft ? 'd' : 'h'} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="text-[13px] whitespace-pre-wrap font-sans leading-relaxed">
                        {showDraft ? result.draft : result.humanized}
                      </motion.pre>
                    </AnimatePresence>
                  </div>
                </div>

                {result.changes.length > 0 && !showDraft && (
                  <div className="space-y-2">
                    <p className="text-xs font-medium" style={{ color: 'var(--fg-3)' }}>Changes made</p>
                    {result.changes.map((c, i) => (
                      <div key={i} className="flex items-start gap-2 text-[12px]" style={{ color: 'var(--fg-2)' }}>
                        <ArrowRight className="w-3 h-3 mt-0.5 shrink-0" style={{ color: 'var(--fg-3)' }} />
                        {c}
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            ) : (
              <div className="rounded-md border p-14 text-center" style={{ borderColor: 'var(--border)' }}>
                <Mail className="w-6 h-6 mx-auto mb-2" style={{ color: 'var(--fg-3)' }} />
                <p className="text-[13px]" style={{ color: 'var(--fg-3)' }}>Email appears here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Shell>
  );
}
