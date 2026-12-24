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
  Zap,
  User,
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

  const NavLink = ({ item, mobile = false }: { item: typeof NAV_ITEMS[0]; mobile?: boolean }) => {
    const active = pathname === item.href || pathname.startsWith(item.href + '/');
    return (
      <Link
        href={item.href}
        onClick={mobile ? () => setMobileOpen(false) : undefined}
        className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-200 ${active ? 'nav-active' : ''}`}
        style={{
          background: active ? 'var(--accent-bg)' : 'transparent',
          color: active ? 'var(--color-accent)' : 'var(--muted)',
        }}
      >
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
          style={{
            background: active ? 'linear-gradient(135deg, var(--gradient-from), var(--gradient-to))' : 'transparent',
          }}
        >
          <item.icon
            className="w-[16px] h-[16px] transition-colors"
            style={{ color: active ? 'white' : 'var(--muted-2)' }}
          />
        </div>
        {item.label}
      </Link>
    );
  };

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--background)' }}>
      {/* Desktop Sidebar */}
      <aside
        className="hidden md:flex flex-col w-[260px] shrink-0 border-r"
        style={{ borderColor: 'var(--border-color)', background: 'var(--sidebar-bg)' }}
      >
        {/* Logo */}
        <div className="p-6 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center animate-glow"
            style={{ background: 'linear-gradient(135deg, var(--gradient-from), var(--gradient-to))' }}>
            <Zap className="w-[18px] h-[18px] text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight gradient-text">PlaceMe</span>
        </div>

        {/* Nav section label */}
        <div className="px-6 mb-2">
          <p className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: 'var(--muted-2)' }}>
            Menu
          </p>
        </div>

        {/* Nav items */}
        <nav className="flex-1 px-3 space-y-1">
          {NAV_ITEMS.map(item => (
            <NavLink key={item.href} item={item} />
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 mx-3 mb-3 rounded-xl" style={{ background: 'var(--glow)' }}>
          {profile && (
            <div className="flex items-center gap-3 mb-3">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, var(--gradient-from), var(--gradient-to))' }}
              >
                <User className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{profile.name}</p>
                <p className="text-[11px] truncate" style={{ color: 'var(--muted)' }}>{profile.targetRole}</p>
              </div>
            </div>
          )}
          <button
            onClick={toggleDark}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs w-full transition-all hover:opacity-80"
            style={{ color: 'var(--muted)', background: 'var(--card)' }}
          >
            {dark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            {dark ? 'Light mode' : 'Dark mode'}
          </button>
        </div>
      </aside>

      {/* Mobile header */}
      <div
        className="md:hidden fixed top-0 left-0 right-0 z-50 h-14 flex items-center justify-between px-4 border-b"
        style={{ background: 'var(--sidebar-bg)', borderColor: 'var(--border-color)', backdropFilter: 'blur(12px)' }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, var(--gradient-from), var(--gradient-to))' }}
          >
            <Zap className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold gradient-text">PlaceMe</span>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={toggleDark} className="p-2 rounded-lg" style={{ color: 'var(--muted)' }}>
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button onClick={() => setMobileOpen(true)} className="p-2 rounded-lg" style={{ color: 'var(--muted)' }}>
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Mobile nav overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="md:hidden fixed inset-0 z-50"
              style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="md:hidden fixed inset-y-0 left-0 z-50 w-[280px] flex flex-col"
              style={{ background: 'var(--sidebar-bg)' }}
            >
              <div className="p-5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                    style={{ background: 'linear-gradient(135deg, var(--gradient-from), var(--gradient-to))' }}>
                    <Zap className="w-4 h-4 text-white" />
                  </div>
                  <span className="font-bold text-lg gradient-text">PlaceMe</span>
                </div>
                <button onClick={() => setMobileOpen(false)} className="p-2 rounded-lg" style={{ color: 'var(--muted)' }}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 px-3 space-y-1">
                {NAV_ITEMS.map(item => (
                  <NavLink key={item.href} item={item} mobile />
                ))}
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto md:pt-0 pt-14">
        {children}
      </main>
    </div>
  );
}
