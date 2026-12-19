import React from "react"
import aivid from "../../assets/aiVideo.mp4"
import { motion } from "framer-motion"
import { useNavigate } from "react-router-dom"
import {
  Mic,
  FileText,
  BarChart3,
  ArrowRight,
  History,
  Sparkles,
} from "lucide-react"
import { useTheme } from "../../context/ThemeContext"

const AiInterviewHeroSection = () => {
  const navigate = useNavigate()
  const { isDark } = useTheme()

  const titleColor = isDark ? "text-white" : "text-[#1E0B36]"
  const textColor = isDark ? "text-purple-100/85" : "text-[#4C1D95]"
  const mutedColor = isDark ? "text-purple-200/70" : "text-purple-900/60"

  const secondaryBtn = isDark
    ? "bg-[#190730] border-fuchsia-500/30 text-purple-100 hover:bg-[#240B47] hover:border-pink-400/60"
    : "bg-white border-fuchsia-200 text-[#4C1D95] hover:bg-fuchsia-50 shadow-sm"

  const pillCls = isDark
    ? "bg-[#190730]/90 border-fuchsia-500/25 text-purple-100"
    : "bg-white border-fuchsia-200 text-[#3B0764] shadow-xs"

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-3 pb-10 sm:pt-4 sm:pb-12 transition-all duration-300">
      <div
        className={`relative overflow-hidden rounded-3xl border p-5 sm:p-7 lg:p-8 ${
          isDark
            ? "bg-[radial-gradient(ellipse_at_top_right,_rgba(236,72,153,0.16),_transparent_50%),linear-gradient(135deg,rgba(25,7,48,0.95)_0%,rgba(14,2,29,0.98)_100%)] border-fuchsia-500/25 shadow-2xl shadow-purple-950/40"
            : "bg-[radial-gradient(ellipse_at_top_right,_rgba(236,72,153,0.08),_transparent_50%),linear-gradient(135deg,#FFFFFF_0%,#FAF5FF_100%)] border-fuchsia-200 shadow-xl shadow-fuchsia-100/60"
        }`}
      >
        {/* Subtle decorative rings */}
        <div className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full border border-[#EC4899]/15" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full border border-[#9333EA]/15" />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* LEFT SIDE */}
          <div className="lg:col-span-6 space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold border ${
                isDark
                  ? "bg-pink-500/15 border-pink-500/30 text-pink-200"
                  : "bg-pink-50 border-pink-200 text-[#BE185D]"
              }`}
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              Voice AI Interviewer · Instant Evaluation
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-[1.15] tracking-tight ${titleColor}`}
            >
              Practice Interviews with{" "}
              <span className="bg-linear-to-r from-[#9333EA] via-[#EC4899] to-[#FF5A5F] bg-clip-text text-transparent">
                Smart AI
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12, duration: 0.55 }}
              className={`text-base sm:text-lg leading-relaxed max-w-xl ${textColor}`}
            >
              Rehearse real technical &amp; HR interviews tailored to your role or uploaded resume. Get instant scoring on{" "}
              <span className="font-semibold text-[#EC4899]">
                Confidence, Communication &amp; Correctness
              </span>{" "}
              after every answer.
            </motion.p>

            {/* FEATURE PILLS */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="flex flex-wrap gap-2 text-xs font-medium"
            >
              <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border ${pillCls}`}>
                <Mic className="w-3.5 h-3.5 text-[#EC4899]" /> Voice Q&amp;A
              </span>
              <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border ${pillCls}`}>
                <FileText className="w-3.5 h-3.5 text-[#9333EA]" /> Resume Parsing
              </span>
              <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border ${pillCls}`}>
                <BarChart3 className="w-3.5 h-3.5 text-[#FF5A5F]" /> Detailed Report
              </span>
            </motion.div>

            {/* BUTTONS */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.28, duration: 0.5 }}
              className="flex flex-wrap gap-3 pt-1"
            >
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate("/ai-interview/start")}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-linear-to-r from-[#9333EA] via-[#EC4899] to-[#FF5A5F] text-white font-semibold shadow-lg shadow-pink-500/25 cursor-pointer"
              >
                Start Interview
                <ArrowRight className="w-4 h-4" />
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate("/ai-interview/history")}
                className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border font-semibold transition cursor-pointer ${secondaryBtn}`}
              >
                <History className="w-4 h-4 text-[#EC4899]" />
                Interview History
              </motion.button>
            </motion.div>

            {/* MINI METRICS */}
            <div
              className={`pt-4 border-t grid grid-cols-3 gap-4 max-w-md ${
                isDark ? "border-fuchsia-500/20" : "border-fuchsia-200"
              }`}
            >
              <div>
                <p className={`text-lg font-bold ${titleColor}`}>5 Qs</p>
                <p className={`text-[11px] ${mutedColor}`}>Adaptive Session</p>
              </div>
              <div>
                <p className={`text-lg font-bold ${titleColor}`}>Instant</p>
                <p className={`text-[11px] ${mutedColor}`}>AI Feedback</p>
              </div>
              <div>
                <p className="text-lg font-bold text-[#EC4899]">100%</p>
                <p className={`text-[11px] ${mutedColor}`}>Free Practice</p>
              </div>
            </div>
          </div>

          {/* RIGHT VIDEO STUDIO CARD */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6"
          >
            <div
              className={`rounded-2xl overflow-hidden border shadow-2xl ${
                isDark
                  ? "bg-[#120424] border-fuchsia-500/30 shadow-pink-500/10"
                  : "bg-white border-fuchsia-200 shadow-fuchsia-200/40"
              }`}
            >
              <div
                className={`px-4 py-2.5 border-b flex items-center justify-between text-xs ${
                  isDark
                    ? "bg-[#190730] border-fuchsia-500/20 text-purple-200"
                    : "bg-[#FAF5FF] border-fuchsia-200 text-[#4C1D95]"
                }`}
              >
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Sparkles className="w-3.5 h-3.5 text-[#EC4899]" />
                  Live AI Interview Simulation
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] text-emerald-400 font-medium">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  Ready
                </span>
              </div>

              <div className="relative aspect-video w-full overflow-hidden">
                <video
                  src={aivid}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-cover"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0E021D]/60 to-transparent" />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default AiInterviewHeroSection
