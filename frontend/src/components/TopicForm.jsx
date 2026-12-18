import React, { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Sparkles, Zap, GitBranch, BarChart3, Search } from "lucide-react"
import { generateNotes } from "../servers/api"
import { useTheme } from "../context/ThemeContext"

const QUICK_TOPICS = [
  "Operating Systems: Deadlocks",
  "DBMS Normalization (1NF to BCNF)",
  "OSI vs TCP/IP Model",
  "Binary Search & Time Complexity",
]

const TopicForm = ({ loading, setLoading, setResult, setError }) => {
  const { isDark } = useTheme()

  const [topic, setTopic] = useState("")
  const [classLevel, setClassLevel] = useState("")
  const [examType, setExamType] = useState("")
  const [revisionMode, setRevisionMode] = useState(false)
  const [includeDiagram, setIncludeDiagram] = useState(false)
  const [includeChart, setIncludeChart] = useState(false)

  const [progress, setProgress] = useState(0)
  const [progressText, setProgressText] = useState("")

  /* ---------- THEME ---------- */
  const formBg = isDark
    ? "bg-[#190730]/90 border-fuchsia-500/25 text-white shadow-xl shadow-purple-950/50"
    : "bg-white border-fuchsia-200 text-[#1E0B36] shadow-sm"

  const labelText = isDark ? "text-pink-200" : "text-[#4C1D95]"
  const mutedText = isDark ? "text-purple-200/70" : "text-purple-900/60"
  const inputBg = isDark
    ? "bg-[#110423] border-fuchsia-500/25 text-white placeholder:text-purple-300/40 focus:border-[#EC4899]"
    : "bg-[#FAF5FF] border-fuchsia-200 text-[#1E0B36] placeholder:text-purple-400 focus:border-[#EC4899]"

  const progressBg = isDark ? "bg-[#2A114B]" : "bg-fuchsia-100"
  const progressTextColor = isDark ? "text-pink-300" : "text-[#BE185D]"

  /* ---------- AI PROGRESS ---------- */
  useEffect(() => {
    if (!loading) {
      setProgress(0)
      return
    }

    const steps = [
      { p: 18, t: "Analyzing topic & exam weightage..." },
      { p: 40, t: "Structuring clean study notes..." },
      { p: 62, t: "Writing important questions & model answers..." },
      { p: 82, t: "Generating diagrams & visual charts..." },
      { p: 94, t: "Polishing final study workspace..." },
    ]

    let i = 0
    const interval = setInterval(() => {
      if (i < steps.length) {
        setProgress(steps[i].p)
        setProgressText(steps[i].t)
        i++
      }
    }, 650)

    return () => clearInterval(interval)
  }, [loading])

  /* ---------- SUBMIT ---------- */
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!topic.trim()) {
      setError("Please enter a topic")
      return
    }

    try {
      setError("")
      setResult(null)
      setLoading(true)

      const data = await generateNotes({
        topic,
        classLevel,
        examType,
        revisionMode,
        includeDiagram,
        includeChart,
      })

      setProgress(100)
      setProgressText("Notes ready!")

      setTimeout(() => {
        if (data?.error) {
          setError(data.message)
        } else {
          setResult(data.notes)
          setTopic("")
          setClassLevel("")
          setExamType("")
        }
        setLoading(false)
      }, 300)
    } catch {
      setError("Failed to generate notes")
      setLoading(false)
    }
  }

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className={`max-w-4xl mx-auto p-6 sm:p-8 rounded-2xl border ${formBg}`}
    >
      {/* TITLE */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-[#9333EA] via-[#EC4899] to-[#FF5A5F] text-white shadow-md shadow-pink-500/25">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight">
              AI Study Notes Studio
            </h2>
            <p className={`text-xs sm:text-sm ${mutedText}`}>
              Structured explanations, model exam answers, compact flowcharts, and charts
            </p>
          </div>
        </div>
      </div>

      {/* TOPIC INPUT */}
      <div className="mb-4">
        <label className={`text-xs font-semibold uppercase tracking-wider ${labelText}`}>
          Topic or Chapter
        </label>
        <div className="relative mt-1.5">
          <Search className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${mutedText}`} />
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g., Operating Systems Deadlocks, DBMS Normalization, React Fiber..."
            className={`w-full pl-10 pr-4 py-3 rounded-xl border outline-none transition ${inputBg}`}
          />
        </div>

        {/* QUICK SAMPLE CHIPS */}
        <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
          <span className={`text-[11px] mr-1 ${mutedText}`}>Try:</span>
          {QUICK_TOPICS.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => setTopic(sample)}
              className={`text-[11px] px-2.5 py-1 rounded-full border transition cursor-pointer ${
                isDark
                  ? "bg-[#120424] border-fuchsia-500/25 text-purple-200 hover:border-pink-400 hover:text-white"
                  : "bg-fuchsia-50 border-fuchsia-200 text-[#6B21A8] hover:bg-pink-50 hover:text-[#BE185D]"
              }`}
            >
              {sample}
            </button>
          ))}
        </div>
      </div>

      {/* LEVEL & EXAM TYPE */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
        <div>
          <label className={`text-xs font-semibold uppercase tracking-wider ${labelText}`}>
            Class / Level
          </label>
          <select
            value={classLevel}
            onChange={(e) => setClassLevel(e.target.value)}
            className={`w-full mt-1.5 px-3.5 py-2.5 rounded-xl border outline-none transition ${inputBg}`}
          >
            <option value="">Select level (optional)</option>
            <option>School</option>
            <option>Diploma</option>
            <option>Undergraduate</option>
            <option>Postgraduate</option>
            <option>Competitive Exam</option>
          </select>
        </div>

        <div>
          <label className={`text-xs font-semibold uppercase tracking-wider ${labelText}`}>
            Exam Type
          </label>
          <select
            value={examType}
            onChange={(e) => setExamType(e.target.value)}
            className={`w-full mt-1.5 px-3.5 py-2.5 rounded-xl border outline-none transition ${inputBg}`}
          >
            <option value="">Select exam (optional)</option>
            <option>Semester</option>
            <option>Midterm</option>
            <option>Final</option>
            <option>Competitive</option>
            <option>Revision Only</option>
          </select>
        </div>
      </div>

      {/* MODE & VISUAL TOGGLE CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        <ToggleCard
          icon={<Zap className="w-4 h-4" />}
          label="Revision Mode"
          description="Crisp cheat-sheet & 1-line facts"
          value={revisionMode}
          onChange={setRevisionMode}
          isDark={isDark}
        />
        <ToggleCard
          icon={<GitBranch className="w-4 h-4" />}
          label="Include Diagram"
          description="Compact architecture flowchart"
          value={includeDiagram}
          onChange={setIncludeDiagram}
          isDark={isDark}
        />
        <ToggleCard
          icon={<BarChart3 className="w-4 h-4" />}
          label="Include Charts"
          description="Weightage & comparison graphs"
          value={includeChart}
          onChange={setIncludeChart}
          isDark={isDark}
        />
      </div>

      {/* SUBMIT */}
      <motion.button
        type="submit"
        whileHover={{ scale: 1.005 }}
        whileTap={{ scale: 0.995 }}
        disabled={loading}
        className="w-full py-3.5 rounded-xl font-semibold text-white bg-gradient-to-r from-[#9333EA] via-[#EC4899] to-[#FF5A5F] hover:opacity-95 shadow-lg shadow-pink-500/25 disabled:opacity-50 cursor-pointer transition"
      >
        {loading ? "Generating Study Studio..." : "Generate Notes, Answers & Visuals"}
      </motion.button>

      {/* PROGRESS */}
      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="w-full flex flex-col items-center mt-4"
          >
            <div className={`w-full rounded-full h-2 overflow-hidden ${progressBg}`}>
              <motion.div
                className="h-full bg-gradient-to-r from-[#9333EA] via-[#EC4899] to-[#FF5A5F]"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
              />
            </div>
            <p className={`text-xs mt-2 font-medium ${progressTextColor}`}>
              {progressText}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.form>
  )
}

/* ---------- TOGGLE CARD ---------- */
const ToggleCard = ({ icon, label, description, value, onChange, isDark }) => {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      aria-pressed={value}
      className={`text-left p-3.5 rounded-xl border transition cursor-pointer flex items-start justify-between gap-2 ${
        value
          ? isDark
            ? "bg-pink-500/15 border-pink-500/60 text-white"
            : "bg-pink-50 border-pink-400 text-[#1E0B36] shadow-sm"
          : isDark
          ? "bg-[#110423] border-fuchsia-500/20 text-purple-200 hover:border-pink-500/40"
          : "bg-[#FAF5FF] border-fuchsia-200 text-[#4C1D95] hover:border-pink-300"
      }`}
    >
      <div className="flex items-start gap-2.5">
        <div
          className={`p-1.5 rounded-lg mt-0.5 ${
            value
              ? "bg-gradient-to-br from-[#9333EA] to-[#EC4899] text-white"
              : isDark
              ? "bg-[#230B42] text-pink-300"
              : "bg-fuchsia-100 text-[#9333EA]"
          }`}
        >
          {icon}
        </div>
        <div>
          <p className="text-sm font-semibold leading-tight">{label}</p>
          <p className={`text-[11px] mt-1 leading-snug ${isDark ? "text-purple-200/70" : "text-purple-900/60"}`}>
            {description}
          </p>
        </div>
      </div>

      <div
        className={`w-9 h-5 rounded-full p-0.5 shrink-0 transition mt-0.5 ${
          value ? "bg-[#EC4899]" : isDark ? "bg-[#2D124F]" : "bg-fuchsia-200"
        }`}
      >
        <div
          className={`w-4 h-4 bg-white rounded-full transition transform ${
            value ? "translate-x-4" : ""
          }`}
        />
      </div>
    </button>
  )
}

export default TopicForm
