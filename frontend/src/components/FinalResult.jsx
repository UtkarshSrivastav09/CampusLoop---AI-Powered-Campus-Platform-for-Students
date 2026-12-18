import React, { forwardRef, useImperativeHandle, useMemo, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Copy,
  Check,
  Download,
  Printer,
  Zap,
  BookOpen,
  Layers,
  HelpCircle,
  Sparkles,
  Flame,
  CheckCircle2,
  Circle,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Shuffle,
  RotateCw,
  Clock,
  Calendar,
  Eye,
  EyeOff,
  GitBranch,
  BarChart3,
  Lightbulb,
} from "lucide-react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import MermaidSetup from "./MermaidSetup"
import RechartSetUp from "./RechartSetUp"
import Sidebar from "./Sidebar"
import { useTheme } from "../context/ThemeContext"

const PRIORITY_META = {
  "⭐⭐⭐": {
    label: "Must-Know • High Frequency",
    badgeDark: "bg-pink-500/15 text-pink-300 border-pink-500/35",
    badgeLight: "bg-pink-50 text-[#BE185D] border-pink-200",
    dot: "bg-[#EC4899]",
    accentDark: "border-fuchsia-500/25 bg-[#120424]/85",
    accentLight: "border-fuchsia-200 bg-[#FAF5FF]",
  },
  "⭐⭐": {
    label: "Core Exam Concepts",
    badgeDark: "bg-purple-500/15 text-purple-300 border-purple-500/35",
    badgeLight: "bg-purple-50 text-[#7E22CE] border-purple-200",
    dot: "bg-[#A855F7]",
    accentDark: "border-fuchsia-500/25 bg-[#120424]/85",
    accentLight: "border-fuchsia-200 bg-[#FAF5FF]",
  },
  "⭐": {
    label: "Foundational Basics",
    badgeDark: "bg-rose-500/15 text-rose-300 border-rose-500/35",
    badgeLight: "bg-rose-50 text-rose-700 border-rose-200",
    dot: "bg-[#FF5A5F]",
    accentDark: "border-fuchsia-500/25 bg-[#120424]/85",
    accentLight: "border-fuchsia-200 bg-[#FAF5FF]",
  },
}

