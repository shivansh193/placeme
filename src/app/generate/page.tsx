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
    setLoading(true); setResult(null);
    try {
      const res = await generateResume(state.profile, state.portfolio, jd);
      setResult(res);
      const app: Application = {
        id: uuid(), company: company || 'Unknown', role: role || 'Unknown',
        status: 'applied', dateApplied: new Date().toISOString().split('T')[0],
        lastUpdated: new Date().toISOString(), notes: '',
        jobDescription: jd, generatedResume: res.resume, matchScore: res.matchScore,
      };
      const updated = { ...state, applications: [...state.applications, app] };
      saveState(updated); setState(updated);
    } catch {
      setResult({ resume: 'Failed to generate. Please try again.', matchScore: 0 });
    } finally { setLoading(false); }
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.resume);
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  const scoreColor = (s: number) => s >= 75 ? 'var(--green)' : s >= 50 ? 'var(--amber)' : 'var(--red)';

  return (
    <Shell>
      <div className="max-w-3xl mx-auto px-6 py-10">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="display text-4xl mb-1">Generate Resume</h1>
          <p className="text-sm mb-8" style={{ color: 'var(--fg-2)' }}>
            Paste a job description to get a tailored resume from your portfolio.
          </p>
        </motion.div>

        {state.portfolio.length === 0 && (
          <div className="flex items-center gap-2.5 p-3 rounded-md border mb-6"
            style={{ borderColor: 'var(--border)', color: 'var(--amber)' }}>
            <AlertCircle className="w-4 h-4 shrink-0" />
            <p className="text-[13px]">Portfolio is empty. Add items for better results.</p>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--fg-2)' }}>Company</label>
                <input value={company} onChange={e => setCompany(e.target.value)} placeholder="Google"
                  className="w-full px-3 py-2 rounded-md border text-sm outline-none"
                  style={{ borderColor: 'var(--border)', background: 'var(--bg)', color: 'var(--fg)' }} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--fg-2)' }}>Role</label>
                <input value={role} onChange={e => setRole(e.target.value)} placeholder="SWE Intern"
                  className="w-full px-3 py-2 rounded-md border text-sm outline-none"
                  style={{ borderColor: 'var(--border)', background: 'var(--bg)', color: 'var(--fg)' }} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--fg-2)' }}>Job description</label>
              <textarea value={jd} onChange={e => setJd(e.target.value)} rows={14}
                placeholder="Paste the full job description..."
                className="w-full px-3 py-2 rounded-md border text-sm outline-none resize-none"
                style={{ borderColor: 'var(--border)', background: 'var(--bg)', color: 'var(--fg)' }} />
            </div>
            <button onClick={handleGenerate} disabled={!jd.trim() || loading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium text-white cursor-pointer disabled:opacity-40"
              style={{ background: 'var(--accent)' }}>
              {loading ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full" style={{ animation: 'spin 0.6s linear infinite' }} /> Generating...</>
              ) : (
                <><Sparkles className="w-4 h-4" /> Generate</>
              )}
            </button>
          </div>

          <div>
            {result ? (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                <div className="flex items-center gap-4 p-4 rounded-md border" style={{ borderColor: 'var(--border)' }}>
                  <div className="relative w-14 h-14 shrink-0">
                    <svg className="w-14 h-14 -rotate-90" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="15.9" fill="none" stroke="var(--border)" strokeWidth="2" />
                      <circle cx="18" cy="18" r="15.9" fill="none" stroke={scoreColor(result.matchScore)}
                        strokeWidth="2" strokeLinecap="round" strokeDasharray={`${result.matchScore} 100`} />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold"
                      style={{ color: scoreColor(result.matchScore) }}>{result.matchScore}%</span>
                  </div>
                  <div>
                    <p className="text-[13px] font-medium">Match score</p>
                    <p className="text-[12px]" style={{ color: 'var(--fg-2)' }}>
                      {result.matchScore >= 75 ? 'Strong alignment with the role.' : result.matchScore >= 50 ? 'Decent match. Add more portfolio items.' : 'Low match.'}
                    </p>
                  </div>
                </div>

                <div className="rounded-md border overflow-hidden" style={{ borderColor: 'var(--border)' }}>
                  <div className="flex items-center justify-between px-4 py-2.5 border-b" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
                    <span className="text-[13px] font-medium">Resume</span>
                    <button onClick={handleCopy} className="flex items-center gap-1 text-[12px]" style={{ color: 'var(--accent)' }}>
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <div className="p-4 max-h-96 overflow-y-auto">
                    <pre className="text-[13px] whitespace-pre-wrap font-sans leading-relaxed">{result.resume}</pre>
                  </div>
                </div>

                <p className="text-[11px] text-center" style={{ color: 'var(--fg-3)' }}>Saved to tracker automatically.</p>
              </motion.div>
            ) : (
              <div className="rounded-md border p-14 text-center" style={{ borderColor: 'var(--border)' }}>
                <FileText className="w-6 h-6 mx-auto mb-2" style={{ color: 'var(--fg-3)' }} />
                <p className="text-[13px]" style={{ color: 'var(--fg-3)' }}>Resume appears here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Shell>
  );
}
