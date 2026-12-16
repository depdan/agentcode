'use client';

import { useEffect, useState } from 'react';
import MascotLogo from './MascotLogo';

interface WelcomeSplashProps {
  onFinish: () => void;
}

export default function WelcomeSplash({ onFinish }: WelcomeSplashProps) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setExiting(true), 1500);
    const t2 = setTimeout(() => onFinish(), 1900);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [onFinish]);

  return (
    <div
      role="status"
      aria-label="Memuat ProjectInDong"
      onClick={() => {
        setExiting(true);
        setTimeout(onFinish, 220);
      }}
      className={`fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center bg-[#f5f8fc] text-slate-900 transition-all duration-400 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Airy iOS daylight sky wash */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,_rgba(56,189,248,0.16)_0%,_rgba(245,248,252,0)_62%)]" />

      {/* iPhone Frosted Glass Welcome Card */}
      <div className="relative flex flex-col items-center rounded-[2rem] border border-white/90 bg-white/75 px-10 py-9 shadow-[0_20px_50px_rgba(15,23,42,0.08)] backdrop-blur-2xl animate-splash-logo">
        <MascotLogo size={88} />

        <div className="mt-5 text-center animate-splash-text">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
            Selamat datang di ProjectInDong
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Analis, UI/UX, Programmer, dan QA dalam satu ruang kerja.
          </p>
        </div>

        <div className="mt-6 h-1 w-40 overflow-hidden rounded-full bg-slate-200/80">
          <div className="h-full w-full bg-[#007AFF] animate-splash-bar origin-left" />
        </div>
      </div>
    </div>
  );
}
