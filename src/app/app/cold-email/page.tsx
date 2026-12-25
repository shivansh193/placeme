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

const fadeUp = { hidden: { opacity: 0, y: 8 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } };
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.06 } } };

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
    if (!s.profile.onboarded) { router.replace('/app'); return; }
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
      <div className="max-w-[720px] mx-auto px-6 md:px-12 py-12">
        <motion.div variants={stagger} initial="hidden" animate="visible">
          <motion.h1 variants={fadeUp} className="display text-4xl mb-1" style={{ color: 'var(--fg)' }}>
            Cold Email
          </motion.h1>
          <motion.p variants={fadeUp} className="text-sm mb-10" style={{ color: 'var(--fg-muted)' }}>
            Generate a personalized email, then humanize it.
          </motion.p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-10">
          {/* Left */}
          <div className="space-y-4">
            <p className="section-label" style={{ fontSize: '12px' }}>Select application</p>
            {state.applications.length === 0 ? (
              <div className="flex items-center gap-2.5 py-3 border-b" style={{ borderColor: 'var(--border)', color: 'var(--amber)' }}>
                <AlertCircle className="w-4 h-4 shrink-0" />
                <p className="text-[13px]">Add applications first.</p>
              </div>
            ) : (
              <div className="border-t max-h-72 overflow-y-auto" style={{ borderColor: 'var(--border)' }}>
                {state.applications.map(app => (
                  <button key={app.id} onClick={() => setSelectedApp(app)}
                    className="w-full text-left py-3 border-b transition-colors"
                    style={{
                      borderColor: 'var(--border)',
                      background: selectedApp?.id === app.id ? 'var(--surface)' : 'transparent',
                    }}>
                    <div className="flex items-center gap-2.5">
                      <Building2 className="w-4 h-4 shrink-0" style={{ color: 'var(--fg-muted)' }} />
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] font-medium truncate" style={{ color: 'var(--fg)' }}>{app.company}</p>
                        <p className="text-[12px]" style={{ color: 'var(--fg-muted)' }}>{app.role}</p>
                      </div>
                      {app.coldEmail && <span className="text-[11px]" style={{ color: 'var(--green)' }}>Drafted</span>}
                    </div>
                  </button>
                ))}
              </div>
            )}

            <button onClick={handleGenerate} disabled={!selectedApp || loading}
              className="w-full inline-flex items-center justify-center gap-2 py-3 text-sm font-medium cursor-pointer disabled:opacity-40"
              style={{ background: 'var(--btn-bg)', color: 'var(--btn-fg)', borderRadius: 0, border: 'none' }}>
              {loading ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full" style={{ animation: 'spin 0.6s linear infinite' }} /> Generating...</>
              ) : (
                <><Sparkles className="w-4 h-4" /> Generate email</>
              )}
            </button>
          </div>

          {/* Right */}
          <div>
            {loading ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="border" style={{ borderColor: 'var(--border)', borderRadius: '4px' }}>
                <div className="px-4 py-2.5 border-b" style={{ borderColor: 'var(--border)' }}>
                  <span className="section-label" style={{ fontSize: '11px' }}>Drafting</span>
                </div>
                <div className="p-4 space-y-3">
                  {[90, 100, 75, 95, 60, 85, 70, 100, 50].map((w, i) => (
                    <div key={i} className="rounded" style={{
                      width: `${w}%`, height: '12px',
                      background: 'var(--surface)',
                      animation: `pulse 1.5s ease-in-out ${i * 0.1}s infinite`,
                    }} />
                  ))}
                </div>
                <style>{`@keyframes pulse { 0%,100% { opacity: 0.4; } 50% { opacity: 1; } }`}</style>
              </motion.div>
            ) : result ? (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                <div className="flex gap-0 border" style={{ borderColor: 'var(--border)', borderRadius: '4px' }}>
                  {['Humanized', 'Original'].map((label, i) => (
                    <button key={label}
                      onClick={() => setShowDraft(i === 1)}
                      className="flex-1 py-2 text-[12px] font-medium transition-colors border-r last:border-r-0"
                      style={{
                        background: (i === 0 ? !showDraft : showDraft) ? 'var(--surface)' : 'transparent',
                        color: (i === 0 ? !showDraft : showDraft) ? 'var(--fg)' : 'var(--fg-muted)',
                        borderColor: 'var(--border)',
                        borderRadius: 0,
                      }}>
                      {label}
                    </button>
                  ))}
                </div>

                <div className="border overflow-hidden" style={{ borderColor: 'var(--border)', borderRadius: '4px' }}>
                  <div className="flex items-center justify-between px-4 py-2.5 border-b" style={{ borderColor: 'var(--border)' }}>
                    <span className="section-label" style={{ fontSize: '11px' }}>{showDraft ? 'AI draft' : 'Humanized'}</span>
                    <button onClick={handleCopy} className="flex items-center gap-1 text-[12px] no-underline hover:underline"
                      style={{ color: 'var(--accent)' }}>
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <div className="p-4">
                    <AnimatePresence mode="wait">
                      <motion.pre key={showDraft ? 'd' : 'h'} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="text-[13px] whitespace-pre-wrap font-sans leading-relaxed" style={{ color: 'var(--body)' }}>
                        {showDraft ? result.draft : result.humanized}
                      </motion.pre>
                    </AnimatePresence>
                  </div>
                </div>

                {result.changes.length > 0 && !showDraft && (
                  <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
                    <p className="section-label" style={{ fontSize: '11px' }}>Changes made</p>
                    {result.changes.map((c, i) => (
                      <div key={i} className="flex items-start gap-2 text-[12px]" style={{ color: 'var(--body)' }}>
                        <ArrowRight className="w-3 h-3 mt-0.5 shrink-0" style={{ color: 'var(--fg-muted)' }} />
                        {c}
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            ) : (
              <div className="border p-14 text-center" style={{ borderColor: 'var(--border)', borderRadius: '4px' }}>
                <Mail className="w-6 h-6 mx-auto mb-2" style={{ color: 'var(--fg-muted)' }} />
                <p className="text-[13px]" style={{ color: 'var(--fg-muted)' }}>Email appears here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Shell>
  );
}
