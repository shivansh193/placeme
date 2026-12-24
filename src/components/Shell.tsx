'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard, FolderOpen, FileText, ListChecks, Mail, Menu, X,
} from 'lucide-react';

const NAV = [
  { href: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/app/portfolio', label: 'Portfolio', icon: FolderOpen },
  { href: '/app/generate', label: 'Generate', icon: FileText },
  { href: '/app/tracker', label: 'Tracker', icon: ListChecks },
  { href: '/app/cold-email', label: 'Cold Email', icon: Mail },
];

export default function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('placeme-theme');
    if (stored === 'dark' || (!stored && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setDark(true); document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleTheme = () => {
    setDark(d => {
      const next = !d;
      document.documentElement.classList.toggle('dark', next);
      localStorage.setItem('placeme-theme', next ? 'dark' : 'light');
      return next;
    });
  };

  return (
    <div className="flex h-screen" style={{ background: 'var(--bg)' }}>
      {/* Desktop sidebar */}
      <nav className="hidden md:flex flex-col w-48 shrink-0 border-r py-5 px-4"
        style={{ borderColor: 'var(--border)' }}>
        <Link href="/app/dashboard" className="display text-lg mb-8 block" style={{ color: 'var(--fg)' }}>
          PlaceMe
        </Link>
        <div className="flex-1 space-y-0.5">
          {NAV.map(n => {
            const active = pathname === n.href;
            return (
              <Link key={n.href} href={n.href}
                className="flex items-center gap-2.5 px-2.5 py-2 text-[13px] transition-colors"
                style={{
                  color: active ? 'var(--fg)' : 'var(--fg-muted)',
                  fontWeight: active ? 600 : 400,
                }}>
                <n.icon className="w-4 h-4" />
                {n.label}
              </Link>
            );
          })}
        </div>
        <button onClick={toggleTheme}
          className="text-[12px] text-left px-2.5 py-2"
          style={{ color: 'var(--fg-muted)' }}>
          {dark ? 'Light mode' : 'Dark mode'}
        </button>
      </nav>

      {/* Mobile header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 h-12 border-b"
        style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}>
        <Link href="/app/dashboard" className="display text-base" style={{ color: 'var(--fg)' }}>PlaceMe</Link>
        <button onClick={() => setMobileOpen(true)} style={{ color: 'var(--fg)' }}><Menu className="w-5 h-5" /></button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <>
          <div className="fixed inset-0 z-50 bg-black/40 md:hidden" onClick={() => setMobileOpen(false)} />
          <div className="fixed top-0 left-0 bottom-0 w-56 z-50 border-r p-5 md:hidden"
            style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}>
            <div className="flex items-center justify-between mb-6">
              <span className="display text-base" style={{ color: 'var(--fg)' }}>PlaceMe</span>
              <button onClick={() => setMobileOpen(false)} style={{ color: 'var(--fg-muted)' }}><X className="w-4 h-4" /></button>
            </div>
            {NAV.map(n => {
              const active = pathname === n.href;
              return (
                <Link key={n.href} href={n.href} onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 px-2 py-2 text-[13px]"
                  style={{ color: active ? 'var(--fg)' : 'var(--fg-muted)', fontWeight: active ? 600 : 400 }}>
                  <n.icon className="w-4 h-4" /> {n.label}
                </Link>
              );
            })}
            <button onClick={toggleTheme} className="text-[12px] mt-4 px-2" style={{ color: 'var(--fg-muted)' }}>
              {dark ? 'Light mode' : 'Dark mode'}
            </button>
          </div>
        </>
      )}

      {/* Content */}
      <main className="flex-1 overflow-y-auto md:pt-0 pt-12">
        {children}
      </main>
    </div>
  );
}
