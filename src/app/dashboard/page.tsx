'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  FileText,
  ListChecks,
  CheckCircle2,
  MessageSquare,
  TrendingUp,
  FolderOpen,
  Plus,
  ArrowUpRight,
  Zap,
} from 'lucide-react';
import Shell from '@/components/Shell';
import { loadState, type AppState } from '@/lib/store';
import Link from 'next/link';

export default function DashboardPage() {
  const router = useRouter();
  const [state, setState] = useState<AppState | null>(null);

  useEffect(() => {
    const s = loadState();
    if (!s.profile.onboarded) { router.replace('/'); return; }
    setState(s);
  }, [router]);

  if (!state) return null;

  const apps = state.applications;
  const total = apps.length;
  const interviews = apps.filter(a => a.status === 'interview').length;
  const offers = apps.filter(a => a.status === 'offer').length;
  const rejected = apps.filter(a => a.status === 'rejected').length;
  const responseRate = total > 0 ? Math.round(((interviews + offers + rejected) / total) * 100) : 0;
  const portfolioCount = state.portfolio.length;

  const stats = [
    { label: 'Applications', value: total, icon: ListChecks, gradient: 'linear-gradient(135deg, #6366F1, #8B5CF6)' },
    { label: 'Interviews', value: interviews, icon: MessageSquare, gradient: 'linear-gradient(135deg, #F59E0B, #F97316)' },
    { label: 'Offers', value: offers, icon: CheckCircle2, gradient: 'linear-gradient(135deg, #10B981, #06B6D4)' },
    { label: 'Response Rate', value: `${responseRate}%`, icon: TrendingUp, gradient: 'linear-gradient(135deg, #EC4899, #8B5CF6)' },
  ];

  const recentApps = [...apps].sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime()).slice(0, 5);

  const statusStyles: Record<string, { color: string; bg: string }> = {
    applied: { color: 'var(--color-accent)', bg: 'var(--accent-bg)' },
    interview: { color: 'var(--color-warning)', bg: 'var(--warning-bg)' },
    offer: { color: 'var(--color-success)', bg: 'var(--success-bg)' },
    rejected: { color: 'var(--color-danger)', bg: 'var(--danger-bg)' },
  };

  return (
    <Shell>
      <div className="max-w-5xl mx-auto p-6 md:p-8 space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Welcome back, <span className="gradient-text">{state.profile.name.split(' ')[0]}</span>
            </h1>
            <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
              Here&apos;s your career progress at a glance.
            </p>
          </div>
          <Link href="/generate" className="btn-primary hidden md:flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium">
            <Zap className="w-4 h-4" />
            <span>Quick Generate</span>
          </Link>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card stat-card p-5"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: stat.gradient }}>
                  <stat.icon className="w-5 h-5 text-white" />
                </div>
              </div>
              <p className="text-3xl font-bold tracking-tight">{stat.value}</p>
              <p className="text-xs mt-1 font-medium" style={{ color: 'var(--muted)' }}>{stat.label}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Recent applications */}
          <div className="glass-card p-5">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-semibold text-sm">Recent Applications</h2>
              <Link href="/tracker" className="flex items-center gap-1 text-xs font-medium transition-colors" style={{ color: 'var(--color-accent)' }}>
                View all <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>
            {recentApps.length === 0 ? (
              <div className="text-center py-10">
                <div className="w-12 h-12 rounded-2xl mx-auto mb-3 flex items-center justify-center" style={{ background: 'var(--glow)' }}>
                  <ListChecks className="w-6 h-6" style={{ color: 'var(--muted-2)' }} />
                </div>
                <p className="text-sm font-medium mb-1" style={{ color: 'var(--muted)' }}>No applications yet</p>
                <Link href="/tracker" className="text-xs font-medium" style={{ color: 'var(--color-accent)' }}>
                  Add your first application
                </Link>
              </div>
            ) : (
              <div className="space-y-1">
                {recentApps.map(app => (
                  <div key={app.id} className="flex items-center justify-between py-3 px-3 rounded-xl transition-colors"
                    style={{ cursor: 'default' }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--glow)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                    <div>
                      <p className="text-sm font-medium">{app.company}</p>
                      <p className="text-xs" style={{ color: 'var(--muted)' }}>{app.role}</p>
                    </div>
                    <span className="text-[11px] px-2.5 py-1 rounded-full font-semibold capitalize"
                      style={{ color: statusStyles[app.status].color, background: statusStyles[app.status].bg }}>
                      {app.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Portfolio summary */}
          <div className="glass-card p-5">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-semibold text-sm">Portfolio</h2>
              <Link href="/portfolio" className="flex items-center gap-1 text-xs font-medium" style={{ color: 'var(--color-accent)' }}>
                Build more <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>
            {portfolioCount === 0 ? (
              <div className="text-center py-10">
                <div className="w-12 h-12 rounded-2xl mx-auto mb-3 flex items-center justify-center" style={{ background: 'var(--glow)' }}>
                  <FolderOpen className="w-6 h-6" style={{ color: 'var(--muted-2)' }} />
                </div>
                <p className="text-sm font-medium mb-1" style={{ color: 'var(--muted)' }}>Your portfolio is empty</p>
                <Link href="/portfolio" className="text-xs font-medium" style={{ color: 'var(--color-accent)' }}>
                  Start adding items
                </Link>
              </div>
            ) : (
              <div className="space-y-1">
                {['education', 'experience', 'project', 'skill', 'certification'].map(cat => {
                  const count = state.portfolio.filter(p => p.category === cat).length;
                  if (count === 0) return null;
                  return (
                    <div key={cat} className="flex items-center justify-between py-2.5 px-3 rounded-xl">
                      <span className="text-sm capitalize" style={{ color: 'var(--muted)' }}>{cat}s</span>
                      <span className="text-sm font-bold" style={{ color: 'var(--foreground)' }}>{count}</span>
                    </div>
                  );
                })}
                <div className="pt-3 mt-2 border-t" style={{ borderColor: 'var(--border-color)' }}>
                  <div className="flex items-center justify-between px-3">
                    <span className="text-sm font-semibold">Total items</span>
                    <span className="text-lg font-bold gradient-text">{portfolioCount}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Add to Portfolio', href: '/portfolio', icon: Plus, gradient: 'linear-gradient(135deg, #6366F1, #8B5CF6)' },
            { label: 'Generate Resume', href: '/generate', icon: FileText, gradient: 'linear-gradient(135deg, #10B981, #06B6D4)' },
            { label: 'Track Application', href: '/tracker', icon: ListChecks, gradient: 'linear-gradient(135deg, #F59E0B, #F97316)' },
            { label: 'Draft Cold Email', href: '/cold-email', icon: MessageSquare, gradient: 'linear-gradient(135deg, #EC4899, #8B5CF6)' },
          ].map(action => (
            <Link key={action.href} href={action.href}
              className="glass-card stat-card flex items-center gap-3 px-4 py-4 text-sm font-medium transition-all">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: action.gradient }}>
                <action.icon className="w-4 h-4 text-white" />
              </div>
              {action.label}
            </Link>
          ))}
        </div>
      </div>
    </Shell>
  );
}
