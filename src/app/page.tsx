'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Briefcase,
  GraduationCap,
  Code2,
  FolderOpen,
  FileText,
  ListChecks,
  Mail,
  BarChart3,
  MessageSquare,
} from 'lucide-react';
import { loadState, saveState, type UserProfile } from '@/lib/store';

const FEATURES = [
  { icon: MessageSquare, title: 'Portfolio Builder', desc: 'Chat your experience into structured entries' },
  { icon: FileText, title: 'Resume Generator', desc: 'AI-tailored resumes with match scoring' },
  { icon: ListChecks, title: 'Application Tracker', desc: 'Track every application, offer, and status' },
  { icon: Mail, title: 'Cold Email Drafter', desc: 'Humanized outreach that sounds like you' },
  { icon: BarChart3, title: 'Dashboard', desc: 'Stats and insights at a glance' },
  { icon: FolderOpen, title: 'All in One Place', desc: 'Your career toolkit, unified' },
];

export default function Onboarding() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ name: '', targetRole: '', experience: '' });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const state = loadState();
    if (state.profile.onboarded) {
      router.replace('/dashboard');
      return;
    }
    setLoaded(true);
  }, [router]);

  const handleSubmit = () => {
    if (!form.name.trim() || !form.targetRole.trim()) return;
    const state = loadState();
    state.profile = {
      ...state.profile,
      ...form,
      onboarded: true,
    };
    saveState(state);
    router.push('/dashboard');
  };

  if (!loaded) return null;

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg)' }}>
      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div
            key="hero"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex-1 flex flex-col"
          >
            {/* Hero */}
            <div className="flex-1 flex flex-col items-center justify-center px-6 pb-12 pt-16 max-w-3xl mx-auto text-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <p className="eyebrow mb-6" style={{ color: 'var(--accent)' }}>Career Assistant</p>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="display text-5xl md:text-7xl mb-6"
              >
                Land the role<br />
                <span className="display-italic" style={{ color: 'var(--accent)' }}>you deserve</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-base md:text-lg max-w-lg mb-10"
                style={{ color: 'var(--fg-secondary)' }}
              >
                Build your portfolio, generate tailored resumes, track applications, and craft cold emails — all powered by AI.
              </motion.p>

              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                onClick={() => setStep(1)}
                className="btn-primary text-sm"
                style={{ padding: '14px 32px', fontSize: '14px' }}
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </div>

            {/* Features grid */}
            <div className="max-w-4xl mx-auto w-full px-6 pb-16">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {FEATURES.map((f, i) => (
                  <motion.div
                    key={f.title}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + i * 0.06 }}
                    className="card p-4"
                  >
                    <f.icon className="w-5 h-5 mb-3" style={{ color: 'var(--accent)' }} />
                    <p className="text-[13px] font-medium mb-1">{f.title}</p>
                    <p className="text-[12px]" style={{ color: 'var(--fg-tertiary)' }}>{f.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {step === 1 && (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex-1 flex items-center justify-center px-6"
          >
            <div className="w-full max-w-md">
              <button
                onClick={() => setStep(0)}
                className="text-[13px] mb-8 flex items-center gap-1"
                style={{ color: 'var(--fg-tertiary)' }}
              >
                <ArrowRight className="w-3 h-3 rotate-180" /> Back
              </button>

              <p className="eyebrow mb-3" style={{ color: 'var(--accent)' }}>Setup</p>
              <h2 className="display text-3xl md:text-4xl mb-2">Tell us about you</h2>
              <p className="text-sm mb-8" style={{ color: 'var(--fg-secondary)' }}>
                This helps PlaceMe tailor everything to your career goals.
              </p>

              <div className="space-y-5">
                <div>
                  <label className="eyebrow mb-2 block">Full Name</label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--fg-tertiary)' }} />
                    <input
                      type="text"
                      placeholder="Jane Doe"
                      value={form.name}
                      onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                      className="input pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label className="eyebrow mb-2 block">Target Role</label>
                  <div className="relative">
                    <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--fg-tertiary)' }} />
                    <input
                      type="text"
                      placeholder="Software Engineer, Product Manager..."
                      value={form.targetRole}
                      onChange={e => setForm(p => ({ ...p, targetRole: e.target.value }))}
                      className="input pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label className="eyebrow mb-2 block">Experience Level</label>
                  <div className="relative">
                    <Code2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--fg-tertiary)' }} />
                    <select
                      value={form.experience}
                      onChange={e => setForm(p => ({ ...p, experience: e.target.value }))}
                      className="input pl-10 appearance-none"
                    >
                      <option value="">Select...</option>
                      <option value="student">Student / New Grad</option>
                      <option value="junior">0–2 years</option>
                      <option value="mid">3–5 years</option>
                      <option value="senior">5+ years</option>
                    </select>
                  </div>
                </div>

                <button
                  onClick={handleSubmit}
                  disabled={!form.name.trim() || !form.targetRole.trim()}
                  className="btn-primary w-full justify-center"
                  style={{ padding: '14px', fontSize: '14px' }}
                >
                  Enter PlaceMe
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
