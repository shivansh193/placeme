'use client';

import Link from 'next/link';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

const fadeUp = { hidden: { opacity: 0, y: 8 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } };
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.06 } } };

function ScrollSection({ children, className, style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  return (
    <motion.div ref={ref} initial="hidden" animate={inView ? 'visible' : 'hidden'} variants={stagger} className={className} style={style}>
      {children}
    </motion.div>
  );
}

const FEATURES = [
  {
    label: 'Portfolio Builder',
    description: 'Describe your experiences in natural language. AI structures them into polished entries.',
  },
  {
    label: 'Resume Generator',
    description: 'Paste a job description, get a tailored resume with a match score in seconds.',
  },
  {
    label: 'Application Tracker',
    description: 'Track every application from submitted to offer. Status, notes, everything in one place.',
  },
];

const STEPS = [
  { num: '01', text: 'Tell us about yourself' },
  { num: '02', text: 'Build your portfolio via chat' },
  { num: '03', text: 'Generate, track, and land roles' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <div className="max-w-[960px] mx-auto px-6 md:px-12">

        {/* Hero */}
        <motion.section variants={stagger} initial="hidden" animate="visible"
          className="pt-32 pb-20">
          <motion.h1 variants={fadeUp}
            className="display-italic mb-4"
            style={{ fontSize: 'clamp(40px, 8vw, 72px)', color: 'var(--fg)' }}>
            PlaceMe
          </motion.h1>
          <motion.p variants={fadeUp}
            className="mb-10"
            style={{ fontSize: '24px', color: 'var(--fg-muted)', lineHeight: 1.4 }}>
            Your placement journey, organized.
          </motion.p>
          <motion.div variants={fadeUp}>
            <Link href="/app"
              className="inline-block py-3 px-6 text-sm font-medium no-underline"
              style={{
                background: 'var(--btn-bg)', color: 'var(--btn-fg)',
                borderRadius: 0,
              }}>
              Start planning
            </Link>
          </motion.div>
          <motion.p variants={fadeUp}
            className="mt-4 text-[13px]" style={{ color: 'var(--fg-muted)' }}>
            No sign-up needed.
          </motion.p>
        </motion.section>

        {/* Description */}
        <ScrollSection>
          <motion.div variants={fadeUp}
            className="pb-20 border-t pt-12" style={{ borderColor: 'var(--border)' }}>
            <p style={{ fontSize: '20px', maxWidth: '600px', color: 'var(--body)', lineHeight: 1.7 }}>
              PlaceMe is an AI-powered career assistant that helps students build portfolios, generate tailored
              resumes, track applications, and draft cold emails — all from a single, clean interface.
              No accounts, no clutter, just the tools you need to land your next role.
            </p>
          </motion.div>
        </ScrollSection>

        {/* Features */}
        <ScrollSection>
          {FEATURES.map((f, i) => (
            <motion.div key={f.label} variants={fadeUp}
              className={`py-10 ${i < FEATURES.length - 1 ? 'border-b' : ''} ${i === 0 ? 'border-t' : ''}`}
              style={{ borderColor: 'var(--border)' }}>
              <p className="section-label mb-3">{f.label}</p>
              <p className="display" style={{ fontSize: '28px', color: 'var(--fg)', lineHeight: 1.2 }}>
                {f.description}
              </p>
            </motion.div>
          ))}
        </ScrollSection>

        {/* How it works */}
        <ScrollSection className="py-20 border-t" style={{ borderColor: 'var(--border)' } as React.CSSProperties}>
          <motion.p variants={fadeUp} className="section-label mb-10">How it works</motion.p>
          <div className="grid md:grid-cols-3 gap-8">
            {STEPS.map(s => (
              <motion.div key={s.num} variants={fadeUp}>
                <p className="display mb-2" style={{ fontSize: '48px', color: 'var(--fg)' }}>{s.num}</p>
                <p style={{ color: 'var(--body)', fontSize: '16px' }}>{s.text}</p>
              </motion.div>
            ))}
          </div>
        </ScrollSection>

        {/* Footer */}
        <footer className="py-10 border-t text-center" style={{ borderColor: 'var(--border)' }}>
          <p className="text-[12px]" style={{ color: 'var(--fg-muted)' }}>
            Built for ForgeHacks 2026 &middot; Open Innovation
          </p>
        </footer>
      </div>
    </div>
  );
}
