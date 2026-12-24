'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Zap, ArrowRight, Briefcase, GraduationCap, Target, Sparkles } from 'lucide-react';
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
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden" style={{ background: 'var(--background)' }}>
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[40%] -right-[20%] w-[600px] h-[600px] rounded-full opacity-[0.07]"
          style={{ background: 'radial-gradient(circle, var(--gradient-from), transparent 70%)' }} />
        <div className="absolute -bottom-[30%] -left-[10%] w-[500px] h-[500px] rounded-full opacity-[0.05]"
          style={{ background: 'radial-gradient(circle, var(--gradient-to), transparent 70%)' }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg relative z-10"
      >
        {step === 0 && (
          <motion.div
            key="welcome"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="text-center space-y-8"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mx-auto animate-float"
              style={{ background: 'linear-gradient(135deg, var(--gradient-from), var(--gradient-to))', boxShadow: '0 8px 30px rgba(99, 102, 241, 0.25)' }}>
              <Zap className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold tracking-tight mb-3">
                Welcome to <span className="gradient-text">PlaceMe</span>
              </h1>
              <p style={{ color: 'var(--muted)' }} className="text-lg leading-relaxed max-w-md mx-auto">
                Your AI-powered career assistant. Build your portfolio, generate tailored resumes, and land your dream role.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              {[
                { icon: GraduationCap, label: 'Build Portfolio', desc: 'Chat to add items' },
                { icon: Briefcase, label: 'Get Placed', desc: 'AI-tailored resumes' },
                { icon: Target, label: 'Track Progress', desc: 'All apps in one view' },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.1 }}
                  className="p-4 rounded-2xl glass-card stat-card"
                >
                  <div className="w-10 h-10 rounded-xl mx-auto mb-3 flex items-center justify-center"
                    style={{ background: 'var(--accent-bg)' }}>
                    <item.icon className="w-5 h-5" style={{ color: 'var(--color-accent)' }} />
                  </div>
                  <p className="text-xs font-semibold mb-0.5">{item.label}</p>
                  <p className="text-[10px]" style={{ color: 'var(--muted-2)' }}>{item.desc}</p>
                </motion.div>
              ))}
            </div>
            <button
              onClick={() => setStep(1)}
              className="btn-primary inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-medium text-sm"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {step === 1 && (
          <motion.div
            key="form"
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
            className="glass-card p-8 space-y-6"
          >
            <div>
              <h2 className="text-xl font-bold mb-1">Tell us about yourself</h2>
              <p className="text-sm" style={{ color: 'var(--muted)' }}>This helps us personalize your experience.</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--muted)' }}>Your Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Alex Johnson"
                  className="w-full px-4 py-3 rounded-xl border text-sm transition-all"
                  style={{ background: 'var(--background)', borderColor: 'var(--border-color)', color: 'var(--foreground)' }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--muted)' }}>Target Role</label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={e => setTargetRole(e.target.value)}
                  placeholder="e.g. Software Engineer, Product Manager"
                  className="w-full px-4 py-3 rounded-xl border text-sm transition-all"
                  style={{ background: 'var(--background)', borderColor: 'var(--border-color)', color: 'var(--foreground)' }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--muted)' }}>Quick Bio</label>
                <textarea
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                  rows={3}
                  placeholder="Tell us a bit about yourself..."
                  className="w-full px-4 py-3 rounded-xl border text-sm transition-all resize-none"
                  style={{ background: 'var(--background)', borderColor: 'var(--border-color)', color: 'var(--foreground)' }}
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(0)}
                className="px-5 py-3 rounded-xl border text-sm font-medium transition-all hover:border-[var(--border-hover)]"
                style={{ borderColor: 'var(--border-color)', color: 'var(--muted)' }}>
                Back
              </button>
              <button
                onClick={handleComplete}
                disabled={!name.trim() || !targetRole.trim()}
                className="btn-primary flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-medium"
              >
                <Sparkles className="w-4 h-4" />
                <span>Start Building</span>
              </button>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
