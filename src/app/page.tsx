'use client';

import Link from 'next/link';
import { motion, useInView, useScroll, useMotionValueEvent, useSpring, useTransform } from 'framer-motion';
import { useRef, useState } from 'react';
import {
  FolderOpen, FileText, Mail, ListChecks, ArrowRight,
  Sparkles, MessageSquare, Target, Menu, X, Send,
} from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' as const } },
};
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.08 } } };
const staggerSlow = { hidden: {}, visible: { transition: { staggerChildren: 0.15 } } };

function ScrollSection({ children, className, style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div ref={ref} initial="hidden" animate={inView ? 'visible' : 'hidden'} variants={stagger} className={className} style={style}>
      {children}
    </motion.div>
  );
}

const FEATURES = [
  {
    icon: FolderOpen,
    label: 'Portfolio Builder',
    description: 'Describe your experiences in natural language. AI structures them into polished, organized entries.',
    detail: 'Chat-based interface that understands context, extracts key details, and builds your professional portfolio automatically.',
  },
  {
    icon: FileText,
    label: 'Resume Generator',
    description: 'Paste a job description, get a tailored resume with a match score in seconds.',
    detail: 'AI analyzes the JD against your portfolio, highlights relevant skills, and generates a targeted resume.',
  },
  {
    icon: ListChecks,
    label: 'Application Tracker',
    description: 'Track every application from submitted to offer. Status, notes, everything in one place.',
    detail: 'Filter by status, search across companies, add notes, and see your pipeline at a glance.',
  },
  {
    icon: Mail,
    label: 'Cold Email Drafter',
    description: 'Generate personalized outreach emails, then humanize them to sound like you.',
    detail: 'Two-step process: AI drafts based on your profile and the role, then rewrites for natural tone.',
  },
];

const STEPS = [
  { num: '01', icon: MessageSquare, text: 'Tell us about yourself', sub: 'Quick onboarding — name, target role, and a short bio.' },
  { num: '02', icon: Sparkles, text: 'Build your portfolio via chat', sub: 'Describe experiences naturally. AI organizes everything.' },
  { num: '03', icon: Target, text: 'Generate, track, and land roles', sub: 'Tailored resumes, tracked applications, and cold emails.' },
];