const normalizeMarkdownText = (text = "") => {
  if (!text || typeof text !== "string") return ""
  return text
    .replace(/\\r\\n/g, "\n")
    .replace(/\\n/g, "\n")
    .replace(/\\t/g, "  ")
    .replace(/\r\n/g, "\n")
    .replace(/([^\n])\n(#{1,4}\s)/g, "$1\n\n$2")
    .replace(/^(?![-*]\s|\d+\.\s|#)([^\n]+)\n([-*]\s|\d+\.\s)/gm, "$1\n\n$2")
    .replace(/^(?!\|)([^\n]+)\n(\|)/gm, "$1\n\n$2")
    .trim()
}

const normalizeQuestion = (item, defaultMarks) => {
  if (typeof item === "string") {
    return { question: item, answer: "", keyPoints: [], marks: defaultMarks }
  }
  return {
    question: item?.question || "",
    answer: item?.answer || "",
    keyPoints: Array.isArray(item?.keyPoints) ? item.keyPoints : [],
    marks: item?.marks || defaultMarks,
  }
}

const normalizeDiagramQuestion = (item) => {
  if (!item) return null
  if (typeof item === "string") {
    return item.trim() ? { question: item, answer: "" } : null
  }
  if (!item.question?.trim()) return null
  return { question: item.question, answer: item.answer || "" }
}

const formatMarkdownExport = (result, title, shortQs, longQs, diagramQ) => {
  const lines = [`# ${title || "AI Study Notes"}`, ""]

  if (result.summary) {
    lines.push(`> ${result.summary}`, "")
  }

  if (result.importance) {
    lines.push(`**Exam Importance:** ${result.importance}`, "")
  }

  if (result.subTopics && Object.keys(result.subTopics).length > 0) {
    lines.push("## Priority Topics")
    Object.entries(result.subTopics).forEach(([tier, topics]) => {
      const meta = PRIORITY_META[tier]?.label || `${tier} Priority`
      lines.push(`### ${tier} ${meta}`)
      ;(topics || []).forEach((t) => lines.push(`- ${t}`))
      lines.push("")
    })
  }

  if (result.notes) {
    lines.push("## Detailed Notes", normalizeMarkdownText(result.notes), "")
  }

  if (result.revisionPoints?.length) {
    lines.push("## Quick Revision Cheat Sheet")
    result.revisionPoints.forEach((p, idx) => lines.push(`${idx + 1}. ${p}`))
    lines.push("")
  }

  if (shortQs.length || longQs.length || diagramQ) {
    lines.push("## Important Exam Questions & Model Answers")
    if (shortQs.length) {
      lines.push("### Short Answer Questions")
      shortQs.forEach((q, i) => {
        lines.push(`${i + 1}. **${q.question}** (${q.marks})`)
        if (q.answer) lines.push(`   ${normalizeMarkdownText(q.answer)}`)
      })
      lines.push("")
    }
    if (longQs.length) {
      lines.push("### Long Answer Questions")
      longQs.forEach((q, i) => {
        lines.push(`${i + 1}. **${q.question}** (${q.marks})`)
        if (q.answer) lines.push(`   ${normalizeMarkdownText(q.answer)}`)
        if (q.keyPoints?.length) {
          lines.push(`   - **Key Points:** ${q.keyPoints.join(" | ")}`)
        }
      })
      lines.push("")
    }
    if (diagramQ) {
      lines.push("### Diagram Question", `- **${diagramQ.question}**`)
      if (diagramQ.answer) lines.push(`  - **Approach:** ${normalizeMarkdownText(diagramQ.answer)}`)
      lines.push("")
    }
  }

  return lines.join("\n")
}

const escapeHtml = (str = "") =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")

const FinalResult = forwardRef(({ result, topic, createdAt, showNavigator = false }, ref) => {
  const { isDark } = useTheme()

  const [activeTab, setActiveTab] = useState("notes") // 'notes' | 'qa' | 'revision' | 'flashcards'
  const [qaFilter, setQaFilter] = useState("all") // 'all' | 'short' | 'long' | 'diagram'
  const [selfTestMode, setSelfTestMode] = useState(false)
  const [revealedIds, setRevealedIds] = useState({})
  const [copied, setCopied] = useState(false)
  const [checkedItems, setCheckedItems] = useState({})
  const [cardIndex, setCardIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [shuffledOrder, setShuffledOrder] = useState(null)

  const navigateTo = (tabId, sectionId) => {
    if (tabId) setActiveTab(tabId)
    if (sectionId) {
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        })
      }, 120)
    }
  }

  useImperativeHandle(ref, () => ({ navigateTo }))

  const displayTitle = topic || result?.topic || "Generated Study Notes"

  const priorityEntries = useMemo(() => {
    const entries = Object.entries(result?.subTopics || {})
    return entries.sort(([a], [b]) => b.length - a.length)
  }, [result?.subTopics])

  const totalTopicsCount = useMemo(
    () =>
      priorityEntries.reduce(
        (acc, [, list]) => acc + (Array.isArray(list) ? list.length : 0),
        0
      ),
    [priorityEntries]
  )

  const shortQuestions = useMemo(
    () =>
      (Array.isArray(result?.questions?.short) ? result.questions.short : [])
        .map((q) => normalizeQuestion(q, "2–5 Marks"))
        .filter((q) => q.question),
    [result]
  )

  const longQuestions = useMemo(
    () =>
      (Array.isArray(result?.questions?.long) ? result.questions.long : [])
        .map((q) => normalizeQuestion(q, "8–10 Marks"))
        .filter((q) => q.question),
    [result]
  )

  const diagramQuestion = useMemo(
    () => normalizeDiagramQuestion(result?.questions?.diagram),
    [result?.questions?.diagram]
  )

  const revisionPoints = useMemo(
    () => (Array.isArray(result?.revisionPoints) ? result.revisionPoints : []),
    [result]
  )

  const totalQuestionsCount =
    shortQuestions.length + longQuestions.length + (diagramQuestion ? 1 : 0)

  const hasDiagram = Boolean(result?.diagram?.data)
  const hasCharts = Array.isArray(result?.charts) && result.charts.length > 0

  const estimatedMinutes = useMemo(() => {
    const qText = [...shortQuestions, ...longQuestions]
      .map((q) => `${q.question} ${q.answer}`)
      .join(" ")
    const words = `${result?.summary || ""} ${result?.notes || ""} ${revisionPoints.join(" ")} ${qText}`
      .trim()
      .split(/\s+/)
      .filter(Boolean).length
    return Math.max(2, Math.ceil(words / 160))
  }, [result?.summary, result?.notes, revisionPoints, shortQuestions, longQuestions])

  const flashcards = useMemo(() => {
    const cards = []
    shortQuestions.forEach((q, idx) => {
      cards.push({
        tag: `Important Q#${idx + 1} • ${q.marks}`,
        front: q.question,
        back:
          q.answer ||
          revisionPoints[idx % Math.max(1, revisionPoints.length)] ||
          "Review the Study Guide section to structure a concise exam answer.",
      })
    })
    revisionPoints.forEach((pt, idx) => {
      const splitIdx = pt.indexOf(":")
      if (splitIdx > 2 && splitIdx < 50) {
        cards.push({
          tag: "Key Concept",
          front: pt.slice(0, splitIdx).trim(),
          back: pt.slice(splitIdx + 1).trim(),
        })
      } else {
        cards.push({
          tag: `Revision Point #${idx + 1}`,
          front: `Recall Key Fact #${idx + 1} for ${displayTitle}`,
          back: pt,
        })
      }
    })
    return cards
  }, [revisionPoints, shortQuestions, displayTitle])

  const orderedCards = useMemo(() => {
    if (!shuffledOrder || shuffledOrder.length !== flashcards.length) {
      return flashcards
    }
    return shuffledOrder.map((i) => flashcards[i]).filter(Boolean)
  }, [flashcards, shuffledOrder])

  const totalCheckable = totalTopicsCount + revisionPoints.length
  const checkedCount = Object.values(checkedItems).filter(Boolean).length
  const masteryPct =
    totalCheckable > 0 ? Math.round((checkedCount / totalCheckable) * 100) : 0

  if (!result) return null

  const toggleChecked = (key) => {
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const toggleReveal = (key) => {
    setRevealedIds((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  /* ---------- THEMEHUNK PLUM / MAGENTA / CORAL TOKENS ---------- */
  const textMain = isDark ? "text-white" : "text-[#1E0B36]"
  const textSub = isDark ? "text-purple-100/90" : "text-[#3B0764]"
  const textMuted = isDark ? "text-purple-200/70" : "text-purple-900/60"
  const surfaceCard = isDark
    ? "bg-[#190730]/90 border-fuchsia-500/25"
    : "bg-white border-fuchsia-200 shadow-sm"
  const pillBarBg = isDark
    ? "bg-[#140529]/95 border-fuchsia-500/25"
    : "bg-white/95 border-fuchsia-200 shadow-sm"

  /* ---------- MARKDOWN RENDERER ---------- */
  const markdownComponents = {
    h1: ({ children }) => (
      <h1
        className={`text-2xl sm:text-3xl font-bold mt-6 mb-4 pb-3 border-b ${
          isDark
            ? "text-white border-fuchsia-500/25"
            : "text-[#1E0B36] border-fuchsia-200"
        }`}
      >
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2
        className={`text-lg sm:text-xl font-bold mt-7 mb-3 pl-3.5 border-l-4 border-[#EC4899] ${
          isDark ? "text-white" : "text-[#1E0B36]"
        }`}
      >
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3
        className={`text-base font-semibold mt-5 mb-2 ${
          isDark ? "text-pink-300" : "text-[#BE185D]"
        }`}
      >
        {children}
      </h3>
    ),
    p: ({ children }) => (
      <p className={`${textSub} leading-7 mb-3 text-[15px]`}>{children}</p>
    ),
    ul: ({ children }) => (
      <ul className={`list-disc pl-5 space-y-2 mb-4 marker:text-[#EC4899] ${textSub}`}>
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className={`list-decimal pl-6 space-y-2.5 mb-4 marker:text-[#EC4899] marker:font-semibold ${textSub}`}>
        {children}
      </ol>
    ),
    li: ({ children }) => (
      <li className="text-[15px] leading-relaxed pl-1">{children}</li>
    ),
    strong: ({ children }) => (
      <strong className={isDark ? "text-white font-semibold" : "text-[#1E0B36] font-semibold"}>
        {children}
      </strong>
    ),
    pre: ({ children }) => (
      <pre
        className={`my-4 p-4 rounded-xl overflow-x-auto text-xs sm:text-sm font-mono border ${
          isDark
            ? "bg-[#0E021D] border-fuchsia-500/25 text-pink-200"
            : "bg-[#1E0B36] border-purple-900 text-pink-100"
        }`}
      >
        {children}
      </pre>
    ),
    code: ({ className, children }) => {
      if (className) {
        return <code className={className}>{children}</code>
      }
      return (
        <code
          className={`px-1.5 py-0.5 rounded-md text-[13px] font-mono border ${
            isDark
              ? "bg-[#240B47] text-pink-300 border-fuchsia-500/30"
              : "bg-fuchsia-50 text-[#BE185D] border-fuchsia-200"
          }`}
        >
          {children}
        </code>
      )
    },
    table: ({ children }) => (
      <div
        className={`my-5 overflow-x-auto rounded-xl border ${
          isDark ? "border-fuchsia-500/25" : "border-fuchsia-200"
        }`}
      >
        <table className="w-full text-left border-collapse text-sm">{children}</table>
      </div>
    ),
    thead: ({ children }) => (
      <thead className={isDark ? "bg-[#240B47] text-pink-200" : "bg-fuchsia-50 text-[#4C1D95]"}>
        {children}
      </thead>
    ),
    th: ({ children }) => (
      <th
        className={`px-4 py-2.5 font-semibold border-b ${
          isDark ? "border-fuchsia-500/25" : "border-fuchsia-200"
        }`}
      >
        {children}
      </th>
    ),
    td: ({ children }) => (
      <td
        className={`px-4 py-2.5 border-b ${
          isDark ? "border-fuchsia-500/15" : "border-fuchsia-100"
        } ${textSub}`}
      >
        {children}
      </td>
    ),
    blockquote: ({ children }) => (
      <blockquote
        className={`my-4 rounded-xl border-l-4 border-[#EC4899] px-4 py-3 text-sm ${
          isDark
            ? "bg-pink-500/10 text-pink-100"
            : "bg-pink-50 text-[#4C1D95]"
        }`}
      >
        {children}
      </blockquote>
    ),
  }

  /* ---------- EXPORT ACTIONS ---------- */
  const handleCopy = async () => {
    const md =
      activeTab === "revision" && revisionPoints.length
        ? `# ${displayTitle} — Quick Revision\n\n${revisionPoints
            .map((p, i) => `${i + 1}. ${p}`)
            .join("\n")}`
        : formatMarkdownExport(result, displayTitle, shortQuestions, longQuestions, diagramQuestion)

    await navigator.clipboard.writeText(md)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    const md = formatMarkdownExport(result, displayTitle, shortQuestions, longQuestions, diagramQuestion)
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const safeName = displayTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
    const a = document.createElement("a")
    a.href = url
    a.download = `${safeName || "study-notes"}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handlePrintPdf = () => {
    const printWin = window.open("", "_blank", "width=900,height=700")
    if (!printWin) {
      window.print()
      return
    }
    const subHtml = priorityEntries
      .map(
        ([tier, list]) => `
        <div style="margin-bottom:12px;padding:12px;border:1px solid #e7e5e4;border-radius:8px;">
          <strong>${escapeHtml(tier)} ${escapeHtml(PRIORITY_META[tier]?.label || "Priority")}</strong>
          <ul>${(list || []).map((t) => `<li>${escapeHtml(t)}</li>`).join("")}</ul>
        </div>`
      )
      .join("")

    const revHtml = revisionPoints.length
      ? `<h2>Quick Revision Points</h2><ul>${revisionPoints
          .map((p) => `<li>${escapeHtml(p)}</li>`)
          .join("")}</ul>`
      : ""

    const formatQHtml = (list) =>
      `<ol>${list
        .map(
          (q) =>
            `<li style="margin-bottom:12px;"><strong>${escapeHtml(q.question)}</strong> <span style="color:#57534e;">(${escapeHtml(q.marks)})</span>${
              q.answer ? `<p style="margin:6px 0 0;color:#1c1917;"><strong>Answer:</strong> ${escapeHtml(normalizeMarkdownText(q.answer))}</p>` : ""
            }${
              q.keyPoints?.length
                ? `<ul>${q.keyPoints.map((kp) => `<li>${escapeHtml(kp)}</li>`).join("")}</ul>`
                : ""
            }</li>`
        )
        .join("")}</ol>`

    const qaHtml = `
      ${shortQuestions.length ? `<h2>Short Exam Questions & Answers</h2>${formatQHtml(shortQuestions)}` : ""}
      ${longQuestions.length ? `<h2>Long Exam Questions & Answers</h2>${formatQHtml(longQuestions)}` : ""}
      ${
        diagramQuestion
          ? `<h2>Diagram Challenge</h2><p><strong>${escapeHtml(diagramQuestion.question)}</strong></p>${
              diagramQuestion.answer ? `<p>${escapeHtml(normalizeMarkdownText(diagramQuestion.answer))}</p>` : ""
            }`
          : ""
      }
    `

    printWin.document.write(`<!doctype html><html><head><title>${escapeHtml(displayTitle)}</title>
      <style>
        body{font-family:system-ui,-apple-system,sans-serif;max-width:820px;margin:32px auto;padding:0 20px;color:#1c1917;line-height:1.6}
        h1{border-bottom:2px solid #10b981;padding-bottom:8px}
        h2{margin-top:24px;color:#047857}
        pre{white-space:pre-wrap;font-family:inherit;background:#fafaf9;padding:16px;border-radius:8px;border:1px solid #e7e5e4}
      </style></head><body>
      <h1>${escapeHtml(displayTitle)}</h1>
      ${result.summary ? `<p><em>${escapeHtml(result.summary)}</em></p>` : ""}
      <p><strong>Exam Importance:</strong> ${escapeHtml(result.importance || "High Yield")} &nbsp;|&nbsp; <strong>CampusLoop AI Notes</strong></p>
      ${subHtml ? `<h2>Priority Topics</h2>${subHtml}` : ""}
      ${result.notes ? `<h2>Detailed Study Notes</h2><pre>${escapeHtml(normalizeMarkdownText(result.notes))}</pre>` : ""}
      ${revHtml}
      ${qaHtml}
      </body></html>`)
    printWin.document.close()
    printWin.focus()
    printWin.print()
  }

  const handleShuffleCards = () => {
    if (flashcards.length <= 1) return
    const indices = flashcards.map((_, i) => i)
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[indices[i], indices[j]] = [indices[j], indices[i]]
    }
    setShuffledOrder(indices)
    setCardIndex(0)
    setFlipped(false)
  }

  const tabs = [
    { id: "notes", label: "Study Guide", icon: BookOpen },
    { id: "qa", label: `Important Q&A (${totalQuestionsCount})`, icon: HelpCircle },
    { id: "revision", label: `Quick Revision (${revisionPoints.length})`, icon: Zap },
    { id: "flashcards", label: `Flashcards (${orderedCards.length})`, icon: Layers },
  ]

  const currentCard = orderedCards[cardIndex] || orderedCards[0]

  const renderQaBlock = (prefix) => (
    <div id="qa-section" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className={`text-lg sm:text-xl font-bold flex items-center gap-2 ${textMain}`}>
            <HelpCircle className="w-5 h-5 text-[#EC4899]" />
            Important Questions & Model Answers
          </h3>
          <p className={`text-xs mt-0.5 ${textMuted}`}>
            Exam-ready answers structured with an intuitive overview followed by clear points
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSelfTestMode((prev) => !prev)
            setRevealedIds({})
          }}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer transition ${
            selfTestMode
              ? "bg-pink-500/15 border-pink-500/40 text-pink-300"
              : isDark
              ? "bg-[#120424] border-fuchsia-500/25 text-purple-200 hover:bg-[#240B47]"
              : "bg-white border-fuchsia-200 text-[#4C1D95] hover:bg-fuchsia-50"
          }`}
        >
          {selfTestMode ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          {selfTestMode ? "Show All Answers" : "Self-Test Mode (Hide Answers)"}
        </button>
      </div>

      {activeTab === "qa" && (
        <div className="flex flex-wrap gap-2">
          {[
            { id: "all", label: `All (${totalQuestionsCount})` },
            { id: "short", label: `Short 2–5M (${shortQuestions.length})`, show: shortQuestions.length > 0 },
            { id: "long", label: `Long 8–10M (${longQuestions.length})`, show: longQuestions.length > 0 },
            { id: "diagram", label: "Diagram Challenge", show: Boolean(diagramQuestion) },
          ]
            .filter((f) => f.show !== false)
            .map((filter) => (
              <button
                key={filter.id}
                type="button"
                onClick={() => setQaFilter(filter.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                  qaFilter === filter.id
                    ? "bg-gradient-to-r from-[#9333EA] to-[#EC4899] text-white border-transparent"
                    : isDark
                    ? "bg-[#120424] border-fuchsia-500/25 text-purple-200 hover:bg-[#240B47]"
                    : "bg-white border-fuchsia-200 text-[#4C1D95] hover:bg-fuchsia-50"
                }`}
              >
                {filter.label}
              </button>
            ))}
        </div>
      )}

      {(activeTab === "notes" || qaFilter === "all" || qaFilter === "short") &&
        shortQuestions.length > 0 && (
          <QuestionAnswerSection
            title="Short Exam Questions"
            badge="2–5 Marks"
            data={shortQuestions}
            isDark={isDark}
            checkedItems={checkedItems}
            onToggle={toggleChecked}
            selfTestMode={selfTestMode}
            revealedIds={revealedIds}
            onToggleReveal={toggleReveal}
            markdownComponents={markdownComponents}
            prefix={`${prefix}-short`}
          />
        )}

      {(activeTab === "notes" || qaFilter === "all" || qaFilter === "long") &&
        longQuestions.length > 0 && (
          <QuestionAnswerSection
            title="Long Exam Questions"
            badge="8–10 Marks"
            data={longQuestions}
            isDark={isDark}
            checkedItems={checkedItems}
            onToggle={toggleChecked}
            selfTestMode={selfTestMode}
            revealedIds={revealedIds}
            onToggleReveal={toggleReveal}
            markdownComponents={markdownComponents}
            prefix={`${prefix}-long`}
          />
        )}

      {(activeTab === "notes" || qaFilter === "all" || qaFilter === "diagram") &&
        diagramQuestion && (
          <div className={`rounded-2xl border p-5 space-y-3 ${surfaceCard}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                  isDark
                    ? "bg-pink-500/15 border-pink-500/30 text-pink-300"
                    : "bg-pink-50 border-pink-200 text-[#BE185D]"
                }`}
              >
                <GitBranch className="w-3.5 h-3.5" />
                Diagram Exam Challenge
              </span>
            </div>
            <p className={`text-sm sm:text-base font-semibold ${textMain}`}>
              {diagramQuestion.question}
            </p>
            {diagramQuestion.answer && (!selfTestMode || revealedIds[`${prefix}-diag`]) && (
              <div
                className={`rounded-xl p-4 border text-sm leading-relaxed ${
                  isDark
                    ? "bg-[#120424] border-fuchsia-500/20 text-purple-100"
                    : "bg-[#FAF5FF] border-fuchsia-200 text-[#3B0764]"
                }`}
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-[#EC4899] mb-1.5">
                  Model Diagram Explanation
                </p>
                <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                  {normalizeMarkdownText(diagramQuestion.answer)}
                </ReactMarkdown>
              </div>
            )}
            {diagramQuestion.answer && selfTestMode && (
              <button
                type="button"
                onClick={() => toggleReveal(`${prefix}-diag`)}
                className="text-xs font-semibold text-[#EC4899] hover:underline cursor-pointer"
              >
                {revealedIds[`${prefix}-diag`] ? "Hide Answer" : "Reveal Answer"}
              </button>
            )}
          </div>
        )}
    </div>
  )

  return (
    <div className="space-y-6">
      {/* TOP OVERVIEW BAND: SIDEBAR + EXECUTIVE BRIEF SIDE BY SIDE */}
      <div className={`grid grid-cols-1 ${showNavigator ? "lg:grid-cols-12" : ""} gap-5 items-stretch`}>
        {showNavigator && (
          <aside className={`lg:col-span-4 rounded-2xl border p-5 ${surfaceCard}`}>
            <Sidebar result={result} onNavigate={navigateTo} />
          </aside>
        )}

        {/* EXECUTIVE SUMMARY BANNER */}
        <div
          className={`${showNavigator ? "lg:col-span-8" : ""} rounded-2xl border p-5 sm:p-6 flex flex-col justify-between ${surfaceCard}`}
        >
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                    isDark
                      ? "bg-pink-500/15 text-pink-300 border-pink-500/30"
                      : "bg-pink-50 text-[#BE185D] border-pink-200"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Study Brief
                </span>

                {result.importance && (
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                      isDark
                        ? "bg-purple-500/15 text-purple-200 border-purple-500/30"
                        : "bg-purple-50 text-[#7E22CE] border-purple-200"
                    }`}
                  >
                    <Flame className="w-3.5 h-3.5" />
                    {result.importance} Yield
                  </span>
                )}

                <span className={`inline-flex items-center gap-1 text-xs ${textMuted}`}>
                  <Clock className="w-3.5 h-3.5" />~{estimatedMinutes} min read
                </span>

                {createdAt && (
                  <span className={`inline-flex items-center gap-1 text-xs ${textMuted}`}>
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(createdAt).toLocaleDateString()}
                  </span>
                )}
              </div>

              {/* EXPORT ACTION BUTTONS */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopy}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer transition ${
                    isDark
                      ? "bg-[#120424] border-fuchsia-500/25 text-purple-100 hover:bg-[#240B47]"
                      : "bg-[#FAF5FF] border-fuchsia-200 text-[#4C1D95] hover:bg-fuchsia-100"
                  }`}
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[#EC4899]" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? "Copied" : "Copy"}
                </button>

                <button
                  type="button"
                  onClick={handleDownload}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer transition ${
                    isDark
                      ? "bg-[#120424] border-fuchsia-500/25 text-purple-100 hover:bg-[#240B47]"
                      : "bg-[#FAF5FF] border-fuchsia-200 text-[#4C1D95] hover:bg-fuchsia-100"
                  }`}
                >
                  <Download className="w-3.5 h-3.5" />
                  .MD
                </button>

                <button
                  type="button"
                  onClick={handlePrintPdf}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#9333EA] via-[#EC4899] to-[#FF5A5F] hover:opacity-95 shadow-md shadow-pink-500/20 cursor-pointer transition"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Save PDF
                </button>
              </div>
            </div>

            <h2 className={`text-2xl sm:text-3xl font-bold tracking-tight ${textMain}`}>
              {displayTitle}
            </h2>

            {result.summary && (
              <p
                className={`text-sm leading-relaxed rounded-xl px-4 py-3 border ${
                  isDark
                    ? "bg-[#120424]/90 border-fuchsia-500/20 text-purple-100/90"
                    : "bg-[#FAF5FF] border-fuchsia-200 text-[#3B0764]"
                }`}
              >
                {result.summary}
              </p>
            )}

            {/* QUICK STATS PILLS */}
            <div className="flex flex-wrap gap-2 text-xs">
              <span className={`px-2.5 py-1 rounded-lg border ${surfaceCard} ${textSub}`}>
                <strong className={textMain}>{totalTopicsCount}</strong> Priority Topics
              </span>
              <span className={`px-2.5 py-1 rounded-lg border ${surfaceCard} ${textSub}`}>
                <strong className={textMain}>{totalQuestionsCount}</strong> Q&A with Answers
              </span>
              {hasDiagram && (
                <span className={`px-2.5 py-1 rounded-lg border inline-flex items-center gap-1 ${surfaceCard} ${textSub}`}>
                  <GitBranch className="w-3.5 h-3.5 text-[#EC4899]" /> Flowchart
                </span>
              )}
              {hasCharts && (
                <span className={`px-2.5 py-1 rounded-lg border inline-flex items-center gap-1 ${surfaceCard} ${textSub}`}>
                  <BarChart3 className="w-3.5 h-3.5 text-[#FF5A5F]" /> {result.charts.length} Chart{result.charts.length > 1 ? "s" : ""}
                </span>
              )}
            </div>
          </div>

          {/* STUDY MASTERY PROGRESS BAR */}
          {totalCheckable > 0 && (
            <div className={`mt-5 pt-4 border-t ${isDark ? "border-fuchsia-500/20" : "border-fuchsia-200"}`}>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className={textMuted}>
                  Study Checklist Progress ({checkedCount}/{totalCheckable} mastered)
                </span>
                <span className="font-semibold text-[#EC4899]">{masteryPct}%</span>
              </div>
              <div className={`w-full h-2 rounded-full overflow-hidden ${isDark ? "bg-[#2A114B]" : "bg-fuchsia-100"}`}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${masteryPct}%` }}
                  transition={{ duration: 0.35 }}
                  className="h-full rounded-full bg-gradient-to-r from-[#9333EA] via-[#EC4899] to-[#FF5A5F]"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* FULL-WIDTH STICKY MODE SWITCHER */}
      <div className={`sticky top-[68px] z-30 p-1.5 rounded-2xl border backdrop-blur-md flex flex-wrap gap-1.5 ${pillBarBg}`}>
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 min-w-[130px] flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition cursor-pointer ${
                isActive
                  ? "bg-gradient-to-r from-[#9333EA] via-[#EC4899] to-[#FF5A5F] text-white shadow-md shadow-pink-500/20"
                  : isDark
                  ? "text-purple-200/75 hover:bg-[#240B47] hover:text-white"
                  : "text-[#4C1D95] hover:bg-fuchsia-50 hover:text-[#1E0B36]"
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* FULL-WIDTH TAB CONTENT (NO LEFT BLANK SPACE ON SCROLL) */}
      <AnimatePresence mode="wait">
        {activeTab === "notes" && (
          <motion.div
            key="notes"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="space-y-8 w-full"
          >
            {/* PRIORITY MATRIX */}
            {priorityEntries.length > 0 && (
              <div id="priority-section" className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className={`text-lg font-semibold flex items-center gap-2 ${textMain}`}>
                    <Flame className="w-5 h-5 text-[#EC4899]" />
                    Exam Priority Matrix
                  </h3>
                  <span className={`text-xs ${textMuted}`}>
                    Click any topic to mark mastered
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {priorityEntries.map(([priority, topics]) => {
                    const meta = PRIORITY_META[priority] || PRIORITY_META["⭐⭐"]
                    return (
                      <div
                        key={priority}
                        className={`rounded-2xl p-4 border transition ${
                          isDark ? meta.accentDark : meta.accentLight
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                              isDark ? meta.badgeDark : meta.badgeLight
                            }`}
                          >
                            <span className={`w-2 h-2 rounded-full ${meta.dot}`} />
                            {priority}
                          </span>
                          <span className={`text-[11px] font-medium ${textMuted}`}>
                            {meta.label}
                          </span>
                        </div>

                        <ul className="space-y-2">
                          {(topics || []).map((t, i) => {
                            const key = `topic-${priority}-${i}`
                            const done = !!checkedItems[key]
                            return (
                              <li key={key}>
                                <button
                                  type="button"
                                  onClick={() => toggleChecked(key)}
                                  className={`w-full text-left flex items-start gap-2 text-sm rounded-lg px-2 py-1.5 transition cursor-pointer ${
                                    isDark ? "hover:bg-[#240B47]/70" : "hover:bg-white"
                                  }`}
                                >
                                  {done ? (
                                    <CheckCircle2 className="w-4 h-4 text-[#EC4899] mt-0.5 shrink-0" />
                                  ) : (
                                    <Circle className={`w-4 h-4 mt-0.5 shrink-0 ${textMuted}`} />
                                  )}
                                  <span className={done ? "line-through opacity-60" : textSub}>
                                    {t}
                                  </span>
                                </button>
                              </li>
                            )
                          })}
                        </ul>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* VISUAL LEARNING STUDIO (CHARTS & FLOWCHART) */}
            {(hasCharts || hasDiagram) && (
              <div id="visuals-section" className="space-y-5">
                <div>
                  <h3 className={`text-lg font-semibold flex items-center gap-2 ${textMain}`}>
                    <GitBranch className="w-5 h-5 text-[#EC4899]" />
                    Visual Diagrams & Exam Analytics
                  </h3>
                  <p className={`text-xs mt-0.5 ${textMuted}`}>
                    Interactive charts and compact concept flowchart generated for this topic
                  </p>
                </div>

                {hasDiagram && <MermaidSetup diagram={result.diagram.data} />}
                {hasCharts && <RechartSetUp charts={result.charts} />}
              </div>
            )}

            {/* STRUCTURED STUDY NOTES */}
            {result.notes && (
              <div id="notes-section" className={`rounded-2xl border p-6 sm:p-8 ${surfaceCard}`}>
                <div
                  className={`flex items-center gap-2 mb-5 pb-3 border-b ${
                    isDark ? "border-fuchsia-500/20" : "border-fuchsia-200"
                  }`}
                >
                  <BookOpen className="w-5 h-5 text-[#EC4899]" />
                  <h3 className={`text-lg font-bold ${textMain}`}>
                    Structured Study Notes
                  </h3>
                </div>
                <div className="max-w-none">
                  <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                    {normalizeMarkdownText(result.notes)}
                  </ReactMarkdown>
                </div>
              </div>
            )}

            {/* IMPORTANT QUESTIONS + ANSWERS */}
            {totalQuestionsCount > 0 && renderQaBlock("guide")}
          </motion.div>
        )}

        {activeTab === "qa" && (
          <motion.div
            key="qa"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="space-y-6 w-full"
          >
            {totalQuestionsCount === 0 ? (
              <div className={`rounded-2xl border p-8 text-center ${surfaceCard} ${textMuted}`}>
                No exam questions were generated for this note.
              </div>
            ) : (
              renderQaBlock("tab")
            )}

            {hasDiagram && <MermaidSetup diagram={result.diagram.data} />}
          </motion.div>
        )}

        {activeTab === "revision" && (
          <motion.div
            key="revision"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="space-y-4 w-full"
          >
            <div>
              <h3 className={`text-lg font-semibold ${textMain}`}>
                5-Minute Last-Day Cheat Sheet
              </h3>
              <p className={`text-xs ${textMuted}`}>
                Tap any takeaway card to check it off as mastered
              </p>
            </div>

            {revisionPoints.length === 0 ? (
              <div className={`rounded-2xl border p-8 text-center ${surfaceCard} ${textMuted}`}>
                No quick revision points generated for this note.
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {revisionPoints.map((point, idx) => {
                  const key = `rev-${idx}`
                  const done = !!checkedItems[key]
                  return (
                    <motion.button
                      key={key}
                      type="button"
                      whileHover={{ y: -2 }}
                      onClick={() => toggleChecked(key)}
                      className={`text-left rounded-2xl p-4 border transition flex items-start gap-3 cursor-pointer ${
                        done
                          ? isDark
                            ? "bg-pink-500/15 border-pink-500/40"
                            : "bg-pink-50 border-pink-300"
                          : surfaceCard
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                          done
                            ? "bg-[#EC4899] text-white"
                            : isDark
                            ? "bg-[#240B47] text-pink-200"
                            : "bg-fuchsia-100 text-[#6B21A8]"
                        }`}
                      >
                        {done ? <Check className="w-4 h-4" /> : idx + 1}
                      </span>
                      <span className={`text-sm leading-relaxed ${done ? "line-through opacity-75" : textSub}`}>
                        {point}
                      </span>
                    </motion.button>
                  )
                })}
              </div>
            )}
          </motion.div>
        )}

        {activeTab === "flashcards" && (
          <motion.div
            key="flashcards"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="space-y-5 w-full"
          >
            {orderedCards.length === 0 ? (
              <div className={`rounded-2xl border p-8 text-center ${surfaceCard} ${textMuted}`}>
                Not enough concepts to build flashcards for this note.
              </div>
            ) : (
              <div className="max-w-2xl mx-auto space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className={textMuted}>
                    Card {cardIndex + 1} of {orderedCards.length} • Click card to flip
                  </span>
                  <button
                    type="button"
                    onClick={handleShuffleCards}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border cursor-pointer transition ${
                      isDark
                        ? "bg-[#190730] border-fuchsia-500/25 text-purple-200 hover:bg-[#240B47]"
                        : "bg-white border-fuchsia-200 text-[#4C1D95] hover:bg-fuchsia-50"
                    }`}
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    Shuffle Deck
                  </button>
                </div>

                <motion.div
                  key={`${cardIndex}-${flipped}`}
                  initial={{ rotateX: 12, opacity: 0.7 }}
                  animate={{ rotateX: 0, opacity: 1 }}
                  transition={{ duration: 0.25 }}
                  onClick={() => setFlipped((f) => !f)}
                  className={`min-h-[250px] rounded-3xl border p-8 flex flex-col justify-between cursor-pointer select-none shadow-sm transition ${
                    flipped
                      ? isDark
                        ? "bg-[#220944] border-pink-500/50"
                        : "bg-pink-50/70 border-pink-300"
                      : isDark
                      ? "bg-[#190730] border-fuchsia-500/25"
                      : "bg-white border-fuchsia-200"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-semibold px-3 py-1 rounded-full ${
                        flipped
                          ? "bg-pink-500/20 text-[#EC4899]"
                          : isDark
                          ? "bg-[#240B47] text-purple-200"
                          : "bg-fuchsia-100 text-[#6B21A8]"
                      }`}
                    >
                      {flipped ? "Model Answer" : currentCard?.tag}
                    </span>
                    <span className={`inline-flex items-center gap-1 text-xs ${textMuted}`}>
                      <RotateCw className="w-3.5 h-3.5" /> Flip
                    </span>
                  </div>

                  <p className={`text-base sm:text-lg font-semibold text-center my-6 leading-relaxed ${textMain}`}>
                    {flipped ? currentCard?.back : currentCard?.front}
                  </p>

                  <div className={`text-center text-xs ${textMuted}`}>
                    {flipped ? "Tap to see question" : "Tap to reveal answer"}
                  </div>
                </motion.div>

                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setFlipped(false)
                      setCardIndex((i) => (i - 1 + orderedCards.length) % orderedCards.length)
                    }}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl border text-sm font-medium cursor-pointer transition ${
                      isDark
                        ? "bg-[#190730] border-fuchsia-500/25 text-purple-200 hover:bg-[#240B47]"
                        : "bg-white border-fuchsia-200 text-[#4C1D95] hover:bg-fuchsia-50"
                    }`}
                  >
                    <ChevronLeft className="w-4 h-4" /> Previous
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setFlipped(false)
                      setCardIndex((i) => (i + 1) % orderedCards.length)
                    }}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#9333EA] via-[#EC4899] to-[#FF5A5F] hover:opacity-95 cursor-pointer transition"
                  >
                    Next <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
})

FinalResult.displayName = "FinalResult"

/* ---------- QUESTION + MODEL ANSWER CARDS ---------- */
const QuestionAnswerSection = ({
  title,
  badge,
  data,
  isDark,
  checkedItems,
  onToggle,
  selfTestMode,
  revealedIds,
  onToggleReveal,
  markdownComponents,
  prefix,
}) => {
  const [copiedKey, setCopiedKey] = useState(null)

  const card = isDark
    ? "bg-[#190730]/90 border-fuchsia-500/25 text-white"
    : "bg-white border-fuchsia-200 text-[#1E0B36] shadow-sm"

  const answerBox = isDark
    ? "bg-[#120424] border-fuchsia-500/20 text-purple-100"
    : "bg-[#FAF5FF] border-fuchsia-200 text-[#3B0764]"

  const handleCopyAnswer = async (key, item) => {
    const text = `Q: ${item.question}\n\nAnswer:\n${normalizeMarkdownText(item.answer)}${
      item.keyPoints?.length ? `\n\nKey Points:\n- ${item.keyPoints.join("\n- ")}` : ""
    }`
    await navigator.clipboard.writeText(text)
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(null), 1500)
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h4 className={`text-base font-bold ${isDark ? "text-pink-200" : "text-[#4C1D95]"}`}>
          {title}
        </h4>
        {badge && (
          <span
            className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
              isDark
                ? "bg-[#190730] text-pink-300 border-fuchsia-500/25"
                : "bg-fuchsia-50 text-[#6B21A8] border-fuchsia-200"
            }`}
          >
            {badge}
          </span>
        )}
      </div>

      <div className="space-y-3.5">
        {data.map((item, i) => {
          const key = `${prefix}-${i}`
          const practiced = !!checkedItems[key]
          const hasAnswer = Boolean(item.answer?.trim())
          const showAnswer = hasAnswer && (!selfTestMode || !!revealedIds[key])

          return (
            <div key={key} className={`rounded-2xl border p-4 sm:p-5 space-y-3 ${card}`}>
              {/* QUESTION HEADER */}
              <div className="flex items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onToggle(key)}
                  className="text-left flex items-start gap-3 flex-1 cursor-pointer"
                >
                  <span className="mt-1 shrink-0">
                    {practiced ? (
                      <CheckCircle2 className="w-4 h-4 text-[#EC4899]" />
                    ) : (
                      <Circle className={`w-4 h-4 ${isDark ? "text-purple-400" : "text-purple-300"}`} />
                    )}
                  </span>
                  <div className={`text-sm sm:text-base font-semibold leading-snug ${practiced ? "line-through opacity-70" : ""}`}>
                    <span
                      className={`inline-block text-xs font-bold px-2 py-0.5 rounded-md mr-2 ${
                        isDark
                          ? "bg-pink-500/20 text-pink-300"
                          : "bg-pink-50 text-[#BE185D]"
                      }`}
                    >
                      Q{i + 1}
                    </span>
                    {item.question}
                  </div>
                </button>

                <div className="flex items-center gap-2 shrink-0">
                  {hasAnswer && (
                    <button
                      type="button"
                      onClick={() => handleCopyAnswer(key, item)}
                      title="Copy question & answer"
                      className={`p-1.5 rounded-lg border text-xs cursor-pointer transition ${
                        isDark
                          ? "bg-[#120424] border-fuchsia-500/25 text-purple-200 hover:text-white"
                          : "bg-[#FAF5FF] border-fuchsia-200 text-[#4C1D95] hover:text-[#1E0B36]"
                      }`}
                    >
                      {copiedKey === key ? (
                        <Check className="w-3.5 h-3.5 text-[#EC4899]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* SELF-TEST REVEAL BUTTON */}
              {hasAnswer && selfTestMode && (
                <div>
                  <button
                    type="button"
                    onClick={() => onToggleReveal(key)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#EC4899] hover:underline cursor-pointer"
                  >
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform ${
                        revealedIds[key] ? "rotate-180" : ""
                      }`}
                    />
                    {revealedIds[key] ? "Hide Model Answer" : "Reveal Model Answer"}
                  </button>
                </div>
              )}

              {/* MODEL ANSWER PANEL */}
              {showAnswer && (
                <div className={`rounded-xl border p-4 sm:p-5 space-y-3 ${answerBox}`}>
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#EC4899]">
                    <Lightbulb className="w-3.5 h-3.5" />
                    Model Answer
                  </div>

                  <div className="text-sm leading-relaxed">
                    <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                      {normalizeMarkdownText(item.answer)}
                    </ReactMarkdown>
                  </div>

                  {item.keyPoints?.length > 0 && (
                    <div className={`pt-3 border-t ${isDark ? "border-fuchsia-500/20" : "border-fuchsia-200"}`}>
                      <p
                        className={`text-[11px] font-semibold uppercase tracking-wider mb-2 ${
                          isDark ? "text-pink-300" : "text-[#6B21A8]"
                        }`}
                      >
                        Key Scoring Points
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {item.keyPoints.map((kp, kIdx) => (
                          <span
                            key={kIdx}
                            className={`text-xs px-2.5 py-1 rounded-lg border ${
                              isDark
                                ? "bg-[#190730] border-fuchsia-500/25 text-purple-100"
                                : "bg-white border-fuchsia-200 text-[#4C1D95]"
                            }`}
                          >
                            {kp}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default FinalResult
