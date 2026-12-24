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
    if (score >= 75) return '#10B981';
    if (score >= 50) return '#F59E0B';
    return '#EF4444';
  };

  const scoreGradient = (score: number) => {
    if (score >= 75) return 'linear-gradient(135deg, #10B981, #06B6D4)';
    if (score >= 50) return 'linear-gradient(135deg, #F59E0B, #F97316)';
    return 'linear-gradient(135deg, #EF4444, #EC4899)';
  };

  return (
    <Shell>
      <div className="max-w-4xl mx-auto p-6 md:p-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Generate Resume</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
            Paste a job description and get a tailored resume from your portfolio.
          </p>
        </div>

        {state.portfolio.length === 0 && (
          <div className="flex items-center gap-3 p-4 rounded-xl border"
            style={{ background: 'var(--warning-bg)', borderColor: 'var(--color-warning)', color: 'var(--color-warning)' }}>
            <AlertCircle className="w-5 h-5 shrink-0" />
            <div className="text-sm">
              <p className="font-medium">Your portfolio is empty</p>
              <p className="opacity-80">Add some items to your portfolio first for better results.</p>
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6">
          {/* Input side */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--muted)' }}>Company</label>
                <input
                  value={company}
                  onChange={e => setCompany(e.target.value)}
                  placeholder="e.g. Google"
                  className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all"
                  style={{ background: 'var(--card)', borderColor: 'var(--border-color)', color: 'var(--foreground)' }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--muted)' }}>Role</label>
                <input
                  value={role}
                  onChange={e => setRole(e.target.value)}
                  placeholder="e.g. SWE Intern"
                  className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all"
                  style={{ background: 'var(--card)', borderColor: 'var(--border-color)', color: 'var(--foreground)' }}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--muted)' }}>Job Description</label>
              <textarea
                value={jd}
                onChange={e => setJd(e.target.value)}
                rows={12}
                placeholder="Paste the full job description here..."
                className="w-full px-4 py-3 rounded-xl border text-sm outline-none resize-none transition-all"
                style={{ background: 'var(--card)', borderColor: 'var(--border-color)', color: 'var(--foreground)' }}
              />
            </div>
            <button
              onClick={handleGenerate}
              disabled={!jd.trim() || loading}
              className="btn-primary w-full flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-sm font-medium"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Tailored Resume</span>
                </>
              )}
            </button>
          </div>

          {/* Output side */}
          <div>
            {result ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                {/* Match score */}
                <div className="glass-card p-5 flex items-center gap-5">
                  <div className="relative w-16 h-16">
                    <svg className="w-16 h-16 -rotate-90" viewBox="0 0 36 36">
                      <path
                        stroke="currentColor"
                        className="opacity-10"
                        style={{ color: scoreColor(result.matchScore) }}
                        strokeWidth="3" fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                      <path
                        stroke="url(#scoreGrad)"
                        strokeWidth="3" fill="none" strokeLinecap="round"
                        strokeDasharray={`${result.matchScore}, 100`}
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                      <defs>
                        <linearGradient id="scoreGrad" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor={scoreColor(result.matchScore)} />
                          <stop offset="100%" stopColor={result.matchScore >= 75 ? '#06B6D4' : result.matchScore >= 50 ? '#F97316' : '#EC4899'} />
                        </linearGradient>
                      </defs>
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-sm font-bold"
                      style={{ color: scoreColor(result.matchScore) }}>
                      {result.matchScore}%
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-bold">Match Score</p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
                      {result.matchScore >= 75 ? 'Great match! Your portfolio aligns well.' :
                       result.matchScore >= 50 ? 'Decent match. Consider adding more relevant items.' :
                       'Low match. Build up your portfolio for better results.'}
                    </p>
                  </div>
                </div>

                {/* Resume */}
                <div className="glass-card overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-3.5 border-b"
                    style={{ borderColor: 'var(--border-color)' }}>
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4" style={{ color: 'var(--color-accent)' }} />
                      <span className="text-sm font-semibold">Generated Resume</span>
                    </div>
                    <button onClick={handleCopy}
                      className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-all"
                      style={{ color: 'var(--color-accent)', background: 'var(--accent-bg)' }}>
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                  <div className="p-5 max-h-96 overflow-y-auto">
                    <pre className="text-sm whitespace-pre-wrap font-sans leading-relaxed"
                      style={{ color: 'var(--foreground)' }}>
                      {result.resume}
                    </pre>
                  </div>
                </div>

                <p className="text-xs text-center font-medium" style={{ color: 'var(--muted-2)' }}>
                  Application automatically saved to your tracker.
                </p>
              </motion.div>
            ) : (
              <div className="glass-card p-14 text-center">
                <div className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ background: 'var(--glow)' }}>
                  <FileText className="w-7 h-7" style={{ color: 'var(--muted-2)' }} />
                </div>
                <p className="text-sm font-medium" style={{ color: 'var(--muted)' }}>
                  Your generated resume will appear here
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Shell>
  );
}
