'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { FileText, Sparkles, Copy, Check, AlertCircle } from 'lucide-react';
import Shell from '@/components/Shell';
import { loadState, saveState, type AppState, type Application } from '@/lib/store';
import { generateResume } from '@/lib/ai';
import { v4 as uuid } from 'uuid';

export default function GeneratePage() {
  const router = useRouter();
  const [state, setState] = useState<AppState | null>(null);
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [jd, setJd] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ resume: string; matchScore: number } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const s = loadState();
    if (!s.profile.onboarded) { router.replace('/'); return; }
    setState(s);
  }, [router]);

  if (!state) return null;

  const handleGenerate = async () => {
    if (!jd.trim() || loading) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await generateResume(state.profile, state.portfolio, jd);
      setResult(res);

      const app: Application = {
        id: uuid(),
        company: company || 'Unknown Company',
        role: role || 'Unknown Role',
        status: 'applied',
        dateApplied: new Date().toISOString().split('T')[0],
        lastUpdated: new Date().toISOString(),
        notes: '',
        jobDescription: jd,
        generatedResume: res.resume,
        matchScore: res.matchScore,
      };
      const updated: AppState = {
        ...state,
        applications: [...state.applications, app],
      };
      saveState(updated);
      setState(updated);
    } catch {
      setResult({ resume: 'Failed to generate resume. Please try again.', matchScore: 0 });
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (result) {
      navigator.clipboard.writeText(result.resume);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const scoreColor = (score: number) => {
    if (score >= 75) return '#059669';
    if (score >= 50) return '#D97706';
    return '#DC2626';
  };

  return (
    <Shell>
      <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <p className="eyebrow mb-2" style={{ color: 'var(--accent)' }}>Generate</p>
          <h1 className="display text-3xl md:text-4xl mb-1">Tailored Resume</h1>
          <p className="text-sm" style={{ color: 'var(--fg-secondary)' }}>
            Paste a job description and get an AI-tailored resume from your portfolio.
          </p>
        </motion.div>

        {state.portfolio.length === 0 && (
          <div className="flex items-center gap-3 p-4 rounded-xl" style={{ background: 'var(--warning-subtle)' }}>
            <AlertCircle className="w-4 h-4 shrink-0" style={{ color: '#D97706' }} />
            <p className="text-[13px]" style={{ color: '#D97706' }}>
              Your portfolio is empty. Add items for better results.
            </p>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6">
          {/* Input */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-4"
          >
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="eyebrow mb-2 block">Company</label>
                <input
                  value={company}
                  onChange={e => setCompany(e.target.value)}
                  placeholder="e.g. Google"
                  className="input"
                />
              </div>
              <div>
                <label className="eyebrow mb-2 block">Role</label>
                <input
                  value={role}
                  onChange={e => setRole(e.target.value)}
                  placeholder="e.g. SWE Intern"
                  className="input"
                />
              </div>
            </div>
            <div>
              <label className="eyebrow mb-2 block">Job Description</label>
              <textarea
                value={jd}
                onChange={e => setJd(e.target.value)}
                rows={12}
                placeholder="Paste the full job description here..."
                className="input resize-none"
              />
            </div>
            <button
              onClick={handleGenerate}
              disabled={!jd.trim() || loading}
              className="btn-primary w-full justify-center"
              style={{ padding: '14px' }}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate Tailored Resume
                </>
              )}
            </button>
          </motion.div>

          {/* Output */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            {result ? (
              <div className="space-y-4">
                {/* Match score */}
                <div className="card p-5 flex items-center gap-5">
                  <div className="relative w-16 h-16 shrink-0">
                    <svg className="w-16 h-16 -rotate-90" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="15.9" fill="none" stroke="currentColor" strokeWidth="2.5"
                        className="opacity-10" style={{ color: scoreColor(result.matchScore) }} />
                      <circle cx="18" cy="18" r="15.9" fill="none" stroke={scoreColor(result.matchScore)}
                        strokeWidth="2.5" strokeLinecap="round"
                        strokeDasharray={`${result.matchScore} 100`} />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center stat-number text-xl"
                      style={{ color: scoreColor(result.matchScore), fontSize: '18px' }}>
                      {result.matchScore}
                    </span>
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold">Match Score</p>
                    <p className="text-[12px] mt-0.5" style={{ color: 'var(--fg-secondary)' }}>
                      {result.matchScore >= 75 ? 'Great match! Your portfolio aligns well.' :
                       result.matchScore >= 50 ? 'Decent match. Consider adding more relevant items.' :
                       'Low match. Build up your portfolio.'}
                    </p>
                  </div>
                </div>

                {/* Resume */}
                <div className="card overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                      <span className="text-[13px] font-semibold">Generated Resume</span>
                    </div>
                    <button onClick={handleCopy}
                      className="flex items-center gap-1.5 text-[12px] font-medium px-3 py-1.5 rounded-lg"
                      style={{ color: 'var(--accent)', background: 'var(--accent-subtle)' }}>
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                  <div className="p-5 max-h-96 overflow-y-auto">
                    <pre className="text-[13px] whitespace-pre-wrap font-sans leading-relaxed">
                      {result.resume}
                    </pre>
                  </div>
                </div>

                <p className="text-[11px] text-center" style={{ color: 'var(--fg-tertiary)' }}>
                  Application automatically saved to your tracker.
                </p>
              </div>
            ) : (
              <div className="card p-14 text-center">
                <FileText className="w-8 h-8 mx-auto mb-3" style={{ color: 'var(--fg-tertiary)' }} />
                <p className="text-[13px]" style={{ color: 'var(--fg-secondary)' }}>
                  Your generated resume will appear here
                </p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </Shell>
  );
}
