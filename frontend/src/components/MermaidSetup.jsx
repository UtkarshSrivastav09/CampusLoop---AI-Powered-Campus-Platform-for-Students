import React, { useEffect, useRef, useState } from "react"
import mermaid from "mermaid"
import {
  GitBranch,
  Copy,
  Check,
  Download,
  Code2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  X,
} from "lucide-react"
import { useTheme } from "../context/ThemeContext"

const sanitizeLabel = (label) =>
  String(label)
    .replace(/["`]/g, "")
    .replace(/[()[\]{}]/g, " ")
    .replace(/[;:<>]/g, " ")
    .replace(/\s+/g, " ")
    .trim() || "Step"

/* ---------- CLEAN & SANITIZE MERMAID SYNTAX ---------- */
const cleanMermaidChart = (diagram) => {
  if (!diagram) return ""

  let clean =
    typeof diagram === "string"
      ? diagram
      : diagram?.data || ""

  clean = clean
    .replace(/\\r\\n/g, "\n")
    .replace(/\\n/g, "\n")
    .replace(/\\t/g, "  ")
    .replace(/\r\n/g, "\n")
    .replace(/```mermaid/gi, "")
    .replace(/```/g, "")
    .trim()

  if (!clean) return ""

  clean = clean.replace(/^(graph|flowchart)\s+(TD|TB|LR|RL|BT)\s+(?=[A-Za-z0-9_])/i, "$1 $2\n")

  if (!/^(graph|flowchart)\s+/i.test(clean)) {
    clean = `flowchart LR\n${clean}`
  }

  clean = clean.replace(/;\s*/g, "\n")

  let autoIdx = 0
  clean = clean.replace(/(^|[\s>|])([A-Za-z0-9_-]*)\[(.*?)\]/gm, (match, prefix, nodeId, label) => {
    const id = nodeId || `N${++autoIdx}`
    return `${prefix}${id}["${sanitizeLabel(label)}"]`
  })
  clean = clean.replace(/(^|[\s>|])([A-Za-z0-9_-]*)\{(.*?)\}/gm, (match, prefix, nodeId, label) => {
    const id = nodeId || `D${++autoIdx}`
    return `${prefix}${id}{"${sanitizeLabel(label)}"}`
  })

  clean = clean.replace(/\|([^|]+)\|/g, (_, edgeLabel) => `|${sanitizeLabel(edgeLabel)}|`)

  return clean
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n")
}

function MermaidSetup({ diagram }) {
  const { isDark } = useTheme()
  const containerRef = useRef(null)
  const [copiedCode, setCopiedCode] = useState(false)
  const [showSource, setShowSource] = useState(false)
  const [svgMarkup, setSvgMarkup] = useState("")
  const [renderError, setRenderError] = useState("")
  const [zoom, setZoom] = useState(1)
  const [expanded, setExpanded] = useState(false)

  const cleanedCode = cleanMermaidChart(diagram)

  useEffect(() => {
    if (!cleanedCode || !containerRef.current) return

    let cancelled = false

    const renderDiagram = async () => {
      try {
        setRenderError("")
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "loose",
          theme: "base",
          flowchart: {
            useMaxWidth: true,
            htmlLabels: true,
            curve: "basis",
            rankSpacing: 34,
            nodeSpacing: 26,
            padding: 10,
          },
          themeVariables: isDark
            ? {
                primaryColor: "#240B47",
                primaryBorderColor: "#EC4899",
                primaryTextColor: "#FDF4FF",
                lineColor: "#C084FC",
                secondaryColor: "#3B0764",
                tertiaryColor: "#140529",
                edgeLabelBackground: "#190730",
                fontSize: "13px",
                nodeBorder: "#EC4899",
              }
            : {
                primaryColor: "#FAF5FF",
                primaryBorderColor: "#DB2777",
                primaryTextColor: "#1E0B36",
                lineColor: "#9333EA",
                secondaryColor: "#FCE7F3",
                tertiaryColor: "#FFFFFF",
                edgeLabelBackground: "#FFFFFF",
                fontSize: "13px",
                nodeBorder: "#DB2777",
              },
        })

        const { svg } = await mermaid.render(
          `mermaid-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
          cleanedCode
        )

        if (!cancelled && containerRef.current) {
          containerRef.current.innerHTML = svg
          setSvgMarkup(svg)

          const svgEl = containerRef.current.querySelector("svg")
          if (svgEl) {
            svgEl.style.width = "auto"
            svgEl.style.maxWidth = "100%"
            svgEl.style.height = "auto"
            svgEl.style.maxHeight = "340px"
            svgEl.style.display = "block"
            svgEl.style.margin = "0 auto"
          }
        }
      } catch (err) {
        console.error("Mermaid render failed:", err)
        if (!cancelled) {
          setSvgMarkup("")
          setRenderError("Diagram preview could not be rendered for this syntax.")
          if (containerRef.current) {
            containerRef.current.innerHTML = ""
          }
        }
      }
    }

    renderDiagram()
    return () => {
      cancelled = true
    }
  }, [cleanedCode, isDark])

  const handleCopyCode = async () => {
    await navigator.clipboard.writeText(cleanedCode)
    setCopiedCode(true)
    setTimeout(() => setCopiedCode(false), 1800)
  }

  const handleDownloadSvg = () => {
    if (!svgMarkup) return
    const blob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "concept-flowchart.svg"
    a.click()
    URL.revokeObjectURL(url)
  }

  if (!cleanedCode) return null

  const controlBtn = `inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border transition cursor-pointer ${
    isDark
      ? "bg-[#120424] border-fuchsia-500/25 text-purple-200 hover:bg-[#240B47] hover:text-white"
      : "bg-white border-fuchsia-200 text-[#4C1D95] hover:bg-fuchsia-50 hover:text-[#1E0B36]"
  }`

  return (
    <>
      <div
        className={`w-full rounded-2xl border p-5 transition-colors ${
          isDark
            ? "bg-[#190730]/90 border-fuchsia-500/25"
            : "bg-white border-fuchsia-200 shadow-sm"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2.5">
            <div
              className={`p-2 rounded-xl ${
                isDark ? "bg-pink-500/15 text-pink-300" : "bg-pink-50 text-[#BE185D]"
              }`}
            >
              <GitBranch className="w-4 h-4" />
            </div>
            <div>
              <h4 className={`font-semibold text-sm sm:text-base ${isDark ? "text-white" : "text-[#1E0B36]"}`}>
                Concept & Architecture Flowchart
              </h4>
              <p className={`text-xs ${isDark ? "text-purple-200/70" : "text-purple-900/60"}`}>
                Compact flow view — use Expand for full-screen inspection
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.15).toFixed(2)))}
              title="Zoom out"
              className={controlBtn}
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              title="Reset zoom"
              className={controlBtn}
            >
              <RotateCcw className="w-3 h-3" />
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.5, +(z + 0.15).toFixed(2)))}
              title="Zoom in"
              className={controlBtn}
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>

            {svgMarkup && (
              <button
                type="button"
                onClick={() => setExpanded(true)}
                title="Expand diagram"
                className={controlBtn}
              >
                <Maximize2 className="w-3.5 h-3.5" />
                Expand
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowSource((prev) => !prev)}
              className={controlBtn}
            >
              <Code2 className="w-3.5 h-3.5" />
              {showSource ? "Hide" : "Code"}
            </button>

            <button
              type="button"
              onClick={handleCopyCode}
              className={controlBtn}
            >
              {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedCode ? "Copied" : "Copy"}
            </button>

            {svgMarkup && (
              <button
                type="button"
                onClick={handleDownloadSvg}
                className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-[#9333EA] to-[#EC4899] text-white transition cursor-pointer hover:opacity-90"
              >
                <Download className="w-3.5 h-3.5" />
                SVG
              </button>
            )}
          </div>
        </div>

        {showSource && (
          <pre
            className={`mb-4 p-3 rounded-xl text-xs font-mono overflow-x-auto border ${
              isDark
                ? "bg-[#110423] border-fuchsia-500/25 text-pink-200"
                : "bg-[#1E0B36] border-purple-900 text-pink-100"
            }`}
          >
            {cleanedCode}
          </pre>
        )}

        {renderError ? (
          <div className="p-4 rounded-xl border border-rose-500/35 bg-rose-500/15 text-rose-300 text-sm space-y-2">
            <p>{renderError}</p>
            <pre className="text-xs font-mono overflow-x-auto opacity-90">{cleanedCode}</pre>
          </div>
        ) : (
          <div
            className={`overflow-auto rounded-xl p-4 border max-h-[380px] flex items-center justify-center ${
              isDark ? "bg-[#110423]/90 border-fuchsia-500/20" : "bg-[#FAF5FF] border-fuchsia-200"
            }`}
          >
            <div
              ref={containerRef}
              style={{ transform: `scale(${zoom})`, transformOrigin: "center center" }}
              className="w-full flex justify-center items-center transition-transform duration-200"
            />
          </div>
        )}
      </div>

      {/* FULLSCREEN EXPAND MODAL */}
      {expanded && svgMarkup && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          onClick={() => setExpanded(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-5xl max-h-[88vh] rounded-2xl border p-5 flex flex-col gap-4 ${
              isDark ? "bg-[#140529] border-fuchsia-500/30" : "bg-white border-fuchsia-200"
            }`}
          >
            <div className="flex items-center justify-between">
              <h4 className={`font-semibold ${isDark ? "text-white" : "text-[#1E0B36]"}`}>
                Concept & Architecture Flowchart
              </h4>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                className={controlBtn}
              >
                <X className="w-4 h-4" /> Close
              </button>
            </div>
            <div
              className={`flex-1 overflow-auto rounded-xl p-6 border flex items-center justify-center ${
                isDark ? "bg-[#0E021D] border-fuchsia-500/20" : "bg-[#FAF5FF] border-fuchsia-200"
              }`}
              dangerouslySetInnerHTML={{ __html: svgMarkup }}
            />
          </div>
        </div>
      )}
    </>
  )
}

export default MermaidSetup
