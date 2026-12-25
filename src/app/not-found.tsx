import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6" style={{ background: 'var(--bg)', color: 'var(--fg)' }}>
      <p className="text-[13px] tracking-[0.15em] uppercase mb-4" style={{ color: 'var(--fg-muted)' }}>
        404
      </p>
      <h1 className="font-display italic text-[48px] leading-[1.1] mb-6">
        Page not found
      </h1>
      <p className="text-[15px] mb-8 max-w-[360px] text-center leading-relaxed" style={{ color: 'var(--fg-muted)' }}>
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <Link
        href="/"
        className="inline-flex items-center gap-2 px-6 py-3 text-[13px] font-medium tracking-wide"
        style={{ background: 'var(--btn-bg)', color: 'var(--btn-fg)', border: 'none' }}
      >
        Back to PlaceMe
      </Link>
    </main>
  );
}
