'use client';

import Link from 'next/link';
import { motion, useInView, useScroll, useMotionValueEvent } from 'framer-motion';
import { useRef, useState } from 'react';
import {
  FolderOpen, FileText, Mail, ListChecks, ArrowRight,
  Sparkles, MessageSquare, Target, Menu, X,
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

export default function LandingPage() {
  const [mobileNav, setMobileNav] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (v) => setScrolled(v > 20));

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      {/* Navbar */}
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
        style={{
          background: scrolled ? 'var(--bg)' : 'transparent',
          borderBottom: scrolled ? '1px solid var(--border)' : '1px solid transparent',
          backdropFilter: scrolled ? 'blur(12px)' : 'none',
        }}>
        <div className="max-w-[960px] mx-auto px-6 md:px-12 flex items-center justify-between h-14">
          <Link href="/" className="display text-lg no-underline" style={{ color: 'var(--fg)' }}>PlaceMe</Link>
          <div className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-[13px] no-underline hover:underline transition-all" style={{ color: 'var(--fg-muted)' }}>Features</a>
            <a href="#how-it-works" className="text-[13px] no-underline hover:underline transition-all" style={{ color: 'var(--fg-muted)' }}>How it works</a>
            <Link href="/app"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium no-underline transition-all"
              style={{ background: 'var(--accent)', color: '#fff', borderRadius: '4px' }}>
              Get started <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <button className="md:hidden" onClick={() => setMobileNav(true)} style={{ color: 'var(--fg)' }}>
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </motion.nav>

      {/* Mobile nav overlay */}
      {mobileNav && (
        <>
          <div className="fixed inset-0 z-50 bg-black/40 md:hidden" onClick={() => setMobileNav(false)} />
          <div className="fixed top-0 right-0 bottom-0 w-64 z-50 p-6 md:hidden" style={{ background: 'var(--bg)' }}>
            <div className="flex justify-end mb-8">
              <button onClick={() => setMobileNav(false)} style={{ color: 'var(--fg-muted)' }}><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4">
              <a href="#features" onClick={() => setMobileNav(false)} className="block text-sm no-underline" style={{ color: 'var(--fg)' }}>Features</a>
              <a href="#how-it-works" onClick={() => setMobileNav(false)} className="block text-sm no-underline" style={{ color: 'var(--fg)' }}>How it works</a>
              <Link href="/app" onClick={() => setMobileNav(false)}
                className="block w-full text-center px-4 py-3 text-sm font-medium no-underline"
                style={{ background: 'var(--accent)', color: '#fff', borderRadius: '4px' }}>
                Get started
              </Link>
            </div>
          </div>
        </>
      )}

      <div className="max-w-[960px] mx-auto px-6 md:px-12">

        {/* Hero */}
        <motion.section variants={stagger} initial="hidden" animate="visible"
          className="pt-32 md:pt-40 pb-20 md:pb-28 relative">
          <motion.div variants={fadeUp}
            className="inline-flex items-center gap-2 px-3 py-1.5 mb-6 border text-[12px] font-medium"
            style={{ borderColor: 'var(--border)', color: 'var(--fg-muted)', borderRadius: '4px' }}>
            <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
            Powered by Gemini AI
          </motion.div>
          <motion.h1 variants={fadeUp}
            className="display-italic mb-5"
            style={{ fontSize: 'clamp(40px, 8vw, 72px)', color: 'var(--fg)' }}>
            PlaceMe
          </motion.h1>
          <motion.p variants={fadeUp}
            className="mb-8 max-w-lg"
            style={{ fontSize: 'clamp(18px, 3vw, 24px)', color: 'var(--fg-muted)', lineHeight: 1.4 }}>
            Your placement journey, organized. Four tools in one platform to land the role you deserve.
          </motion.p>
          <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-3">
            <Link href="/app"
              className="group inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium no-underline transition-all duration-200"
              style={{ background: 'var(--accent)', color: '#fff', borderRadius: '4px' }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 4px 12px rgba(37,99,235,0.3)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'translateY(0)'; }}>
              Start planning <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <a href="#features"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium no-underline border transition-all duration-200"
              style={{ borderColor: 'var(--border)', color: 'var(--fg)', borderRadius: '4px', background: 'transparent' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--fg-muted)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; }}>
              See features
            </a>
          </motion.div>
          <motion.p variants={fadeUp}
            className="mt-4 text-[13px]" style={{ color: 'var(--fg-muted)' }}>
            No sign-up needed. Everything runs in your browser.
          </motion.p>
        </motion.section>

        {/* Description */}
        <ScrollSection>
          <motion.div variants={fadeUp}
            className="pb-20 border-t pt-12" style={{ borderColor: 'var(--border)' }}>
            <p style={{ fontSize: '20px', maxWidth: '600px', color: 'var(--body)', lineHeight: 1.7 }}>
              PlaceMe is an AI-powered career assistant that helps students build portfolios, generate tailored
              resumes, track applications, and draft cold emails — all from a single, clean interface.
            </p>
          </motion.div>
        </ScrollSection>

        {/* Features */}
        <section id="features">
          <ScrollSection>
            <motion.p variants={fadeUp} className="section-label mb-8">What you get</motion.p>
          </ScrollSection>
          <div className="grid md:grid-cols-2 gap-4 mb-20">
            {FEATURES.map((f, i) => (
              <ScrollSection key={f.label}>
                <motion.div variants={fadeUp}
                  className="p-6 border transition-all duration-200 group"
                  style={{ borderColor: 'var(--border)', borderRadius: '4px' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.boxShadow = 'none'; }}>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-9 h-9 flex items-center justify-center border"
                      style={{ borderColor: 'var(--border)', borderRadius: '4px', background: 'var(--surface)' }}>
                      <f.icon className="w-4.5 h-4.5" style={{ color: 'var(--accent)' }} />
                    </div>
                    <p className="section-label" style={{ fontSize: '12px' }}>{f.label}</p>
                  </div>
                  <p className="display mb-2" style={{ fontSize: '20px', color: 'var(--fg)', lineHeight: 1.3 }}>
                    {f.description}
                  </p>
                  <p className="text-[13px]" style={{ color: 'var(--fg-muted)', lineHeight: 1.6 }}>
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
                          style={{ borderColor: 'var(--border)', borderRadius: '4px', background: 'var(--surface)' }}>
                          <s.icon className="w-5 h-5" style={{ color: 'var(--accent)' }} />
                        </div>
                        <span className="display" style={{ fontSize: '36px', color: 'var(--fg)' }}>{s.num}</span>
                      </div>
                      <p className="text-[15px] font-semibold mb-1" style={{ color: 'var(--fg)' }}>{s.text}</p>
                      <p className="text-[13px]" style={{ color: 'var(--fg-muted)', lineHeight: 1.6 }}>{s.sub}</p>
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
          <motion.p variants={fadeUp} className="text-sm mb-6" style={{ color: 'var(--fg-muted)' }}>
            No accounts. No clutter. Just the tools you need.
          </motion.p>
          <motion.div variants={fadeUp}>
            <Link href="/app"
              className="group inline-flex items-center gap-2 px-8 py-3.5 text-sm font-medium no-underline transition-all duration-200"
              style={{ background: 'var(--accent)', color: '#fff', borderRadius: '4px' }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 4px 12px rgba(37,99,235,0.3)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'translateY(0)'; }}>
              Start planning <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </motion.div>
        </ScrollSection>

        {/* Footer */}
        <footer className="py-8 border-t flex flex-col sm:flex-row items-center justify-between gap-3" style={{ borderColor: 'var(--border)' }}>
          <p className="text-[12px]" style={{ color: 'var(--fg-muted)' }}>
            Your AI-powered placement companion
          </p>
          <div className="flex items-center gap-4">
            <a href="https://github.com/shivansh193/placeme" target="_blank" rel="noopener noreferrer"
              className="text-[12px] no-underline hover:underline" style={{ color: 'var(--fg-muted)' }}>
              GitHub
            </a>
            <span className="text-[12px]" style={{ color: 'var(--fg-muted)' }}>
              ForgeHacks 2026
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
