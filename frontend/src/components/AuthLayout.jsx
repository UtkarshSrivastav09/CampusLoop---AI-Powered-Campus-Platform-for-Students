import React from "react"
import { motion } from "framer-motion"
import { Link } from "react-router-dom"
import { Search, Sparkles, Briefcase } from "lucide-react"
import { useTheme } from "../context/ThemeContext"
import authBg from "../assets/auth-bg.jpg"
import Logo from "./Logo"

const FEATURES = [
  {
    icon: Search,
    title: "Lost & Found",
    text: "Report, search, and recover lost items across campus.",
  },
  {
    icon: Briefcase,
    title: "Jobs & Internships",
    text: "Live openings with 20+ LPA packages, refreshed automatically.",
  },
  {
    icon: Sparkles,
    title: "AI Smart Notes",
    text: "Create structured notes with diagrams and export them as PDFs.",
  },
  {
    icon: Briefcase,
    title: "AI Mock Interviews",
    text: "Practice voice-based interviews and get instant, detailed feedback.",
  },
]

export const GoogleIcon = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    <path
      fill="#FFC107"
      d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"
    />
    <path
      fill="#FF3D00"
      d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
    />
    <path
      fill="#4CAF50"
      d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
    />
    <path
      fill="#1976D2"
      d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"
    />
  </svg>
)

const container = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.09 } },
}
const item = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45 } },
}

const AuthLayout = ({
  title,
  subtitle,
  panelTitle,
  panelText,
  switchText,
  switchLabel,
  switchTo,
  children,
}) => {
  const { isDark } = useTheme()

  return (
    <div
      className={`min-h-[calc(100svh-4rem)] flex items-center justify-center px-4 py-8 sm:py-12 ${
        isDark
          ? "bg-[radial-gradient(ellipse_at_top_left,_rgba(168,85,247,0.22),_transparent_45%),linear-gradient(180deg,#0E021D_0%,#16062E_100%)]"
          : "bg-linear-to-br from-[#FDF7FF] via-fuchsia-50 to-pink-50"
      }`}
    >
      <motion.div
        variants={container}
        initial="hidden"
        animate="visible"
        className="w-full max-w-5xl grid lg:grid-cols-2 rounded-[1.75rem] overflow-hidden shadow-2xl shadow-purple-950/30 ring-1 ring-fuchsia-500/20"
      >
        {/* ── LEFT: BRAND PANEL (desktop) ─────────────────────────────── */}
        <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-linear-to-br from-[#0E021D] via-[#240B47] to-[#4A0E4E] p-10 text-white">
          {/* decorative glows / rings */}
          <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-purple-600/35 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 -right-16 w-80 h-80 rounded-full bg-pink-500/30 blur-3xl" />
          <div className="pointer-events-none absolute top-1/3 right-10 w-40 h-40 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -top-10 right-24 w-56 h-56 rounded-full border border-white/5" />

          <div className="relative">
            <motion.div variants={item}>
              <Logo markSize={44} textClassName="text-xl" tone="light" showTagline />
            </motion.div>
          </div>

          <div className="relative py-10">
            <motion.h2 variants={item} className="text-3xl xl:text-4xl font-bold leading-tight">
              {panelTitle}
            </motion.h2>
            <motion.p variants={item} className="mt-3 text-purple-200/80 leading-relaxed">
              {panelText}
            </motion.p>

            <div className="mt-8 space-y-4">
              {FEATURES.map((f) => (
                <motion.div key={f.title} variants={item} className="flex items-start gap-3.5">
                  <span className="w-9 h-9 shrink-0 rounded-lg bg-white/10 border border-pink-400/20 flex items-center justify-center">
                    <f.icon className="w-4.5 h-4.5 text-pink-300" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold">{f.title}</span>
                    <span className="block text-sm text-purple-200/75">{f.text}</span>
                  </span>
                </motion.div>
              ))}
            </div>
          </div>

          <motion.p variants={item} className="relative text-xs text-purple-200/55">
            Lost & Found · Jobs · AI Notes · AI Interviews
          </motion.p>
        </div>

        {/* ── RIGHT: FORM PANEL ────────────────────────────────────────── */}
        <div
          className={`relative overflow-hidden p-6 sm:p-10 ${
            isDark ? "bg-[#120424] text-white" : "bg-white text-[#1E0B36]"
          }`}
        >
          {/* beautiful background photo (study image) + readability tint */}
          <img
            src={authBg}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            className={`absolute inset-0 ${
              isDark
                ? "bg-linear-to-br from-[#0E021D]/94 via-[#190730]/88 to-[#0E021D]/94"
                : "bg-linear-to-br from-white/94 via-[#FAF5FF]/88 to-white/94"
            }`}
          />
          {/* mobile brand */}
          <motion.div variants={item} className="relative flex items-center justify-center mb-8 lg:hidden">
            <Logo markSize={40} textClassName="text-lg" />
          </motion.div>

          <motion.div variants={item} className="relative mb-7">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{title}</h1>
            <p className={`mt-1.5 text-sm ${isDark ? "text-slate-400" : "text-slate-500"}`}>
              {subtitle}
            </p>
          </motion.div>

          <motion.div variants={item} className="relative">{children}</motion.div>

          <motion.p
            variants={item}
            className={`relative text-center text-sm mt-7 ${isDark ? "text-slate-400" : "text-slate-500"}`}
          >
            {switchText}{" "}
            <Link to={switchTo} className="text-[#EC4899] font-semibold cursor-pointer hover:text-[#FF5A5F] hover:underline underline-offset-4 transition-colors">
              {switchLabel}
            </Link>
          </motion.p>

          <p className={`relative text-center text-[11px] mt-4 lg:hidden ${isDark ? "text-slate-500" : "text-slate-400"}`}>
            Lost & Found · Jobs · AI Notes · AI Interviews
          </p>
        </div>
      </motion.div>
    </div>
  )
}

export default AuthLayout
