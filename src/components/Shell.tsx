'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  FolderOpen,
  FileText,
  ListChecks,
  Mail,
  Moon,
  Sun,
  Menu,
  X,
} from 'lucide-react';
import type { UserProfile } from '@/lib/store';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/portfolio', label: 'Portfolio', icon: FolderOpen },
  { href: '/generate', label: 'Generate', icon: FileText },
  { href: '/tracker', label: 'Applications', icon: ListChecks },
  { href: '/cold-email', label: 'Cold Email', icon: Mail },
];

export default function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('placeme_dark');
    if (stored === 'true' || (!stored && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setDark(true);
      document.documentElement.classList.add('dark');
    }
    try {
      const state = JSON.parse(localStorage.getItem('placeme_state') || '{}');
      if (state.profile?.onboarded) setProfile(state.profile);
    } catch { /* ignore */ }
  }, []);

  const toggleDark = useCallback(() => {
    setDark(prev => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      localStorage.setItem('placeme_dark', String(next));
      return next;
    });
  }, []);

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg)' }}>
      {/* Desktop Sidebar */}
      <aside
        className="hidden md:flex flex-col w-[220px] shrink-0 border-r"
        style={{ borderColor: 'var(--border)', background: 'var(--bg)' }}
      >
        {/* Logo */}
        <div className="px-5 pt-6 pb-8">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'var(--accent)' }}>
              <span className="text-white text-xs font-bold">P</span>
            </div>
            <span className="display text-lg" style={{ letterSpacing: '-0.03em' }}>PlaceMe</span>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 space-y-0.5">
          <p className="eyebrow px-3 pb-2">Navigate</p>
          {NAV_ITEMS.map(item => {
            const active = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link key={item.href} href={item.href}
                className={`group flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-all ${active ? 'nav-active' : ''}`}
                style={{
                  background: active ? 'var(--accent-subtle)' : 'transparent',
                  color: active ? 'var(--accent)' : 'var(--fg-secondary)',
                }}>
                <item.icon className="w-4 h-4" style={{ strokeWidth: active ? 2 : 1.5 }} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-3 pb-4 space-y-3">
          {profile && (
            <div className="px-3 py-2.5 rounded-lg" style={{ background: 'var(--surface)' }}>
              <p className="text-[13px] font-medium truncate">{profile.name}</p>
              <p className="text-[11px] truncate" style={{ color: 'var(--fg-tertiary)' }}>{profile.targetRole}</p>
            </div>
          )}
          <button
            onClick={toggleDark}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-[12px] font-medium w-full transition-colors"
            style={{ color: 'var(--fg-tertiary)' }}
          >
            {dark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            {dark ? 'Light' : 'Dark'}
          </button>
        </div>
      </aside>

      {/* Mobile header */}
      <div
        className="md:hidden fixed top-0 left-0 right-0 z-50 h-12 flex items-center justify-between px-4 border-b"
        style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}
      >
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md flex items-center justify-center" style={{ background: 'var(--accent)' }}>
            <span className="text-white text-[10px] font-bold">P</span>
          </div>
          <span className="display text-base">PlaceMe</span>
        </Link>
        <div className="flex items-center gap-1">
          <button onClick={toggleDark} className="p-2 rounded-lg" style={{ color: 'var(--fg-tertiary)' }}>
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button onClick={() => setMobileOpen(true)} className="p-2 rounded-lg" style={{ color: 'var(--fg-secondary)' }}>
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="md:hidden fixed inset-0 z-50"
              style={{ background: 'rgba(0,0,0,0.5)' }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="md:hidden fixed inset-y-0 left-0 z-50 w-[260px] flex flex-col border-r"
              style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}
            >
              <div className="p-4 flex items-center justify-between">
                <span className="display text-lg">PlaceMe</span>
                <button onClick={() => setMobileOpen(false)} className="p-2" style={{ color: 'var(--fg-tertiary)' }}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 px-3 space-y-0.5">
                {NAV_ITEMS.map(item => {
                  const active = pathname === item.href;
                  return (
                    <Link key={item.href} href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${active ? 'nav-active' : ''}`}
                      style={{
                        background: active ? 'var(--accent-subtle)' : 'transparent',
                        color: active ? 'var(--accent)' : 'var(--fg-secondary)',
                      }}>
                      <item.icon className="w-4 h-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto md:pt-0 pt-12 relative z-[1]">
        {children}
      </main>
    </div>
  );
}
