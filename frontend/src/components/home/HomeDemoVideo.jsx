import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Play, Pause, Volume2, VolumeX, Sparkles,
  MapPin, Building2, Brain, Briefcase, PlayCircle,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import demoVideo from "../../assets/aiVideo.mp4";
import posterImage from "../../assets/aiImage.jpg";

const FEATURES = [
  { icon: MapPin, tint: "bg-emerald-500/15 text-emerald-500", label: "Lost & Found", desc: "Report & recover lost items", link: "/lost-found" },
  { icon: Building2, tint: "bg-violet-500/15 text-violet-500", label: "Jobs & Internships", desc: "Live · 20+ LPA", link: "/jobs" },
  { icon: Brain, tint: "bg-[#EC4899]/15 text-[#EC4899]", label: "AI Notes", desc: "Free unlimited notes", link: "/note" },
  { icon: Briefcase, tint: "bg-amber-500/15 text-amber-500", label: "AI Interview", desc: "Free mock interviews", link: "/ai-interview/start" },
];

const HomeDemoVideo = () => {
  const { isDark } = useTheme();
  const wrapRef = useRef(null);
  const videoRef = useRef(null);
  const userPausedRef = useRef(false);
  const [started, setStarted] = useState(false); // user pressed play (sound on + native controls)
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  /* Autoplay muted while the player is on screen; pause when scrolled away.
     Muted autoplay is allowed by browsers and downloads nothing until seen. */
  useEffect(() => {
    const wrap = wrapRef.current;
    const video = videoRef.current;
    if (!wrap || !video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!userPausedRef.current) video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.35 }
    );
    io.observe(wrap);
    return () => io.disconnect();
  }, []);

  const playWithSound = () => {
    const video = videoRef.current;
    if (!video) return;
    userPausedRef.current = false;
    video.muted = false;
    setMuted(false);
    setStarted(true);
    video.play().catch(() => {});
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      userPausedRef.current = false;
      video.play().catch(() => {});
    } else {
      userPausedRef.current = true;
      video.pause();
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    if (!started) {
      playWithSound();
      return;
    }
    video.muted = !video.muted;
    setMuted(video.muted);
  };

  const glassBtn =
    "flex h-10 w-10 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur transition hover:scale-105 hover:bg-black/65";

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      {/* ── Heading ─────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6 }}
        className="mb-10 text-center"
      >
        <p className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-[#EC4899]/12 px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-[#9333EA] dark:bg-[#EC4899]/15 dark:text-pink-300">
          <PlayCircle size={16} /> Watch it work
        </p>
        <h2 className={`text-3xl font-bold sm:text-4xl ${isDark ? "text-white" : "text-[#190730]"}`}>
          See CampusLoop{" "}
          <span className="bg-linear-to-r from-[#9333EA] via-pink-400 to-[#EC4899] bg-clip-text text-transparent">
            in action
          </span>
        </h2>
        <p className={`mx-auto mt-3 max-w-xl text-sm sm:text-base ${isDark ? "text-purple-200/80" : "text-[#4C1D95]"}`}>
          Meet your AI interviewer, then jump straight into Lost &amp; Found, live
          jobs &amp; internships, AI notes and mock interviews — all completely free.
        </p>
      </motion.div>

      {/* ── Player ──────────────────────────────────────────────── */}
      <motion.div
        ref={wrapRef}
        initial={{ opacity: 0, y: 36, scale: 0.98 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.7 }}
        className="relative mx-auto"
      >
        {/* glow behind the player */}
        <div className="pointer-events-none absolute -inset-3 rounded-[2rem] bg-linear-to-r from-[#9333EA]/35 via-pink-400/25 to-violet-500/35 opacity-70 blur-2xl" aria-hidden="true" />

        <div className={`relative overflow-hidden rounded-3xl border-2 shadow-2xl shadow-[#190730]/30 ${isDark ? "border-pink-400/30" : "border-[#EC4899]/25"}`}>
          <video
            ref={videoRef}
            src={demoVideo}
            poster={posterImage}
            muted={muted}
            loop={!started}
            controls={started}
            playsInline
            preload="metadata"
            aria-label="CampusLoop demo video: your AI interviewer in action"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            className="aspect-video w-full bg-black object-cover"
          >
            Your browser does not support the video tag.
          </video>

          {/* top-left FREE badge (before start) */}
          {!started && (
            <span className="pointer-events-none absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-black/45 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur sm:left-5 sm:top-5">
              <Sparkles size={14} className="text-emerald-300" /> 100% Free · Unlimited AI
            </span>
          )}

          {/* centre play button (before start, or when paused) */}
          <button
            type="button"
            onClick={started ? togglePlay : playWithSound}
            aria-label={started ? (playing ? "Pause video" : "Resume video") : "Play demo video with sound"}
            className={`group absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${
              playing && started ? "opacity-0 hover:opacity-100" : "opacity-100"
            }`}
          >
            <span className="relative flex h-20 w-20 items-center justify-center sm:h-24 sm:w-24">
              <span className="absolute inset-0 animate-ping rounded-full bg-[#EC4899]/40" aria-hidden="true" />
              <span className="relative flex h-full w-full items-center justify-center rounded-full bg-linear-to-br from-[#9333EA] to-[#EC4899] text-white shadow-2xl shadow-[#240B47]/50 ring-4 ring-white/25 transition-transform group-hover:scale-110">
                {playing && started ? <Pause size={34} fill="currentColor" /> : <Play size={36} fill="currentColor" className="ml-1" />}
              </span>
            </span>
          </button>

          {/* bottom caption + controls */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black/75 via-black/35 to-transparent px-4 pb-4 pt-14 sm:px-6 sm:pb-5">
            <div className="flex items-end justify-between gap-3">
              <div className="min-w-0 text-left">
                {!started && (
                  <>
                    <p className="truncate text-sm font-semibold text-white sm:text-base">
                      Meet your AI interviewer 🎙️
                    </p>
                    <p className="text-xs text-white/75 sm:text-sm">
                      Tap play — with sound 🔊 · Practice voice interviews free
                    </p>
                  </>
                )}
              </div>
              <div className="pointer-events-auto flex shrink-0 items-center gap-2">
                <button type="button" onClick={togglePlay} aria-label={playing ? "Pause video" : "Play video"} className={glassBtn}>
                  {playing ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
                </button>
                <button type="button" onClick={toggleMute} aria-label={muted ? "Unmute video" : "Mute video"} className={glassBtn}>
                  {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── Feature shortcuts under the video ───────────────────── */}
      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {FEATURES.map((f, i) => {
          const Icon = f.icon;
          return (
            <motion.div
              key={f.label}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: i * 0.08, duration: 0.45 }}
            >
              <Link
                to={f.link}
                className={`group flex h-full items-center gap-3 rounded-2xl border p-4 shadow-sm transition hover:-translate-y-1 ${
                  isDark
                    ? "border-[#EC4899]/20 bg-white/5 hover:bg-white/10 hover:shadow-[#EC4899]/20"
                    : "border-fuchsia-200 bg-white hover:shadow-fuchsia-200/60"
                }`}
              >
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-110 ${f.tint}`}>
                  <Icon size={20} />
                </span>
                <span className="min-w-0">
                  <span className={`block truncate text-sm font-semibold ${isDark ? "text-white" : "text-[#190730]"}`}>{f.label}</span>
                  <span className={`block truncate text-xs ${isDark ? "text-purple-200/70" : "text-slate-500"}`}>{f.desc}</span>
                </span>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};

export default HomeDemoVideo;
