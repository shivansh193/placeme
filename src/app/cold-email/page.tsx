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
      <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <p className="eyebrow mb-2" style={{ color: 'var(--accent)' }}>Outreach</p>
          <h1 className="display text-3xl md:text-4xl mb-1">Cold Email</h1>
          <p className="text-sm" style={{ color: 'var(--fg-secondary)' }}>
            Generate a personalized cold email, then humanize it to remove AI patterns.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Select application */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-4"
          >
            <p className="eyebrow">Select an Application</p>
            {state.applications.length === 0 ? (
              <div className="flex items-center gap-3 p-4 rounded-xl" style={{ background: 'var(--warning-subtle)' }}>
                <AlertCircle className="w-4 h-4 shrink-0" style={{ color: '#D97706' }} />
                <p className="text-[13px]" style={{ color: '#D97706' }}>Add applications in the tracker first.</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {state.applications.map(app => (
                  <button
                    key={app.id}
                    onClick={() => setSelectedApp(app)}
                    className="w-full text-left p-3.5 rounded-lg border transition-all"
                    style={{
                      background: selectedApp?.id === app.id ? 'var(--accent-subtle)' : 'var(--surface-raised)',
                      borderColor: selectedApp?.id === app.id ? 'var(--accent)' : 'var(--border)',
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                        style={{ background: selectedApp?.id === app.id ? 'var(--accent)' : 'var(--surface-hover)' }}>
                        <Building2 className="w-4 h-4" style={{ color: selectedApp?.id === app.id ? 'white' : 'var(--fg-tertiary)' }} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] font-semibold truncate">{app.company}</p>
                        <p className="text-[12px]" style={{ color: 'var(--fg-tertiary)' }}>{app.role}</p>
                      </div>
                      {app.coldEmail && (
                        <span className="pill" style={{ background: 'var(--success-subtle)', color: '#059669' }}>
                          Drafted
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}

            <button
              onClick={handleGenerate}
              disabled={!selectedApp || loading}
              className="btn-primary w-full justify-center"
              style={{ padding: '14px' }}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Generating &amp; Humanizing...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate Cold Email
                </>
              )}
            </button>
          </motion.div>

          {/* Result */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            {result ? (
              <div className="space-y-4">
                {/* Toggle */}
                <div className="flex items-center gap-1 p-1 rounded-lg card">
                  <button
                    onClick={() => setShowDraft(false)}
                    className="flex-1 py-2.5 rounded-md text-[12px] font-semibold transition-all"
                    style={{
                      background: !showDraft ? 'var(--accent)' : 'transparent',
                      color: !showDraft ? 'white' : 'var(--fg-tertiary)',
                    }}
                  >
                    Humanized
                  </button>
                  <button
                    onClick={() => setShowDraft(true)}
                    className="flex-1 py-2.5 rounded-md text-[12px] font-semibold transition-all"
                    style={{
                      background: showDraft ? 'var(--surface-hover)' : 'transparent',
                      color: showDraft ? 'var(--fg)' : 'var(--fg-tertiary)',
                    }}
                  >
                    Original Draft
                  </button>
                </div>

                {/* Email content */}
                <div className="card overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                      <span className="text-[13px] font-semibold">
                        {showDraft ? 'AI Draft' : 'Humanized Email'}
                      </span>
                    </div>
                    <button onClick={handleCopy}
                      className="flex items-center gap-1.5 text-[12px] font-medium px-3 py-1.5 rounded-lg"
                      style={{ color: 'var(--accent)', background: 'var(--accent-subtle)' }}>
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                  <div className="p-5">
                    <AnimatePresence mode="wait">
                      <motion.pre
                        key={showDraft ? 'draft' : 'humanized'}
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="text-[13px] whitespace-pre-wrap font-sans leading-relaxed"
                      >
                        {showDraft ? result.draft : result.humanized}
                      </motion.pre>
                    </AnimatePresence>
                  </div>
                </div>

                {/* Changes list */}
                {result.changes.length > 0 && !showDraft && (
                  <div className="card p-5">
                    <p className="eyebrow mb-3" style={{ color: 'var(--accent)' }}>
                      Humanization Changes
                    </p>
                    <ul className="space-y-2.5">
                      {result.changes.map((change, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-[12px]" style={{ color: 'var(--fg-secondary)' }}>
                          <ArrowRight className="w-3 h-3 mt-0.5 shrink-0" style={{ color: 'var(--accent)' }} />
                          {change}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <div className="card p-14 text-center">
                <Mail className="w-8 h-8 mx-auto mb-3" style={{ color: 'var(--fg-tertiary)' }} />
                <p className="text-[13px]" style={{ color: 'var(--fg-secondary)' }}>
                  Select an application and generate a cold email
                </p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </Shell>
  );
}
