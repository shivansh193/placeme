'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  FolderOpen, FileText, ListChecks, Mail, ArrowRight, Building2,
} from 'lucide-react';
import Shell from '@/components/Shell';
import { loadState, type AppState } from '@/lib/store';

export default function Dashboard() {
  const [state, setState] = useState<AppState | null>(null);

  useEffect(() => { setState(loadState()); }, []);
  if (!state) return null;

  const { profile, portfolio, applications } = state;
  const interviews = applications.filter(a => a.status === 'interview').length;
  const offers = applications.filter(a => a.status === 'offer').length;
  const recent = [...applications]
    .sort((a, b) => new Date(b.dateApplied).getTime() - new Date(a.dateApplied).getTime())
    .slice(0, 5);

  const stats = [
    { label: 'Portfolio', value: portfolio.length },
    { label: 'Applied', value: applications.length },
    { label: 'Interviews', value: interviews },
    { label: 'Offers', value: offers },
  ];

  const statusDot = (s: string) => {
    const c = s === 'offer' ? 'var(--green)' : s === 'interview' ? 'var(--amber)' : s === 'rejected' ? 'var(--red)' : 'var(--accent)';
    return <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: c }} />;
  };

  return (
    <Shell>
      <div className="max-w-3xl mx-auto px-6 py-10">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="display text-4xl mb-1">
            Welcome back, <span className="display-italic">{profile.name.split(' ')[0]}</span>
          </h1>
          <p className="text-sm mb-10" style={{ color: 'var(--fg-2)' }}>
            Here&rsquo;s where things stand.
          </p>
        </motion.div>

        {/* Stats row */}
        <div className="grid grid-cols-4 gap-px rounded-lg overflow-hidden border mb-10" style={{ borderColor: 'var(--border)' }}>
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              transition={{ delay: 0.05 * i }}
              className="px-5 py-5 text-center"
              style={{ background: 'var(--surface)' }}
            >
              <p className="display text-3xl mb-1">{s.value}</p>
              <p className="text-xs" style={{ color: 'var(--fg-3)' }}>{s.label}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid md:grid-cols-5 gap-8">
          {/* Quick actions */}
          <div className="md:col-span-2">
            <p className="text-xs font-medium mb-4" style={{ color: 'var(--fg-3)' }}>Quick actions</p>
            <div className="space-y-1">
              {[
                { href: '/portfolio', label: 'Build portfolio', icon: FolderOpen },
                { href: '/generate', label: 'Generate resume', icon: FileText },
                { href: '/tracker', label: 'Track application', icon: ListChecks },
                { href: '/cold-email', label: 'Draft email', icon: Mail },
              ].map(a => (
                <Link
                  key={a.href} href={a.href}
                  className="flex items-center gap-3 py-2 text-[13px] group transition-colors"
                  style={{ color: 'var(--fg-2)' }}
                >
                  <a.icon className="w-4 h-4" style={{ color: 'var(--fg-3)' }} />
                  <span className="flex-1">{a.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: 'var(--fg-3)' }} />
                </Link>
              ))}
            </div>
          </div>

          {/* Recent */}
          <div className="md:col-span-3">
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs font-medium" style={{ color: 'var(--fg-3)' }}>Recent applications</p>
              {applications.length > 0 && (
                <Link href="/tracker" className="text-xs" style={{ color: 'var(--accent)' }}>View all</Link>
              )}
            </div>

            {recent.length === 0 ? (
              <p className="text-sm py-8 text-center" style={{ color: 'var(--fg-3)' }}>
                No applications yet.{' '}
                <Link href="/tracker" style={{ color: 'var(--accent)' }}>Add one</Link>
              </p>
            ) : (
              <div className="space-y-0 divide-y" style={{ borderColor: 'var(--border)' }}>
                {recent.map(app => (
                  <div key={app.id} className="flex items-center gap-3 py-3">
                    <Building2 className="w-4 h-4 shrink-0" style={{ color: 'var(--fg-3)' }} />
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-medium truncate">{app.company}</p>
                      <p className="text-[12px] truncate" style={{ color: 'var(--fg-3)' }}>{app.role}</p>
                    </div>
                    <div className="flex items-center gap-1.5 text-[12px] capitalize" style={{ color: 'var(--fg-2)' }}>
                      {statusDot(app.status)}
                      {app.status}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Shell>
  );
}
