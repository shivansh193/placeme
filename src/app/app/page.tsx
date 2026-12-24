'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { loadState, saveState, type UserProfile } from '@/lib/store';

const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.06 } } };
const fadeUp = { hidden: { opacity: 0, y: 8 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } };

const FEATURES = [
  { title: 'Portfolio Builder', text: 'Describe your experience in natural language. AI structures it into clean, organized entries.' },
  { title: 'Resume Generator', text: 'Paste a job description. Get a tailored resume with a match score, built from your portfolio.' },
  { title: 'Application Tracker', text: 'Track every application from applied to offer. Notes, status updates, all in one place.' },
];

export default function Home() {
  const router = useRouter();
  const [step, setStep] = useState<'hero' | 'form'>('hero');
  const [form, setForm] = useState({ name: '', targetRole: '', bio: '' });

  useEffect(() => {
    const s = loadState();
    if (s.profile.onboarded) router.replace('/app/dashboard');
  }, [router]);

  const handleStart = () => {
    const profile: UserProfile = {
      name: form.name, targetRole: form.targetRole, bio: form.bio,
      onboarded: true,
    };
    const s = loadState();
    saveState({ ...s, profile });
    router.push('/app/dashboard');
  };

  if (step === 'form') {
    return (
      <div className="min-h-screen flex items-center justify-center px-6" style={{ background: 'var(--bg)' }}>
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
          className="w-full max-w-sm">
          <h2 className="display text-3xl mb-1" style={{ color: 'var(--fg)' }}>Get started</h2>
          <p className="text-sm mb-8" style={{ color: 'var(--fg-muted)' }}>Tell us a bit about yourself.</p>
          <div className="space-y-4">
            {[
              { key: 'name', label: 'Full name', placeholder: 'Jane Doe' },
              { key: 'targetRole', label: 'Target role', placeholder: 'Software Engineer' },
              { key: 'bio', label: 'Short bio', placeholder: 'CS student at MIT, interested in distributed systems...' },
            ].map(f => (
              <div key={f.key}>
                <label className="section-label block mb-1.5" style={{ fontSize: '11px' }}>{f.label}</label>
                <input
                  value={form[f.key as keyof typeof form]}
                  onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                  placeholder={f.placeholder}
                  className="w-full px-3 py-2.5 border text-sm outline-none"
                  style={{
                    borderColor: 'var(--border)', background: 'var(--bg)', color: 'var(--fg)',
                    borderRadius: 0,
                  }}
                />
              </div>
            ))}
          </div>
          <button onClick={handleStart}
            disabled={!form.name.trim()}
            className="w-full mt-6 py-3 text-sm font-medium disabled:opacity-40 cursor-pointer"
            style={{
              background: 'var(--btn-bg)', color: 'var(--btn-fg)',
              borderRadius: 0, border: 'none',
            }}>
            Continue
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg)' }}>
      <div className="flex-1 flex flex-col justify-center max-w-[720px] mx-auto w-full px-6 md:px-12 py-20">
        <motion.div variants={stagger} initial="hidden" animate="visible">
          <motion.h1 variants={fadeUp}
            className="display-italic mb-6"
            style={{ fontSize: 'clamp(40px, 8vw, 72px)', color: 'var(--fg)' }}>
            Your placement journey, organized.
          </motion.h1>
          <motion.p variants={fadeUp}
            className="text-lg max-w-md mb-10" style={{ color: 'var(--body)' }}>
            Build your portfolio, generate tailored resumes, track applications, and draft cold emails — all powered by AI.
          </motion.p>
          <motion.button variants={fadeUp}
            onClick={() => setStep('form')}
            className="py-3 px-6 text-sm font-medium cursor-pointer"
            style={{
              background: 'var(--btn-bg)', color: 'var(--btn-fg)',
              borderRadius: 0, border: 'none',
            }}>
            Get started
          </motion.button>
        </motion.div>

        <motion.div variants={stagger} initial="hidden" animate="visible"
          className="mt-20 border-t pt-10" style={{ borderColor: 'var(--border)' }}>
          {FEATURES.map((f, i) => (
            <motion.div key={f.title} variants={fadeUp}
              className={`py-6 ${i < FEATURES.length - 1 ? 'border-b' : ''}`}
              style={{ borderColor: 'var(--border)' }}>
              <p className="section-label mb-2">{f.title}</p>
              <p style={{ color: 'var(--body)' }}>{f.text}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
