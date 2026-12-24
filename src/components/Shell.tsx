'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard, FolderOpen, FileText, ListChecks, Mail,
  Moon, Sun, Menu, X,
} from 'lucide-react';

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/portfolio', label: 'Portfolio', icon: FolderOpen },
  { href: '/generate', label: 'Generate', icon: FileText },
  { href: '/tracker', label: 'Tracker', icon: ListChecks },
  { href: '/cold-email', label: 'Cold Email', icon: Mail },
];

export default function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [dark, setDark] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('placeme_dark');
    if (stored === 'true' || (!stored && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setDark(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggle = useCallback(() => {
    setDark(p => {
      const next = !p;
      document.documentElement.classList.toggle('dark', next);
      localStorage.setItem('placeme_dark', String(next));
      return next;
    });
  }, []);

  return (
    <div className="flex h-screen" style={{ background: 'var(--bg)' }}>
      {/* Sidebar — desktop */}
      <nav
        className="hidden md:flex flex-col w-52 shrink-0 border-r py-5 px-3"
        style={{ borderColor: 'var(--border)' }}
      >
        <Link href="/dashboard" className="display text-lg px-3 mb-8">
          PlaceMe
        </Link>

        <div className="flex-1 space-y-0.5">
          {NAV.map(n => {
            const active = pathname === n.href || pathname.startsWith(n.href + '/');
            return (
              <Link
                key={n.href}
                href={n.href}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-md text-[13px] transition-colors"
                style={{
                  color: active ? 'var(--fg)' : 'var(--fg-3)',
                  fontWeight: active ? 600 : 400,
                  background: active ? 'var(--surface)' : 'transparent',
                }}
              >
                <n.icon className="w-4 h-4" strokeWidth={active ? 2 : 1.5} />
                {n.label}
              </Link>
            );
          })}
        </div>

        <button
          onClick={toggle}
          className="flex items-center gap-2 px-3 py-1.5 rounded-md text-[12px]"
          style={{ color: 'var(--fg-3)' }}
        >
          {dark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          {dark ? 'Light mode' : 'Dark mode'}
        </button>
      </nav>

      {/* Top bar — mobile */}
      <div
        className="md:hidden fixed inset-x-0 top-0 z-50 h-11 flex items-center justify-between px-4 border-b"
        style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}
      >
        <Link href="/dashboard" className="display text-base">PlaceMe</Link>
        <div className="flex items-center gap-1">
          <button onClick={toggle} className="p-2" style={{ color: 'var(--fg-3)' }}>
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button onClick={() => setOpen(true)} className="p-2" style={{ color: 'var(--fg-2)' }}>
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="md:hidden fixed inset-0 z-50 bg-black/40"
              onClick={() => setOpen(false)}
            />
            <motion.nav
              initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="md:hidden fixed inset-y-0 left-0 z-50 w-56 border-r flex flex-col py-4 px-3"
              style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}
            >
              <div className="flex items-center justify-between px-3 mb-6">
                <span className="display text-lg">PlaceMe</span>
                <button onClick={() => setOpen(false)} style={{ color: 'var(--fg-3)' }}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              {NAV.map(n => {
                const active = pathname === n.href;
                return (
                  <Link
                    key={n.href} href={n.href}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 px-3 py-2 rounded-md text-sm"
                    style={{
                      color: active ? 'var(--fg)' : 'var(--fg-3)',
                      fontWeight: active ? 600 : 400,
                      background: active ? 'var(--surface)' : 'transparent',
                    }}
                  >
                    <n.icon className="w-4 h-4" />
                    {n.label}
                  </Link>
                );
              })}
            </motion.nav>
          </>
        )}
      </AnimatePresence>

      {/* Content */}
      <main className="flex-1 overflow-y-auto md:pt-0 pt-11">
        {children}
      </main>
    </div>
  );
}
