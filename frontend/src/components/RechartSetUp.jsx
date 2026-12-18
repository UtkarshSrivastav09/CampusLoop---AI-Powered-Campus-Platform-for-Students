import React, { useMemo, useState } from "react"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts"
import { BarChart3 } from "lucide-react"
import { useTheme } from "../context/ThemeContext"

const CHART_TYPES = ["bar", "pie", "line"]
const COLORS = ["#EC4899", "#9333EA", "#FF5A5F", "#C084FC", "#F472B6", "#A855F7"]

function ChartCard({ chart, isDark }) {
  const normalizedData = useMemo(
    () =>
      (Array.isArray(chart?.data) ? chart.data : [])
        .map((d) => ({
          name: String(d?.name ?? "Item"),
          value: Number(d?.value) || 0,
        }))
        .filter((d) => d.name),
    [chart]
  )

  const initialType = CHART_TYPES.includes((chart?.type || "").toLowerCase())
    ? chart.type.toLowerCase()
    : "bar"
  const [chartType, setChartType] = useState(initialType)

  if (normalizedData.length === 0) return null

  const axisColor = isDark ? "#D8B4FE" : "#6B21A8"
  const gridColor = isDark ? "rgba(236,72,153,0.12)" : "rgba(147,51,234,0.1)"
  const tooltipStyle = {
    backgroundColor: isDark ? "#190730" : "#ffffff",
    borderColor: isDark ? "rgba(236,72,153,0.4)" : "#e9d5ff",
    borderRadius: "0.75rem",
    color: isDark ? "#ffffff" : "#1E0B36",
    fontSize: "13px",
  }

  return (
    <div
      className={`rounded-2xl p-5 border transition-colors ${
        isDark
          ? "bg-[#190730]/90 border-fuchsia-500/25"
          : "bg-white border-fuchsia-200 shadow-sm"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div className="flex items-start gap-2.5">
          <div
            className={`p-2 rounded-xl mt-0.5 ${
              isDark ? "bg-pink-500/15 text-pink-300" : "bg-pink-50 text-[#BE185D]"
            }`}
          >
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <h4
              className={`font-semibold text-sm sm:text-base ${
                isDark ? "text-white" : "text-[#1E0B36]"
              }`}
            >
              {chart.title || "Concept Breakdown"}
            </h4>
            {chart.description && (
              <p className={`text-xs mt-0.5 ${isDark ? "text-purple-200/70" : "text-purple-900/60"}`}>
                {chart.description}
              </p>
            )}
          </div>
        </div>

        {/* INTERACTIVE CHART TYPE SWITCHER */}
        <div
          className={`inline-flex rounded-xl p-1 border text-xs ${
            isDark
              ? "bg-[#110423] border-fuchsia-500/25"
              : "bg-[#FAF5FF] border-fuchsia-200"
          }`}
        >
          {CHART_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setChartType(type)}
              className={`px-2.5 py-1 rounded-lg uppercase tracking-wide font-medium transition cursor-pointer ${
                chartType === type
                  ? "bg-gradient-to-r from-[#9333EA] to-[#EC4899] text-white"
                  : isDark
                  ? "text-purple-200/70 hover:text-white"
                  : "text-[#6B21A8] hover:text-[#1E0B36]"
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div className="w-full h-64">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === "bar" && (
            <BarChart data={normalizedData}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="name" stroke={axisColor} fontSize={12} />
              <YAxis stroke={axisColor} fontSize={12} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {normalizedData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          )}

          {chartType === "line" && (
            <LineChart data={normalizedData}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="name" stroke={axisColor} fontSize={12} />
              <YAxis stroke={axisColor} fontSize={12} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#EC4899"
                strokeWidth={2.5}
                dot={{ r: 4.5, fill: "#EC4899" }}
                activeDot={{ r: 6.5 }}
              />
            </LineChart>
          )}

          {chartType === "pie" && (
            <PieChart>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Pie
                data={normalizedData}
                dataKey="value"
                nameKey="name"
                innerRadius={44}
                outerRadius={84}
                paddingAngle={3}
                label={({ name, value }) => `${name}: ${value}`}
              >
                {normalizedData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
            </PieChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  )
}

function RechartSetUp({ charts }) {
  const { isDark } = useTheme()

  if (!Array.isArray(charts) || charts.length === 0) return null

  return (
    <div className={`grid grid-cols-1 ${charts.length > 1 ? "xl:grid-cols-2" : ""} gap-5`}>
      {charts.map((chart, index) => (
        <ChartCard key={`${chart?.title || "chart"}-${index}`} chart={chart} isDark={isDark} />
      ))}
    </div>
  )
}

export default RechartSetUp
