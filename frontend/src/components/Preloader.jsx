import React, { useEffect, useState } from "react";
import { Sparkles, Zap, MessageCircle, Briefcase, CheckCircle2 } from "lucide-react";
import { LogoMark } from "./Logo";

const PRELOADER_DURATION_MS = 5000;
const EXIT_TRANSITION_MS = 550;

const STAGES = [
  { threshold: 0, label: "Initializing CampusLoop Engine", tag: "Core Engine", icon: Zap },
  { threshold: 25, label: "Warming up AI Notes & Interview Studio", tag: "AI Studio", icon: Sparkles },
  { threshold: 55, label: "Syncing Live Chat & 20+ LPA Job Feed", tag: "Live Sync", icon: MessageCircle },
  { threshold: 85, label: "Ready to Launch Your Campus OS", tag: "Ready", icon: Briefcase },
];

const Preloader = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  const triggerExit = () => {
    setProgress(100);
    setExiting(true);
  };

  useEffect(() => {
    let rafId = null;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const linear = Math.min(1, elapsed / PRELOADER_DURATION_MS);
      // Smooth ease-out curve so progress glides naturally toward 100%
      const eased = 1 - Math.pow(1 - linear, 2.2);
      const pct = Math.min(100, Math.round(eased * 100));
      setProgress(pct);

      if (linear < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setExiting(true);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    if (!exiting) return;
    const timer = setTimeout(() => {
      onComplete?.();
    }, EXIT_TRANSITION_MS);
    return () => clearTimeout(timer);
  }, [exiting, onComplete]);

  const activeStageIndex = STAGES.reduce(
    (acc, stage, idx) => (progress >= stage.threshold ? idx : acc),
    0
  );
  const activeStage = STAGES[activeStageIndex];

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden bg-[#0E021D] text-white transition-all duration-500 ease-out select-none ${
        exiting ? "opacity-0 scale-105 pointer-events-none" : "opacity-100 scale-100"
      }`}
    >
      {/* AMBIENT AURORA GLOWS */}
      <div className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-[#9333EA]/30 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-28 -right-24 h-96 w-96 rounded-full bg-[#EC4899]/25 blur-[130px]" />
      <div className="pointer-events-none absolute top-1/2 left-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FF5A5F]/15 blur-[110px]" />

      {/* SUBTLE GRID OVERLAY */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(236,72,153,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(147,51,234,0.4) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* SKIP BUTTON */}
      <button
        type="button"
        onClick={triggerExit}
        className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20 inline-flex items-center gap-1.5 rounded-full border border-fuchsia-400/30 bg-white/5 px-3.5 sm:px-4 py-1.5 text-xs font-semibold text-purple-100 backdrop-blur-md transition hover:border-pink-400/60 hover:bg-white/10 cursor-pointer"
      >
        Skip
        <span aria-hidden="true">→</span>
      </button>

      {/* CENTER CONTENT */}
      <div className="relative z-10 flex w-full max-w-md flex-col items-center px-5 sm:px-6 text-center">
        {/* ORBITAL LOGO EMBLEM */}
        <div className="relative mb-6 sm:mb-8 flex h-28 w-28 sm:h-36 sm:w-36 items-center justify-center">
          {/* Outer slow orbital ring */}
          <div className="cl-spin-slow absolute inset-0 rounded-full border border-fuchsia-500/25">
            <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-[#EC4899] shadow-[0_0_16px_#EC4899]" />
          </div>

          {/* Inner counter-rotating dashed ring */}
          <div className="cl-spin-reverse absolute inset-3 rounded-full border border-dashed border-purple-400/45">
            <span className="absolute -bottom-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-[#FF5A5F] shadow-[0_0_14px_#FF5A5F]" />
          </div>

          {/* Ambient pulse halo */}
          <div className="absolute inset-6 rounded-3xl bg-gradient-to-br from-[#9333EA] via-[#EC4899] to-[#FF5A5F] opacity-40 blur-xl animate-pulse" />

          {/* Logo glass tile */}
          <div className="cl-float relative flex h-20 w-20 items-center justify-center rounded-3xl border border-white/25 bg-[#190730]/90 shadow-2xl shadow-purple-950/80 backdrop-blur-xl">
            <LogoMark className="h-12 w-12" />
          </div>
        </div>

        {/* BRAND WORDMARK */}
        <p className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-fuchsia-400/30 bg-fuchsia-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-pink-200">
          <Sparkles className="h-3 w-3 text-[#EC4899]" />
          AI-Powered Campus OS
        </p>

        <h1 className="cl-shimmer bg-gradient-to-r from-white via-[#F9A8D4] to-[#FF8A80] bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-5xl">
          CampusLoop
        </h1>

        <p className="mt-2.5 text-xs font-medium text-purple-200/80 sm:text-sm">
          {activeStage.label}
        </p>

        {/* PROGRESS BAR */}
        <div className="mt-7 w-full">
          <div className="mb-2 flex items-center justify-between text-[11px] font-semibold">
            <span className="uppercase tracking-[0.18em] text-purple-300/75">
              Loading Experience
            </span>
            <span className="tabular-nums text-pink-300">{progress}%</span>
          </div>

          <div className="relative h-2 w-full overflow-hidden rounded-full border border-white/10 bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#9333EA] via-[#EC4899] to-[#FF5A5F] shadow-[0_0_20px_rgba(236,72,153,0.75)] transition-[width] duration-75 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* MILESTONE PILLS */}
        <div className="mt-6 grid w-full grid-cols-2 gap-2 sm:grid-cols-4">
          {STAGES.map((stage, idx) => {
            const done = idx < activeStageIndex || progress === 100;
            const current = idx === activeStageIndex && !done;
            const Icon = done ? CheckCircle2 : stage.icon;
            return (
              <div
                key={stage.tag}
                className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-2 text-[10px] font-semibold transition-all duration-300 ${
                  done
                    ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
                    : current
                    ? "border-pink-400/55 bg-gradient-to-b from-[#9333EA]/30 to-[#EC4899]/20 text-white shadow-md shadow-pink-500/20"
                    : "border-white/10 bg-white/5 text-purple-200/45"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="truncate">{stage.tag}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* FOOTER BADGE */}
      <p className="absolute bottom-4 sm:bottom-6 text-[10px] sm:text-[11px] font-medium tracking-wider text-purple-300/50 px-4 text-center">
        Fast • Secure • Real-Time Campus Platform
      </p>
    </div>
  );
};

export default Preloader;
