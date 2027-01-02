'use client';

import { useEffect, useState } from 'react';

type FooterVariant = 'light' | 'dark';

type FooterProps = {
  variant?: FooterVariant;
  brandName?: string;
  showSecurityNote?: boolean;
};

export function Footer({
  variant = 'light',
  brandName = 'FinFlow Pro',
  showSecurityNote = false,
}: FooterProps) {
  const [currentYear, setCurrentYear] = useState<number>(2027);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  if (variant === 'dark') {
    return (
      <footer className="relative z-10 mt-auto border-t border-white/10 bg-slate-950/40 backdrop-blur-sm py-5 px-4 text-center text-[11px] text-emerald-100/75">
        <p>
          © {currentYear}{' '}
          <span className="font-bold text-white">{brandName}</span>. All rights
          reserved.
        </p>
        {showSecurityNote && (
          <p className="mt-1 text-[10px] text-emerald-200/60">
            Supabase Auth &amp; Row Level Security • Vercel Analytics
          </p>
        )}
      </footer>
    );
  }

  return (
    <footer className="mt-12 border-t border-slate-200 bg-white/85 backdrop-blur-sm py-5 px-4 text-center text-xs text-slate-500">
      <p>
        © {currentYear}{' '}
        <span className="font-bold text-slate-800">{brandName}</span>. All rights
        reserved.
      </p>
      {showSecurityNote && (
        <p className="mt-1 text-[11px] text-slate-400">
          Supabase Auth &amp; Row Level Security • Vercel Analytics
        </p>
      )}
    </footer>
  );
}

export default Footer;