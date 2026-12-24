'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail, Sparkles, Copy, Check, ArrowRight, Building2,
  Eye, EyeOff, AlertCircle,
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
              <label className="block text-sm font-medium mb-2">Select an Application</label>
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
                      className="w-full text-left p-3.5 rounded-xl border transition-colors"
                      style={{
                        background: selectedApp?.id === app.id ? 'var(--accent-bg)' : 'var(--card)',
                        borderColor: selectedApp?.id === app.id ? 'var(--color-accent)' : 'var(--border-color)',
                      }}
                    >
                      <div className="flex items-center gap-2.5">
                        <Building2 className="w-4 h-4 shrink-0" style={{ color: 'var(--muted)' }} />
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{app.company}</p>
                          <p className="text-xs" style={{ color: 'var(--muted)' }}>{app.role}</p>
                        </div>
                        {app.coldEmail && (
                          <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full shrink-0"
                            style={{ background: 'var(--success-bg)', color: 'var(--color-success)' }}>
                            Email drafted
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
              className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-medium transition-all disabled:opacity-40"
              style={{ background: 'var(--color-accent)' }}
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
                <div className="flex items-center gap-2 p-1 rounded-lg" style={{ background: 'var(--card-hover, var(--background))' }}>
                  <button
                    onClick={() => setShowDraft(false)}
                    className="flex-1 py-2 rounded-md text-xs font-medium transition-colors"
                    style={{
                      background: !showDraft ? 'var(--card)' : 'transparent',
                      color: !showDraft ? 'var(--color-accent)' : 'var(--muted)',
                      boxShadow: !showDraft ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
                    }}
                  >
                    Humanized
                  </button>
                  <button
                    onClick={() => setShowDraft(true)}
                    className="flex-1 py-2 rounded-md text-xs font-medium transition-colors"
                    style={{
                      background: showDraft ? 'var(--card)' : 'transparent',
                      color: showDraft ? 'var(--muted)' : 'var(--muted-2)',
                      boxShadow: showDraft ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
                    }}
                  >
                    Original Draft
                  </button>
                </div>

                {/* Email content */}
                <div className="rounded-xl border overflow-hidden"
                  style={{ background: 'var(--card)', borderColor: 'var(--border-color)' }}>
                  <div className="flex items-center justify-between px-4 py-3 border-b"
                    style={{ borderColor: 'var(--border-color)' }}>
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4" style={{ color: 'var(--color-accent)' }} />
                      <span className="text-sm font-medium">
                        {showDraft ? 'AI Draft' : 'Humanized Email'}
                      </span>
                    </div>
                    <button onClick={handleCopy}
                      className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg"
                      style={{ color: 'var(--color-accent)' }}>
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                  <div className="p-4">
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
                  <div className="rounded-xl border p-4"
                    style={{ background: 'var(--card)', borderColor: 'var(--border-color)' }}>
                    <p className="text-xs font-semibold mb-3" style={{ color: 'var(--color-accent)' }}>
                      Humanization Changes
                    </p>
                    <ul className="space-y-2">
                      {result.changes.map((change, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs" style={{ color: 'var(--muted)' }}>
                          <ArrowRight className="w-3 h-3 mt-0.5 shrink-0" style={{ color: 'var(--color-accent)' }} />
                          {change}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </motion.div>
            ) : (
              <div className="rounded-xl border p-12 text-center"
                style={{ background: 'var(--card)', borderColor: 'var(--border-color)' }}>
                <Mail className="w-10 h-10 mx-auto mb-3" style={{ color: 'var(--muted-2)' }} />
                <p className="text-sm" style={{ color: 'var(--muted)' }}>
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
