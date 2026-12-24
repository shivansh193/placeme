'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, Briefcase, GraduationCap, Target } from 'lucide-react';
import { loadState, saveState, type AppState } from '@/lib/store';

export default function HomePage() {
  const router = useRouter();
  const [state, setState] = useState<AppState | null>(null);
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [bio, setBio] = useState('');

  useEffect(() => {
    const s = loadState();
    setState(s);
    if (s.profile.onboarded) router.replace('/dashboard');
  }, [router]);

  if (!state || state.profile.onboarded) return null;

  const handleComplete = () => {
    const updated: AppState = {
      ...state,
      profile: { name, targetRole, bio, onboarded: true },
    };
    saveState(updated);
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--background)' }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg"
      >
        {step === 0 && (
          <motion.div
            key="welcome"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="text-center space-y-8"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mx-auto"
              style={{ background: 'var(--color-accent)' }}>
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight mb-3">Welcome to PlaceMe</h1>
              <p style={{ color: 'var(--muted)' }} className="text-lg">
                Your AI-powered career assistant. Build your portfolio, generate tailored resumes, and land your dream job.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              {[
                { icon: GraduationCap, label: 'Build Portfolio' },
                { icon: Briefcase, label: 'Get Placed' },
                { icon: Target, label: 'Track Progress' },
              ].map((item, i) => (
                <div key={i} className="p-4 rounded-xl" style={{ background: 'var(--card)' }}>
                  <item.icon className="w-6 h-6 mx-auto mb-2" style={{ color: 'var(--color-accent)' }} />
                  <p className="text-xs font-medium" style={{ color: 'var(--muted)' }}>{item.label}</p>
                </div>
              ))}
            </div>
            <button
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white font-medium transition-transform hover:scale-[1.02] active:scale-[0.98]"
              style={{ background: 'var(--color-accent)' }}
            >
              Get Started <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {step === 1 && (
          <motion.div
            key="form"
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
            className="rounded-2xl p-8 space-y-6"
            style={{ background: 'var(--card)', boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.06)' }}
          >
            <div>
              <h2 className="text-xl font-semibold mb-1">Tell us about yourself</h2>
              <p className="text-sm" style={{ color: 'var(--muted)' }}>This helps us personalize your experience.</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Your Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Alex Johnson"
                  className="w-full px-4 py-2.5 rounded-lg border text-sm transition-colors outline-none"
                  style={{ background: 'var(--background)', borderColor: 'var(--border-color)', color: 'var(--foreground)' }}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Target Role</label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={e => setTargetRole(e.target.value)}
                  placeholder="e.g. Software Engineer, Product Manager"
                  className="w-full px-4 py-2.5 rounded-lg border text-sm transition-colors outline-none"
                  style={{ background: 'var(--background)', borderColor: 'var(--border-color)', color: 'var(--foreground)' }}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Quick Bio</label>
                <textarea
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                  rows={3}
                  placeholder="Tell us a bit about yourself — your background, interests, what you're looking for..."
                  className="w-full px-4 py-2.5 rounded-lg border text-sm transition-colors outline-none resize-none"
                  style={{ background: 'var(--background)', borderColor: 'var(--border-color)', color: 'var(--foreground)' }}
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(0)}
                className="px-5 py-2.5 rounded-lg border text-sm font-medium transition-colors"
                style={{ borderColor: 'var(--border-color)', color: 'var(--muted)' }}>
                Back
              </button>
              <button
                onClick={handleComplete}
                disabled={!name.trim() || !targetRole.trim()}
                className="flex-1 px-5 py-2.5 rounded-lg text-white text-sm font-medium transition-all disabled:opacity-40"
                style={{ background: 'var(--color-accent)' }}
              >
                Start Building
              </button>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
