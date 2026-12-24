'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Briefcase, GraduationCap, Code2 } from 'lucide-react';
import { loadState, saveState } from '@/lib/store';

export default function Onboarding() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ name: '', targetRole: '', experience: '' });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const state = loadState();
    if (state.profile.onboarded) { router.replace('/dashboard'); return; }
    setLoaded(true);
  }, [router]);

  const handleSubmit = () => {
    if (!form.name.trim() || !form.targetRole.trim()) return;
    const state = loadState();
    state.profile = { ...state.profile, ...form, onboarded: true };
    saveState(state);
    router.push('/dashboard');
  };

  if (!loaded) return null;

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg)' }}>
      <AnimatePresence mode="wait">
        {step === 0 ? (
          <motion.div
            key="hero"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -10 }}
            className="flex-1 flex flex-col items-center justify-center px-6 text-center"
          >
            <motion.h1
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="display text-5xl md:text-7xl mb-5"
            >
              Land the role<br />
              <span className="display-italic">you deserve</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-base md:text-lg max-w-md mb-10"
              style={{ color: 'var(--fg-2)' }}
            >
              Build your portfolio, generate tailored resumes, track applications, and craft cold emails.
            </motion.p>

            <motion.button
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-md text-sm font-medium text-white cursor-pointer"
              style={{ background: 'var(--accent)' }}
            >
              Get started <ArrowRight className="w-4 h-4" />
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="flex-1 flex items-center justify-center px-6"
          >
            <div className="w-full max-w-sm">
              <button
                onClick={() => setStep(0)}
                className="text-[13px] mb-8 inline-flex items-center gap-1"
                style={{ color: 'var(--fg-3)' }}
              >
                <ArrowRight className="w-3 h-3 rotate-180" /> Back
              </button>

              <h2 className="display text-3xl mb-2">About you</h2>
              <p className="text-sm mb-8" style={{ color: 'var(--fg-2)' }}>
                This helps tailor everything to your goals.
              </p>

              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--fg-2)' }}>Name</label>
                  <input
                    type="text"
                    placeholder="Jane Doe"
                    value={form.name}
                    onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                    className="w-full px-3 py-2 rounded-md border text-sm outline-none transition-colors"
                    style={{ borderColor: 'var(--border)', background: 'var(--bg)', color: 'var(--fg)' }}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--fg-2)' }}>Target role</label>
                  <input
                    type="text"
                    placeholder="Software Engineer, Product Manager..."
                    value={form.targetRole}
                    onChange={e => setForm(p => ({ ...p, targetRole: e.target.value }))}
                    className="w-full px-3 py-2 rounded-md border text-sm outline-none transition-colors"
                    style={{ borderColor: 'var(--border)', background: 'var(--bg)', color: 'var(--fg)' }}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--fg-2)' }}>Experience</label>
                  <select
                    value={form.experience}
                    onChange={e => setForm(p => ({ ...p, experience: e.target.value }))}
                    className="w-full px-3 py-2 rounded-md border text-sm outline-none appearance-none"
                    style={{ borderColor: 'var(--border)', background: 'var(--bg)', color: 'var(--fg)' }}
                  >
                    <option value="">Select...</option>
                    <option value="student">Student / New grad</option>
                    <option value="junior">0–2 years</option>
                    <option value="mid">3–5 years</option>
                    <option value="senior">5+ years</option>
                  </select>
                </div>

                <button
                  onClick={handleSubmit}
                  disabled={!form.name.trim() || !form.targetRole.trim()}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium text-white cursor-pointer disabled:opacity-40"
                  style={{ background: 'var(--accent)' }}
                >
                  Continue <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
