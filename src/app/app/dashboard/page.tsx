'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  FolderOpen, FileText, ListChecks, Mail, ArrowRight, Building2,
} from 'lucide-react';
import Shell from '@/components/Shell';
import { loadState, type AppState } from '@/lib/store';

const fadeUp = { hidden: { opacity: 0, y: 8 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } };
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.06 } } };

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
      <div className="max-w-[720px] mx-auto px-6 md:px-12 py-12">
        <motion.div variants={stagger} initial="hidden" animate="visible">
          <motion.h1 variants={fadeUp} className="display text-4xl mb-1" style={{ color: 'var(--fg)' }}>
            Welcome back, <span className="display-italic">{profile.name.split(' ')[0]}</span>
          </motion.h1>
          <motion.p variants={fadeUp} className="text-sm mb-12" style={{ color: 'var(--fg-muted)' }}>
            Here&rsquo;s where things stand.
          </motion.p>

          {/* Stats */}
          <motion.div variants={fadeUp} className="grid grid-cols-4 gap-0 border-y py-6 mb-12" style={{ borderColor: 'var(--border)' }}>
            {stats.map((s, i) => (
              <div key={s.label} className={`text-center ${i < stats.length - 1 ? 'border-r' : ''}`}
                style={{ borderColor: 'var(--border)' }}>
                <p className="display" style={{ fontSize: '48px', color: 'var(--fg)' }}>{s.value}</p>
                <p className="section-label mt-1" style={{ fontSize: '12px' }}>{s.label}</p>
              </div>
            ))}
          </motion.div>

          <div className="grid md:grid-cols-5 gap-10">
            {/* Quick actions */}
            <motion.div variants={fadeUp} className="md:col-span-2">
              <p className="section-label mb-4" style={{ fontSize: '12px' }}>Quick actions</p>
              <div className="space-y-0 border-t" style={{ borderColor: 'var(--border)' }}>
                {[
                  { href: '/app/portfolio', label: 'Build portfolio', icon: FolderOpen },
                  { href: '/app/generate', label: 'Generate resume', icon: FileText },
                  { href: '/app/tracker', label: 'Track application', icon: ListChecks },
                  { href: '/app/cold-email', label: 'Draft email', icon: Mail },
                ].map(a => (
                  <Link key={a.href} href={a.href}
                    className="flex items-center gap-3 py-3 text-[13px] group border-b transition-colors"
                    style={{ borderColor: 'var(--border)', color: 'var(--body)' }}>
                    <a.icon className="w-4 h-4" style={{ color: 'var(--fg-muted)' }} />
                    <span className="flex-1">{a.label}</span>
                    <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ color: 'var(--fg-muted)' }} />
                  </Link>
                ))}
              </div>
            </motion.div>

            {/* Recent */}
            <motion.div variants={fadeUp} className="md:col-span-3">
              <div className="flex items-center justify-between mb-4">
                <p className="section-label" style={{ fontSize: '12px' }}>Recent applications</p>
                {applications.length > 0 && (
                  <Link href="/app/tracker" className="text-[13px] no-underline hover:underline transition-all"
                    style={{ color: 'var(--accent)', textDecorationColor: 'var(--accent)' }}>View all</Link>
                )}
              </div>

              {recent.length === 0 ? (
                <p className="text-sm py-10 text-center border-t" style={{ color: 'var(--fg-muted)', borderColor: 'var(--border)' }}>
                  No applications yet.{' '}
                  <Link href="/app/tracker" className="no-underline hover:underline" style={{ color: 'var(--accent)' }}>Add one</Link>
                </p>
              ) : (
                <div className="border-t" style={{ borderColor: 'var(--border)' }}>
                  {recent.map(app => (
                    <div key={app.id} className="flex items-center gap-3 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
                      <Building2 className="w-4 h-4 shrink-0" style={{ color: 'var(--fg-muted)' }} />
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-medium truncate" style={{ color: 'var(--fg)' }}>{app.company}</p>
                        <p className="text-[12px] truncate" style={{ color: 'var(--fg-muted)' }}>{app.role}</p>
                      </div>
                      <div className="flex items-center gap-1.5 text-[12px] capitalize" style={{ color: 'var(--body)' }}>
                        {statusDot(app.status)}
                        {app.status}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        </motion.div>
      </div>
    </Shell>
  );
}
