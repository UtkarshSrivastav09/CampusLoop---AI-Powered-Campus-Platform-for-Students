import React, { useState } from "react"
import { FileText, Sparkles, Plus, ChevronUp } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import TopicForm from "../components/TopicForm"
import FinalResult from "../components/FinalResult"
import { useTheme } from "../context/ThemeContext"
import { useNavigate } from "react-router-dom"

const Notes = () => {
  const navigate = useNavigate()
  const { isDark } = useTheme()

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [result, setResult] = useState(null)
  const [showForm, setShowForm] = useState(true)

  const handleSetResult = (notes) => {
    setResult(notes)
    if (notes) {
      setShowForm(false)
    }
  }

  return (
    <div
      className={`min-h-screen transition-colors ${
        isDark
          ? "bg-[radial-gradient(ellipse_at_top_left,_rgba(168,85,247,0.22),_transparent_45%),radial-gradient(ellipse_at_bottom_right,_rgba(236,72,153,0.18),_transparent_45%),linear-gradient(180deg,#0E021D_0%,#16062E_55%,#0E021D_100%)] text-white"
          : "bg-[radial-gradient(ellipse_at_top_left,_rgba(236,72,153,0.08),_transparent_45%),linear-gradient(180deg,#FDF7FF_0%,#FAF5FF_100%)] text-[#1E0B36]"
      }`}
    >
      {/* HEADER */}
      <header
        className={`sticky top-0 z-40 backdrop-blur-md border-b ${
          isDark
            ? "bg-[#120424]/85 border-fuchsia-500/20"
            : "bg-white/90 border-fuchsia-200/80"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#9333EA] via-[#EC4899] to-[#FF5A5F] text-white flex items-center justify-center text-xs font-bold shadow-lg shadow-pink-500/25 shrink-0">
              CL
            </span>
            <div>
              <h1 className={`font-semibold tracking-tight ${isDark ? "text-white" : "text-[#1E0B36]"}`}>
                Exam<span className="text-[#EC4899]">Notes</span>
              </h1>
              <p className={isDark ? "text-xs text-purple-200/70" : "text-xs text-purple-700/70"}>
                AI study studio
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {result && (
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                onClick={() => setShowForm((prev) => !prev)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#9333EA] via-[#EC4899] to-[#FF5A5F] text-white text-xs sm:text-sm font-medium shadow-md shadow-pink-500/25 cursor-pointer transition"
              >
                {showForm ? <ChevronUp className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {showForm ? "Hide Generator" : "New Topic"}
              </motion.button>
            )}

            <motion.button
              type="button"
              onClick={() => navigate("/notes/history")}
              whileHover={{ y: -1 }}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs sm:text-sm cursor-pointer transition ${
                isDark
                  ? "bg-[#1C0938] border-pink-500/35 text-pink-200 hover:bg-[#270D4A]"
                  : "bg-white border-fuchsia-200 text-[#4C1D95] hover:bg-fuchsia-50"
              }`}
            >
              <FileText className="w-4 h-4" />
              Saved Notes
            </motion.button>

            <span
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border ${
                isDark
                  ? "bg-pink-500/15 border-pink-500/30 text-pink-300"
                  : "bg-pink-50 border-pink-200 text-[#BE185D]"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Free · Unlimited
            </span>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <AnimatePresence initial={false}>
          {(showForm || !result) && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <TopicForm
                loading={loading}
                setLoading={setLoading}
                setResult={handleSetResult}
                setError={setError}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {error && (
          <div className="max-w-4xl mx-auto p-4 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-400 text-sm">
            {error}
          </div>
        )}

        {!result && !loading && (
          <div className="text-center py-8">
            <div className={isDark ? "text-purple-200/75" : "text-purple-900/65"}>
              <p className="text-base font-medium">
                Enter a topic above to generate your complete exam study kit
              </p>
              <p className="text-xs mt-1.5">
                Structured notes, important questions with model answers, compact flowcharts, charts & flashcards
              </p>
            </div>
          </div>
        )}

        {/* FULL-WIDTH ADAPTIVE WORKSPACE */}
        {result && (
          <FinalResult
            key={result._id || result.topic}
            result={result.content}
            topic={result.topic}
            createdAt={result.createdAt}
            showNavigator
          />
        )}
      </div>
    </div>
  )
}

export default Notes
