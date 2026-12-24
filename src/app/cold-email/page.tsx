'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail, Sparkles, Copy, Check, ArrowRight, Building2,
  AlertCircle,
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
    setLoading(true);
    setResult(null);
    try {
      const res = await generateColdEmail(state.profile, selectedApp, state.portfolio);
      setResult(res);

      const updated: AppState = {
        ...state,
        applications: state.applications.map(a =>
          a.id === selectedApp.id ? { ...a, coldEmail: res.humanized, lastUpdated: new Date().toISOString() } : a
        ),
      };
      saveState(updated);
      setState(updated);
    } catch {
      setResult({ draft: 'Failed to generate email.', humanized: 'Failed to generate email.', changes: [] });
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (result) {
      navigator.clipboard.writeText(showDraft ? result.draft : result.humanized);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <Shell>
      <div className="max-w-4xl mx-auto p-6 md:p-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Cold Email Drafter</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
            Generate a personalized cold email, then humanize it to remove AI patterns.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Select application */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--muted)' }}>Select an Application</label>
              {state.applications.length === 0 ? (
                <div className="flex items-center gap-3 p-4 rounded-xl border"
                  style={{ background: 'var(--warning-bg)', borderColor: 'var(--color-warning)', color: 'var(--color-warning)' }}>
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <p className="text-sm">Add applications in the tracker first.</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {state.applications.map(app => (
                    <button
                      key={app.id}
                      onClick={() => setSelectedApp(app)}
                      className="w-full text-left p-4 rounded-xl border transition-all"
                      style={{
                        background: selectedApp?.id === app.id ? 'var(--accent-bg)' : 'var(--card)',
                        borderColor: selectedApp?.id === app.id ? 'var(--color-accent)' : 'var(--border-color)',
                        boxShadow: selectedApp?.id === app.id ? '0 0 0 1px var(--color-accent)' : 'none',
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                          style={{ background: selectedApp?.id === app.id ? 'linear-gradient(135deg, var(--gradient-from), var(--gradient-to))' : 'var(--glow)' }}>
                          <Building2 className="w-4 h-4" style={{ color: selectedApp?.id === app.id ? 'white' : 'var(--muted)' }} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold truncate">{app.company}</p>
                          <p className="text-xs" style={{ color: 'var(--muted)' }}>{app.role}</p>
                        </div>
                        {app.coldEmail && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full shrink-0 font-semibold"
                            style={{ background: 'var(--success-bg)', color: 'var(--color-success)' }}>
                            Drafted
                          </span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={handleGenerate}
              disabled={!selectedApp || loading}
              className="btn-primary w-full flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-sm font-medium"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Generating &amp; Humanizing...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Cold Email</span>
                </>
              )}
            </button>
          </div>

          {/* Result */}
          <div>
            {result ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                {/* Toggle */}
                <div className="flex items-center gap-1 p-1 rounded-xl glass-card">
                  <button
                    onClick={() => setShowDraft(false)}
                    className="flex-1 py-2.5 rounded-lg text-xs font-semibold transition-all"
                    style={{
                      background: !showDraft ? 'linear-gradient(135deg, var(--gradient-from), var(--gradient-to))' : 'transparent',
                      color: !showDraft ? 'white' : 'var(--muted)',
                    }}
                  >
                    Humanized
                  </button>
                  <button
                    onClick={() => setShowDraft(true)}
                    className="flex-1 py-2.5 rounded-lg text-xs font-semibold transition-all"
                    style={{
                      background: showDraft ? 'var(--card-hover)' : 'transparent',
                      color: showDraft ? 'var(--foreground)' : 'var(--muted-2)',
                    }}
                  >
                    Original Draft
                  </button>
                </div>

                {/* Email content */}
                <div className="glass-card overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-3.5 border-b"
                    style={{ borderColor: 'var(--border-color)' }}>
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4" style={{ color: 'var(--color-accent)' }} />
                      <span className="text-sm font-semibold">
                        {showDraft ? 'AI Draft' : 'Humanized Email'}
                      </span>
                    </div>
                    <button onClick={handleCopy}
                      className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-all"
                      style={{ color: 'var(--color-accent)', background: 'var(--accent-bg)' }}>
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                  <div className="p-5">
                    <AnimatePresence mode="wait">
                      <motion.pre
                        key={showDraft ? 'draft' : 'humanized'}
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="text-sm whitespace-pre-wrap font-sans leading-relaxed"
                        style={{ color: 'var(--foreground)' }}
                      >
                        {showDraft ? result.draft : result.humanized}
                      </motion.pre>
                    </AnimatePresence>
                  </div>
                </div>

                {/* Changes list */}
                {result.changes.length > 0 && !showDraft && (
                  <div className="glass-card p-5">
                    <p className="text-xs font-bold mb-3 gradient-text">
                      Humanization Changes
                    </p>
                    <ul className="space-y-2.5">
                      {result.changes.map((change, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-xs" style={{ color: 'var(--muted)' }}>
                          <ArrowRight className="w-3 h-3 mt-0.5 shrink-0" style={{ color: 'var(--color-accent)' }} />
                          {change}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </motion.div>
            ) : (
              <div className="glass-card p-14 text-center">
                <div className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ background: 'var(--glow)' }}>
                  <Mail className="w-7 h-7" style={{ color: 'var(--muted-2)' }} />
                </div>
                <p className="text-sm font-medium" style={{ color: 'var(--muted)' }}>
                  Select an application and generate a cold email
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Shell>
  );
}
