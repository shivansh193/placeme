'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  FileText,
  ListChecks,
  CheckCircle2,
  XCircle,
  MessageSquare,
  TrendingUp,
  FolderOpen,
  Plus,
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
    { label: 'Applications', value: total, icon: ListChecks, color: 'var(--color-accent)', bg: 'var(--accent-bg)' },
    { label: 'Interviews', value: interviews, icon: MessageSquare, color: 'var(--color-warning)', bg: 'var(--warning-bg)' },
    { label: 'Offers', value: offers, icon: CheckCircle2, color: 'var(--color-success)', bg: 'var(--success-bg)' },
    { label: 'Response Rate', value: `${responseRate}%`, icon: TrendingUp, color: 'var(--color-accent)', bg: 'var(--accent-bg)' },
  ];

  const recentApps = [...apps].sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime()).slice(0, 5);

  const statusColors: Record<string, { color: string; bg: string }> = {
    applied: { color: 'var(--color-accent)', bg: 'var(--accent-bg)' },
    interview: { color: 'var(--color-warning)', bg: 'var(--warning-bg)' },
    offer: { color: 'var(--color-success)', bg: 'var(--success-bg)' },
    rejected: { color: 'var(--color-danger)', bg: 'var(--danger-bg)' },
  };

  return (
    <Shell>
      <div className="max-w-5xl mx-auto p-6 md:p-8 space-y-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Welcome back, {state.profile.name.split(' ')[0]}
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
            Here&apos;s your career progress at a glance.
          </p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="rounded-xl p-5 border"
              style={{ background: 'var(--card)', borderColor: 'var(--border-color)' }}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: stat.bg }}>
                  <stat.icon className="w-[18px] h-[18px]" style={{ color: stat.color }} />
                </div>
              </div>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>{stat.label}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Recent applications */}
          <div className="rounded-xl border p-5"
            style={{ background: 'var(--card)', borderColor: 'var(--border-color)' }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold">Recent Applications</h2>
              <Link href="/tracker" className="text-xs font-medium" style={{ color: 'var(--color-accent)' }}>
                View all
              </Link>
            </div>
            {recentApps.length === 0 ? (
              <div className="text-center py-8">
                <ListChecks className="w-8 h-8 mx-auto mb-2" style={{ color: 'var(--muted-2)' }} />
                <p className="text-sm" style={{ color: 'var(--muted)' }}>No applications yet</p>
                <Link href="/tracker" className="text-xs font-medium mt-2 inline-block" style={{ color: 'var(--color-accent)' }}>
                  Add your first application
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentApps.map(app => (
                  <div key={app.id} className="flex items-center justify-between py-2">
                    <div>
                      <p className="text-sm font-medium">{app.company}</p>
                      <p className="text-xs" style={{ color: 'var(--muted)' }}>{app.role}</p>
                    </div>
                    <span className="text-xs px-2.5 py-1 rounded-full font-medium capitalize"
                      style={{ color: statusColors[app.status].color, background: statusColors[app.status].bg }}>
                      {app.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Portfolio summary */}
          <div className="rounded-xl border p-5"
            style={{ background: 'var(--card)', borderColor: 'var(--border-color)' }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold">Portfolio</h2>
              <Link href="/portfolio" className="text-xs font-medium" style={{ color: 'var(--color-accent)' }}>
                Build more
              </Link>
            </div>
            {portfolioCount === 0 ? (
              <div className="text-center py-8">
                <FolderOpen className="w-8 h-8 mx-auto mb-2" style={{ color: 'var(--muted-2)' }} />
                <p className="text-sm" style={{ color: 'var(--muted)' }}>Your portfolio is empty</p>
                <Link href="/portfolio" className="text-xs font-medium mt-2 inline-block" style={{ color: 'var(--color-accent)' }}>
                  Start adding items
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {['education', 'experience', 'project', 'skill', 'certification'].map(cat => {
                  const count = state.portfolio.filter(p => p.category === cat).length;
                  if (count === 0) return null;
                  return (
                    <div key={cat} className="flex items-center justify-between py-1.5">
                      <span className="text-sm capitalize" style={{ color: 'var(--muted)' }}>{cat}s</span>
                      <span className="text-sm font-medium">{count}</span>
                    </div>
                  );
                })}
                <div className="pt-2 border-t" style={{ borderColor: 'var(--border-color)' }}>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Total items</span>
                    <span className="text-sm font-bold">{portfolioCount}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Add to Portfolio', href: '/portfolio', icon: Plus },
            { label: 'Generate Resume', href: '/generate', icon: FileText },
            { label: 'Track Application', href: '/tracker', icon: ListChecks },
            { label: 'Draft Cold Email', href: '/cold-email', icon: MessageSquare },
          ].map(action => (
            <Link key={action.href} href={action.href}
              className="flex items-center gap-2.5 px-4 py-3 rounded-xl border text-sm font-medium transition-colors"
              style={{
                background: 'var(--card)',
                borderColor: 'var(--border-color)',
                color: 'var(--foreground)',
              }}>
              <action.icon className="w-4 h-4" style={{ color: 'var(--color-accent)' }} />
              {action.label}
            </Link>
          ))}
        </div>
      </div>
    </Shell>
  );
}
