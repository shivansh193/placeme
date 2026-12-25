'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { FileText, Sparkles, Copy, Check, AlertCircle } from 'lucide-react';
import Shell from '@/components/Shell';
import { loadState, saveState, type AppState, type Application } from '@/lib/store';
import { generateResume } from '@/lib/ai';
import { v4 as uuid } from 'uuid';

const fadeUp = { hidden: { opacity: 0, y: 8 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } };
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.06 } } };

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
    if (!s.profile.onboarded) { router.replace('/app'); return; }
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
      <div className="max-w-[720px] mx-auto px-6 md:px-12 py-12">
        <motion.div variants={stagger} initial="hidden" animate="visible">
          <motion.h1 variants={fadeUp} className="display text-4xl mb-1" style={{ color: 'var(--fg)' }}>
            Generate Resume
          </motion.h1>
          <motion.p variants={fadeUp} className="text-sm mb-10" style={{ color: 'var(--fg-muted)' }}>
            Paste a job description to get a tailored resume from your portfolio.
          </motion.p>
        </motion.div>

        {state.portfolio.length === 0 && (
          <div className="flex items-center gap-2.5 py-3 border-b mb-6"
            style={{ borderColor: 'var(--border)', color: 'var(--amber)' }}>
            <AlertCircle className="w-4 h-4 shrink-0" />
            <p className="text-[13px]">Portfolio is empty. Add items for better results.</p>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-10">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="section-label block mb-1.5" style={{ fontSize: '11px' }}>Company</label>
                <input value={company} onChange={e => setCompany(e.target.value)} placeholder="Google"
                  className="w-full px-3 py-2.5 border text-sm outline-none"
                  style={{ borderColor: 'var(--border)', background: 'var(--bg)', color: 'var(--fg)', borderRadius: 0 }} />
              </div>
              <div>
                <label className="section-label block mb-1.5" style={{ fontSize: '11px' }}>Role</label>
                <input value={role} onChange={e => setRole(e.target.value)} placeholder="SWE Intern"
                  className="w-full px-3 py-2.5 border text-sm outline-none"
                  style={{ borderColor: 'var(--border)', background: 'var(--bg)', color: 'var(--fg)', borderRadius: 0 }} />
              </div>
            </div>
            <div>
              <label className="section-label block mb-1.5" style={{ fontSize: '11px' }}>Job description</label>
              <textarea value={jd} onChange={e => setJd(e.target.value)} rows={14}
                placeholder="Paste the full job description..."
                className="w-full px-3 py-2.5 border text-sm outline-none resize-none"
                style={{ borderColor: 'var(--border)', background: 'var(--bg)', color: 'var(--fg)', borderRadius: 0 }} />
            </div>
            <button onClick={handleGenerate} disabled={!jd.trim() || loading}
              className="w-full inline-flex items-center justify-center gap-2 py-3 text-sm font-medium cursor-pointer disabled:opacity-40"
              style={{ background: 'var(--btn-bg)', color: 'var(--btn-fg)', borderRadius: 0, border: 'none' }}>
              {loading ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full" style={{ animation: 'spin 0.6s linear infinite' }} /> Generating...</>
              ) : (
                <><Sparkles className="w-4 h-4" /> Generate</>
              )}
            </button>
          </div>

          <div>
            {loading ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="border" style={{ borderColor: 'var(--border)', borderRadius: '4px' }}>
                <div className="px-4 py-2.5 border-b" style={{ borderColor: 'var(--border)' }}>
                  <span className="section-label" style={{ fontSize: '11px' }}>Generating</span>
                </div>
                <div className="p-4 space-y-3">
                  {[100, 85, 92, 70, 88, 60, 95, 75, 80].map((w, i) => (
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
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                <div className="flex items-center gap-4 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
                  <div className="text-center">
                    <p className="display" style={{ fontSize: '48px', color: scoreColor(result.matchScore) }}>{result.matchScore}</p>
                    <p className="section-label" style={{ fontSize: '11px' }}>Match %</p>
                  </div>
                  <p className="text-[13px]" style={{ color: 'var(--body)' }}>
                    {result.matchScore >= 75 ? 'Strong alignment with the role.' : result.matchScore >= 50 ? 'Decent match. Add more portfolio items.' : 'Low match.'}
                  </p>
                </div>

                <div className="border" style={{ borderColor: 'var(--border)', borderRadius: '4px' }}>
                  <div className="flex items-center justify-between px-4 py-2.5 border-b" style={{ borderColor: 'var(--border)' }}>
                    <span className="section-label" style={{ fontSize: '11px' }}>Resume</span>
                    <button onClick={handleCopy} className="flex items-center gap-1 text-[12px] no-underline hover:underline"
                      style={{ color: 'var(--accent)' }}>
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <div className="p-4 max-h-96 overflow-y-auto">
                    <pre className="text-[13px] whitespace-pre-wrap font-sans leading-relaxed" style={{ color: 'var(--body)' }}>{result.resume}</pre>
                  </div>
                </div>

                <p className="text-[11px] text-center" style={{ color: 'var(--fg-muted)' }}>Saved to tracker automatically.</p>
              </motion.div>
            ) : (
              <div className="border p-14 text-center" style={{ borderColor: 'var(--border)', borderRadius: '4px' }}>
                <FileText className="w-6 h-6 mx-auto mb-2" style={{ color: 'var(--fg-muted)' }} />
                <p className="text-[13px]" style={{ color: 'var(--fg-muted)' }}>Resume appears here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Shell>
  );
}