function AppMockup() {
  return (
    <div className="border overflow-hidden" style={{ borderColor: 'var(--border)', background: '#09090B' }}>
      {/* Title bar */}
      <div className="flex items-center gap-1.5 px-3 py-2 border-b" style={{ borderColor: '#1C1C1E' }}>
        <div className="w-2.5 h-2.5" style={{ borderRadius: '50%', background: '#EF4444' }} />
        <div className="w-2.5 h-2.5" style={{ borderRadius: '50%', background: '#F59E0B' }} />
        <div className="w-2.5 h-2.5" style={{ borderRadius: '50%', background: '#22C55E' }} />
        <span className="ml-2 text-[10px]" style={{ color: '#71717A' }}>PlaceMe — Portfolio Builder</span>
      </div>
      {/* App content */}
      <div className="flex" style={{ height: '240px' }}>
        {/* Sidebar */}
        <div className="w-28 shrink-0 border-r p-2 space-y-0.5" style={{ borderColor: '#1C1C1E' }}>
          <p className="text-[9px] font-bold italic px-1.5 py-1 mb-2" style={{ color: '#FAFAF9', fontFamily: 'Georgia, serif' }}>PlaceMe</p>
          {['Portfolio', 'Resume', 'Tracker', 'Email'].map((t, i) => (
            <div key={t} className="flex items-center gap-1.5 px-1.5 py-1 text-[9px]"
              style={{
                color: i === 0 ? '#FAFAF9' : '#71717A',
                background: i === 0 ? '#18181B' : 'transparent',
                fontWeight: i === 0 ? 600 : 400,
              }}>
              {t}
            </div>
          ))}
        </div>
        {/* Chat area */}
        <div className="flex-1 flex flex-col p-3">
          <div className="flex-1 space-y-2">
            <div className="flex justify-end">
              <div className="px-2 py-1 text-[9px] max-w-[75%]" style={{ background: '#18181B', color: '#FAFAF9' }}>
                I interned at Google for 3 months working on the Search infrastructure team
              </div>
            </div>
            <div className="flex justify-start">
              <div className="px-2 py-1 text-[9px] max-w-[75%]" style={{ color: '#a3a3a3' }}>
                <span style={{ color: '#2563EB' }}>Added:</span> Google — Software Engineering Intern<br />
                Search Infrastructure team, 3-month internship
              </div>
            </div>
            <div className="flex justify-end">
              <div className="px-2 py-1 text-[9px] max-w-[75%]" style={{ background: '#18181B', color: '#FAFAF9' }}>
                I also built a real-time chat app with Next.js and WebSockets
              </div>
            </div>
            <div className="flex justify-start">
              <div className="px-2 py-1 text-[9px] max-w-[75%]" style={{ color: '#a3a3a3' }}>
                <span style={{ color: '#2563EB' }}>Added:</span> Real-time Chat Application<br />
                Built with Next.js, WebSockets, full-stack project
              </div>
            </div>
          </div>
          <div className="flex gap-1 mt-2">
            <div className="flex-1 border px-2 py-1 text-[9px]" style={{ borderColor: '#1C1C1E', color: '#71717A' }}>
              Tell me about your experience...
            </div>
            <div className="px-2 py-1 flex items-center" style={{ background: '#2563EB' }}>
              <Send className="w-2.5 h-2.5" style={{ color: '#fff' }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const [mobileNav, setMobileNav] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY, scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });

  useMotionValueEvent(scrollY, 'change', (v) => setScrolled(v > 20));

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      {/* Scroll progress bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[2px] z-[60] origin-left"
        style={{ scaleX, background: 'var(--accent)' }}
      />
      {/* Navbar */}
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
        style={{
          background: scrolled ? 'color-mix(in srgb, var(--bg) 85%, transparent)' : 'transparent',
          borderBottom: scrolled ? '1px solid var(--border)' : '1px solid transparent',
          backdropFilter: scrolled ? 'blur(16px) saturate(1.2)' : 'none',
          WebkitBackdropFilter: scrolled ? 'blur(16px) saturate(1.2)' : 'none',
        }}>
        <div className="max-w-[960px] mx-auto px-6 md:px-12 flex items-center justify-between h-14">
          <Link href="/" className="display text-lg no-underline flex items-center gap-2" style={{ color: 'var(--fg)' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke="#2563EB" strokeWidth="1.5"/>
              <circle cx="12" cy="9" r="2.5" fill="#2563EB" opacity="0.3"/>
              <circle cx="12" cy="9" r="1" fill="#2563EB"/>
            </svg>
            PlaceMe
          </Link>
          <div className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-[13px] no-underline transition-colors" style={{ color: 'var(--fg-muted)' }}
              onMouseEnter={e => { e.currentTarget.style.color = 'var(--fg)'; }}
              onMouseLeave={e => { e.currentTarget.style.color = 'var(--fg-muted)'; }}>Features</a>
            <a href="#how-it-works" className="text-[13px] no-underline transition-colors" style={{ color: 'var(--fg-muted)' }}
              onMouseEnter={e => { e.currentTarget.style.color = 'var(--fg)'; }}
              onMouseLeave={e => { e.currentTarget.style.color = 'var(--fg-muted)'; }}>How it works</a>
            <Link href="/app"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium no-underline transition-all duration-200"
              style={{ background: 'var(--accent)', color: '#fff' }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 2px 8px rgba(37,99,235,0.3)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'translateY(0)'; }}>
              Get started <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <button className="md:hidden w-10 h-10 flex items-center justify-center" onClick={() => setMobileNav(!mobileNav)} style={{ color: 'var(--fg)' }} aria-label="Menu">
            <svg width="18" height="14" viewBox="0 0 18 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <line x1="0" y1="1" x2="18" y2="1" style={{ transition: 'transform 0.3s ease, opacity 0.2s ease', transformOrigin: 'center', transform: mobileNav ? 'translateY(6px) rotate(45deg)' : 'none' }} />
              <line x1="0" y1="7" x2="18" y2="7" style={{ transition: 'opacity 0.2s ease', opacity: mobileNav ? 0 : 1 }} />
              <line x1="0" y1="13" x2="18" y2="13" style={{ transition: 'transform 0.3s ease, opacity 0.2s ease', transformOrigin: 'center', transform: mobileNav ? 'translateY(-6px) rotate(-45deg)' : 'none' }} />
            </svg>
          </button>
        </div>
      </motion.nav>

      {/* Mobile nav overlay */}
      {mobileNav && (
        <>
          <div className="fixed inset-0 z-40 bg-black/40 md:hidden" onClick={() => setMobileNav(false)} />
          <div className="fixed top-14 right-0 w-64 z-50 p-6 border-l md:hidden"
            style={{ background: 'var(--bg)', borderColor: 'var(--border)', height: 'calc(100vh - 56px)' }}>
            <div className="space-y-4">
              <a href="#features" onClick={() => setMobileNav(false)} className="block text-sm no-underline" style={{ color: 'var(--fg)' }}>Features</a>
              <a href="#how-it-works" onClick={() => setMobileNav(false)} className="block text-sm no-underline" style={{ color: 'var(--fg)' }}>How it works</a>
              <Link href="/app" onClick={() => setMobileNav(false)}
                className="block w-full text-center px-4 py-3 text-sm font-medium no-underline"
                style={{ background: 'var(--accent)', color: '#fff' }}>
                Get started
              </Link>
            </div>
          </div>
        </>
      )}

      <div className="max-w-[960px] mx-auto px-6 md:px-12">

        {/* Hero — two column */}
        <motion.section variants={stagger} initial="hidden" animate="visible"
          className="pt-28 md:pt-36 pb-8 md:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div>
              <motion.h1 variants={fadeUp}
                className="display-italic mb-5"
                style={{
                  fontSize: 'clamp(40px, 8vw, 72px)',
                  background: 'linear-gradient(90deg, var(--fg) 0%, var(--fg) 40%, var(--accent) 50%, var(--fg) 60%, var(--fg) 100%)',
                  backgroundSize: '200% 100%',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  animation: 'textShimmer 4s ease-in-out infinite',
                }}>
                PlaceMe
              </motion.h1>
              <motion.p variants={fadeUp}
                className="mb-8 max-w-lg"
                style={{ fontSize: 'clamp(18px, 3vw, 24px)', color: '#525252', lineHeight: 1.4 }}>
                AI-powered portfolio builder, resume generator, application tracker, and cold email drafter — everything a student needs to land their dream placement, in one tool.
              </motion.p>
              <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-3">
                <Link href="/app"
                  className="group inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium no-underline transition-all duration-200 relative overflow-hidden"
                  style={{ background: 'var(--accent)', color: '#fff' }}
                  onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 4px 12px rgba(37,99,235,0.3)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'translateY(0)'; }}>
                  <span className="absolute inset-0" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent)', transform: 'translateX(-100%)', animation: 'shimmer 3s infinite' }} />
                  Start planning <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <a href="#features"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium no-underline border transition-all duration-200"
                  style={{ borderColor: 'var(--border)', color: 'var(--fg)', background: 'transparent', borderRadius: 0 }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--fg)'; }}>
                  See features
                </a>
              </motion.div>
              <motion.p variants={fadeUp}
                className="mt-4 text-[13px]" style={{ color: '#525252' }}>
                No sign-up needed. Everything runs in your browser.
              </motion.p>
            </div>
            <motion.div variants={fadeUp} className="hidden lg:block">
              <AppMockup />
            </motion.div>
          </div>
        </motion.section>

        {/* Description */}
        <ScrollSection>
          <motion.div variants={fadeUp}
            className="pb-20 border-t pt-12" style={{ borderColor: 'var(--border)' }}>
            <p style={{ fontSize: '20px', maxWidth: '600px', color: '#525252', lineHeight: 1.7 }}>
              PlaceMe is an AI-powered career assistant that helps students build portfolios, generate tailored
              resumes, track applications, and draft cold emails — all from a single, clean interface.
            </p>
          </motion.div>
        </ScrollSection>

        {/* Stats */}
        <ScrollSection className="pb-16">
          <motion.div variants={fadeUp} className="grid grid-cols-2 md:grid-cols-4 gap-px border" style={{ borderColor: 'var(--border)' }}>
            {[
              { value: '4', label: 'AI tools' },
              { value: '0', label: 'accounts needed' },
              { value: '100%', label: 'browser-based' },
              { value: '∞', label: 'free usage' },
            ].map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1, ease: 'easeOut' }}
                className="py-6 px-4 text-center transition-colors duration-200 hover:bg-[var(--surface)]"
              >
                <p className="display text-2xl md:text-3xl mb-1" style={{ color: 'var(--accent)' }}>{s.value}</p>
                <p className="text-[11px] uppercase tracking-[0.08em]" style={{ color: '#525252' }}>{s.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </ScrollSection>

        {/* Features */}
        <section id="features">
          <ScrollSection>
            <motion.p variants={fadeUp} className="section-label mb-8">What you get</motion.p>
          </ScrollSection>
          <div className="grid md:grid-cols-2 gap-4 mb-20">
            {FEATURES.map((f) => (
              <ScrollSection key={f.label}>
                <motion.div variants={fadeUp}
                  className="p-6 border transition-all duration-200"
                  style={{ borderColor: 'var(--border)' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.06)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-9 h-9 flex items-center justify-center border"
                      style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
                      <f.icon className="w-4.5 h-4.5" style={{ color: 'var(--accent)' }} />
                    </div>
                    <p className="section-label" style={{ fontSize: '12px' }}>{f.label}</p>
                  </div>
                  <p className="display mb-2" style={{ fontSize: '20px', color: 'var(--fg)', lineHeight: 1.3 }}>
                    {f.description}
                  </p>
                  <p className="text-[13px]" style={{ color: '#525252', lineHeight: 1.6 }}>
                    {f.detail}
                  </p>
                </motion.div>
              </ScrollSection>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works">
          <ScrollSection className="py-20 border-t" style={{ borderColor: 'var(--border)' }}>
            <motion.p variants={fadeUp} className="section-label mb-12">How it works</motion.p>
            <motion.div variants={staggerSlow} initial="hidden" animate="visible">
              <div className="grid md:grid-cols-3 gap-8">
                {STEPS.map(s => (
                  <ScrollSection key={s.num}>
                    <motion.div variants={fadeUp}>
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 flex items-center justify-center border"
                          style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
                          <s.icon className="w-5 h-5" style={{ color: 'var(--accent)' }} />
                        </div>
                        <span className="display" style={{ fontSize: '36px', color: 'var(--accent)' }}>{s.num}</span>
                      </div>
                      <p className="text-[15px] font-semibold mb-1" style={{ color: 'var(--fg)' }}>{s.text}</p>
                      <p className="text-[13px]" style={{ color: '#525252', lineHeight: 1.6 }}>{s.sub}</p>
                    </motion.div>
                  </ScrollSection>
                ))}
              </div>
            </motion.div>
          </ScrollSection>
        </section>

        {/* CTA */}
        <ScrollSection className="py-16 border-t text-center" style={{ borderColor: 'var(--border)' }}>
          <motion.h2 variants={fadeUp} className="display-italic mb-4" style={{ fontSize: '36px', color: 'var(--fg)' }}>
            Ready to get started?
          </motion.h2>
          <motion.p variants={fadeUp} className="text-sm mb-6" style={{ color: '#525252' }}>
            No accounts. No clutter. Just the tools you need.
          </motion.p>
          <motion.div variants={fadeUp}>
            <Link href="/app"
              className="group inline-flex items-center gap-2 px-8 py-3.5 text-sm font-medium no-underline transition-all duration-200"
              style={{ background: 'var(--accent)', color: '#fff' }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 4px 12px rgba(37,99,235,0.3)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'translateY(0)'; }}>
              Start planning <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </motion.div>
        </ScrollSection>

        {/* Footer */}
        <footer className="py-8 border-t flex flex-col sm:flex-row items-center justify-between gap-4" style={{ borderColor: 'var(--border)' }}>
          <p className="text-[12px]" style={{ color: '#525252' }}>
            Your AI-powered placement companion
          </p>
          <div className="flex items-center gap-4">
            <div className="inline-flex items-center gap-1.5 text-[11px]" style={{ color: '#525252' }}>
              <Sparkles className="w-3 h-3" style={{ color: 'var(--accent)' }} />
              Built with Gemini AI
            </div>
            <span style={{ color: 'var(--border)' }}>|</span>
            <a href="https://github.com/shivansh193/placeme" target="_blank" rel="noopener noreferrer"
              className="text-[12px] editorial-link" style={{ color: '#525252' }}>
              GitHub
            </a>
            <span style={{ color: 'var(--border)' }}>|</span>
            <span className="text-[12px]" style={{ color: '#525252' }}>
              ForgeHacks 2026
            </span>
          </div>
        </footer>
      </div>

      {/* Back to top */}
      <motion.button
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: scrolled ? 1 : 0, scale: scrolled ? 1 : 0.8 }}
        transition={{ duration: 0.2 }}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="fixed bottom-6 right-6 w-10 h-10 flex items-center justify-center border transition-colors z-50"
        style={{ background: 'var(--bg)', borderColor: 'var(--border)', pointerEvents: scrolled ? 'auto' : 'none' }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent)'; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--fg)'; }}
        aria-label="Back to top"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 19V5M5 12l7-7 7 7" />
        </svg>
      </motion.button>
    </div>
  );
}
