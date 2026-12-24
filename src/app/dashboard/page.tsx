'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  FolderOpen,
  FileText,
  ListChecks,
  Mail,
  ArrowUpRight,
  Building2,
  Sparkles,
  Calendar,
} from 'lucide-react';
import Shell from '@/components/Shell';
import { loadState, type AppState } from '@/lib/store';

export default function Dashboard() {
  const [state, setState] = useState<AppState | null>(null);

  useEffect(() => {
    setState(loadState());
  }, []);

  if (!state) return null;

  const { profile, portfolio, applications } = state;
  const totalApps = applications.length;
  const interviews = applications.filter(a => a.status === 'interview').length;
  const offers = applications.filter(a => a.status === 'offer').length;
  const recent = [...applications].sort((a, b) => new Date(b.dateApplied).getTime() - new Date(a.dateApplied).getTime()).slice(0, 5);

  const stats = [
    { label: 'Portfolio Items', value: portfolio.length, icon: FolderOpen, color: '#059669' },
    { label: 'Applications', value: totalApps, icon: FileText, color: '#0891B2' },
    { label: 'Interviews', value: interviews, icon: Calendar, color: '#7C3AED' },
    { label: 'Offers', value: offers, icon: Sparkles, color: '#F59E0B' },
  ];

  const quickActions = [
    { href: '/portfolio', label: 'Build Portfolio', icon: FolderOpen },
    { href: '/generate', label: 'Generate Resume', icon: FileText },
    { href: '/tracker', label: 'Track Application', icon: ListChecks },
    { href: '/cold-email', label: 'Draft Email', icon: Mail },
  ];

  const statusColor = (s: string) => {
    switch (s) {
      case 'applied': return { bg: 'var(--accent-subtle)', fg: 'var(--accent)' };
      case 'interview': return { bg: 'var(--warning-subtle)', fg: '#D97706' };
      case 'offer': return { bg: 'var(--success-subtle)', fg: '#059669' };
      case 'rejected': return { bg: 'var(--danger-subtle)', fg: '#DC2626' };
      default: return { bg: 'var(--surface-hover)', fg: 'var(--fg-secondary)' };
    }
  };

  return (
    <Shell>
      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <p className="eyebrow mb-2" style={{ color: 'var(--accent)' }}>Dashboard</p>
          <h1 className="display text-3xl md:text-4xl mb-1">
            Welcome back, <span className="display-italic">{profile.name.split(' ')[0]}</span>
          </h1>
          <p className="text-sm" style={{ color: 'var(--fg-secondary)' }}>
            Here&rsquo;s what&rsquo;s happening with your career journey.
          </p>
        </motion.div>

        {/* Stat cards — bento style */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + i * 0.05 }}
              className="card p-5"
            >
              <div className="flex items-center justify-between mb-4">
                <s.icon className="w-4 h-4" style={{ color: s.color }} />
                <span className="eyebrow">{s.label}</span>
              </div>
              <p className="stat-number" style={{ color: s.color }}>{s.value}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid md:grid-cols-3 gap-3">
          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card p-5"
          >
            <p className="eyebrow mb-4">Quick Actions</p>
            <div className="space-y-1.5">
              {quickActions.map(a => (
                <Link
                  key={a.href}
                  href={a.href}
                  className="flex items-center gap-3 p-2.5 rounded-lg transition-colors group"
                  style={{ color: 'var(--fg-secondary)' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface-hover)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  <a.icon className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                  <span className="text-[13px] font-medium flex-1">{a.label}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              ))}
            </div>
          </motion.div>

          {/* Recent Applications */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="card p-5 md:col-span-2"
          >
            <div className="flex items-center justify-between mb-4">
              <p className="eyebrow">Recent Applications</p>
              {totalApps > 0 && (
                <Link href="/tracker" className="text-[12px] font-medium flex items-center gap-1" style={{ color: 'var(--accent)' }}>
                  View all <ArrowUpRight className="w-3 h-3" />
                </Link>
              )}
            </div>

            {recent.length === 0 ? (
              <div className="text-center py-8">
                <Building2 className="w-8 h-8 mx-auto mb-3" style={{ color: 'var(--fg-tertiary)' }} />
                <p className="text-[13px]" style={{ color: 'var(--fg-secondary)' }}>No applications yet</p>
                <Link href="/tracker" className="text-[12px] font-medium mt-1 inline-block" style={{ color: 'var(--accent)' }}>
                  Add your first
                </Link>
              </div>
            ) : (
              <div className="space-y-1">
                {recent.map(app => {
                  const sc = statusColor(app.status);
                  return (
                    <div
                      key={app.id}
                      className="flex items-center gap-3 p-2.5 rounded-lg transition-colors"
                      onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface-hover)')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                    >
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'var(--surface-hover)' }}>
                        <Building2 className="w-4 h-4" style={{ color: 'var(--fg-tertiary)' }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-medium truncate">{app.company}</p>
                        <p className="text-[11px] truncate" style={{ color: 'var(--fg-tertiary)' }}>{app.role}</p>
                      </div>
                      <span
                        className="pill capitalize"
                        style={{ background: sc.bg, color: sc.fg }}
                      >
                        {app.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </Shell>
  );
}
