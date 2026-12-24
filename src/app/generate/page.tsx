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
    if (score >= 75) return 'var(--color-success)';
    if (score >= 50) return 'var(--color-warning)';
    return 'var(--color-danger)';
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
                <label className="block text-sm font-medium mb-1.5">Company</label>
                <input
                  value={company}
                  onChange={e => setCompany(e.target.value)}
                  placeholder="e.g. Google"
                  className="w-full px-4 py-2.5 rounded-lg border text-sm outline-none"
                  style={{ background: 'var(--card)', borderColor: 'var(--border-color)', color: 'var(--foreground)' }}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Role</label>
                <input
                  value={role}
                  onChange={e => setRole(e.target.value)}
                  placeholder="e.g. SWE Intern"
                  className="w-full px-4 py-2.5 rounded-lg border text-sm outline-none"
                  style={{ background: 'var(--card)', borderColor: 'var(--border-color)', color: 'var(--foreground)' }}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Job Description</label>
              <textarea
                value={jd}
                onChange={e => setJd(e.target.value)}
                rows={12}
                placeholder="Paste the full job description here..."
                className="w-full px-4 py-3 rounded-lg border text-sm outline-none resize-none"
                style={{ background: 'var(--card)', borderColor: 'var(--border-color)', color: 'var(--foreground)' }}
              />
            </div>
            <button
              onClick={handleGenerate}
              disabled={!jd.trim() || loading}
              className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-medium transition-all disabled:opacity-40"
              style={{ background: 'var(--color-accent)' }}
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
                <div className="rounded-xl border p-4 flex items-center gap-4"
                  style={{ background: 'var(--card)', borderColor: 'var(--border-color)' }}>
                  <div className="relative w-16 h-16">
                    <svg className="w-16 h-16 -rotate-90" viewBox="0 0 36 36">
                      <path className="stroke-current opacity-20"
                        style={{ color: scoreColor(result.matchScore) }}
                        strokeWidth="3" fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                      <path className="stroke-current"
                        style={{ color: scoreColor(result.matchScore) }}
                        strokeWidth="3" fill="none" strokeLinecap="round"
                        strokeDasharray={`${result.matchScore}, 100`}
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-sm font-bold"
                      style={{ color: scoreColor(result.matchScore) }}>
                      {result.matchScore}%
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Match Score</p>
                    <p className="text-xs" style={{ color: 'var(--muted)' }}>
                      {result.matchScore >= 75 ? 'Great match! Your portfolio aligns well.' :
                       result.matchScore >= 50 ? 'Decent match. Consider adding more relevant items.' :
                       'Low match. Build up your portfolio for better results.'}
                    </p>
                  </div>
                </div>

                {/* Resume */}
                <div className="rounded-xl border overflow-hidden"
                  style={{ background: 'var(--card)', borderColor: 'var(--border-color)' }}>
                  <div className="flex items-center justify-between px-4 py-3 border-b"
                    style={{ borderColor: 'var(--border-color)' }}>
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4" style={{ color: 'var(--color-accent)' }} />
                      <span className="text-sm font-medium">Generated Resume</span>
                    </div>
                    <button onClick={handleCopy}
                      className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg transition-colors"
                      style={{ color: 'var(--color-accent)' }}>
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                  <div className="p-4 max-h-96 overflow-y-auto">
                    <pre className="text-sm whitespace-pre-wrap font-sans leading-relaxed"
                      style={{ color: 'var(--foreground)' }}>
                      {result.resume}
                    </pre>
                  </div>
                </div>

                <p className="text-xs text-center" style={{ color: 'var(--muted)' }}>
                  Application automatically saved to your tracker.
                </p>
              </motion.div>
            ) : (
              <div className="rounded-xl border p-12 text-center"
                style={{ background: 'var(--card)', borderColor: 'var(--border-color)' }}>
                <FileText className="w-10 h-10 mx-auto mb-3" style={{ color: 'var(--muted-2)' }} />
                <p className="text-sm" style={{ color: 'var(--muted)' }}>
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
