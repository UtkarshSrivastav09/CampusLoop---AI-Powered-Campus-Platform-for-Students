import React from "react"
import {
  BookOpen,
  Flame,
  GitBranch,
  BarChart3,
  HelpCircle,
  Zap,
  Layers,
  Compass,
} from "lucide-react"
import { useTheme } from "../context/ThemeContext"

const getQuestionText = (item) =>
  typeof item === "string" ? item : item?.question || ""

const Sidebar = ({ result, onNavigate }) => {
  const { isDark } = useTheme()

  if (!result) return null

  const shortQs = Array.isArray(result.questions?.short) ? result.questions.short : []
  const longQs = Array.isArray(result.questions?.long) ? result.questions.long : []
  const highPriority = Array.isArray(result.subTopics?.["⭐⭐⭐"])
    ? result.subTopics["⭐⭐⭐"]
    : []
  const hasDiagram = Boolean(result.diagram?.data)
  const chartCount = Array.isArray(result.charts) ? result.charts.length : 0

  const textMain = isDark ? "text-white" : "text-[#1E0B36]"
  const textHead = isDark ? "text-pink-200" : "text-[#6B21A8]"
  const textMuted = isDark ? "text-purple-200/70" : "text-purple-900/60"
  const card = isDark
    ? "bg-[#120424]/80 border-fuchsia-500/20"
    : "bg-[#FAF5FF] border-fuchsia-200"

  const jumpItems = [
    { id: "notes", section: "priority-section", label: "Priority Matrix", icon: Flame, show: true },
    { id: "notes", section: "notes-section", label: "Study Notes", icon: BookOpen, show: Boolean(result.notes) },
    { id: "notes", section: "visuals-section", label: "Diagram & Charts", icon: GitBranch, show: hasDiagram || chartCount > 0 },
    { id: "qa", section: null, label: `Important Q&A (${shortQs.length + longQs.length})`, icon: HelpCircle, show: shortQs.length + longQs.length > 0 },
    { id: "revision", section: null, label: "Quick Revision", icon: Zap, show: (result.revisionPoints?.length || 0) > 0 },
    { id: "flashcards", section: null, label: "Flashcards", icon: Layers, show: true },
  ].filter((item) => item.show)

  return (
    <div className={`space-y-4 text-sm ${textMain}`}>
      {/* HEADER */}
      <div className="flex items-center justify-between gap-2">
        <div className={`flex items-center gap-2 font-semibold ${textHead}`}>
          <Compass className="w-4 h-4 text-[#EC4899]" />
          Study Navigator
        </div>
        {result.importance && (
          <span
            className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
              isDark
                ? "bg-pink-500/15 text-pink-300 border-pink-500/30"
                : "bg-pink-50 text-[#BE185D] border-pink-200"
            }`}
          >
            {result.importance} Yield
          </span>
        )}
      </div>

      {/* SECTION JUMP LINKS */}
      <nav className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-1.5">
        {jumpItems.map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => onNavigate?.(item.id, item.section)}
              className={`flex items-center gap-2 px-2.5 py-2 rounded-xl border text-left text-xs font-medium transition cursor-pointer ${
                isDark
                  ? "bg-[#120424] border-fuchsia-500/20 text-purple-100 hover:border-pink-400/50 hover:text-white"
                  : "bg-white border-fuchsia-200 text-[#4C1D95] hover:border-pink-400 hover:text-[#1E0B36]"
              }`}
            >
              <Icon className="w-3.5 h-3.5 text-[#EC4899] shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          )
        })}
      </nav>

      {/* VISUALS STATUS */}
      {(hasDiagram || chartCount > 0) && (
        <div className="flex flex-wrap gap-1.5">
          {hasDiagram && (
            <span
              className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg border ${
                isDark
                  ? "bg-purple-500/15 border-purple-500/30 text-purple-200"
                  : "bg-purple-50 border-purple-200 text-[#7E22CE]"
              }`}
            >
              <GitBranch className="w-3 h-3" /> Flowchart
            </span>
          )}
          {chartCount > 0 && (
            <span
              className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg border ${
                isDark
                  ? "bg-pink-500/15 border-pink-500/30 text-pink-200"
                  : "bg-pink-50 border-pink-200 text-[#BE185D]"
              }`}
            >
              <BarChart3 className="w-3 h-3" /> {chartCount} Chart{chartCount > 1 ? "s" : ""}
            </span>
          )}
        </div>
      )}

      {/* HIGH-YIELD TOPICS */}
      {highPriority.length > 0 && (
        <div className={`rounded-xl border p-3.5 space-y-2 ${card}`}>
          <p className={`text-[11px] font-semibold uppercase tracking-wider ${textMuted}`}>
            ⭐⭐⭐ Must-Know Focus
          </p>
          <ul className="space-y-1.5">
            {highPriority.slice(0, 4).map((topic, idx) => (
              <li
                key={idx}
                className={`text-xs flex items-start gap-2 ${
                  isDark ? "text-purple-100/90" : "text-[#3B0764]"
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#EC4899] mt-1.5 shrink-0" />
                <span>{topic}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* TOP IMPORTANT QUESTIONS PREVIEW */}
      {(shortQs.length > 0 || longQs.length > 0) && (
        <div className={`rounded-xl border p-3.5 space-y-2 ${card}`}>
          <div className="flex items-center justify-between">
            <p className={`text-[11px] font-semibold uppercase tracking-wider ${textMuted}`}>
              Top Exam Questions
            </p>
            <button
              type="button"
              onClick={() => onNavigate?.("qa", null)}
              className="text-[11px] font-semibold text-[#EC4899] hover:underline cursor-pointer"
            >
              Answers →
            </button>
          </div>
          <ul className="space-y-1.5">
            {[...shortQs.slice(0, 2), ...longQs.slice(0, 1)].map((q, idx) => (
              <li
                key={idx}
                className={`text-xs leading-snug line-clamp-2 ${
                  isDark ? "text-purple-200/75" : "text-purple-900/70"
                }`}
              >
                <strong className={isDark ? "text-pink-300 mr-1" : "text-[#9333EA] mr-1"}>
                  Q{idx + 1}.
                </strong>
                {getQuestionText(q)}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export default Sidebar
