import axios from "axios"
import React, { useEffect, useState } from "react"
import toast from "react-hot-toast"
import { useNavigate } from "react-router-dom"
import { FaArrowRight, FaClock, FaHistory, FaPlayCircle, FaStar } from "react-icons/fa"
import { serverUrl } from "../../main"
import { useTheme } from "../../context/ThemeContext"

const getStatusClasses = (status, isDark) => {
  return status === "completed"
    ? isDark
      ? "bg-emerald-500/15 text-emerald-300"
      : "bg-emerald-100 text-emerald-700"
    : isDark
      ? "bg-amber-500/15 text-amber-300"
      : "bg-amber-100 text-amber-700"
}

const InterviewHistory = () => {
  const [interviews, setInterviews] = useState([])
  const [loading, setLoading] = useState(true)
  const { isDark } = useTheme()
  const navigate = useNavigate()

  useEffect(() => {
    const getMyInterviews = async () => {
      try {
        const result = await axios.get(
          `${serverUrl}/api/interview/my-interviews`,
          { withCredentials: true }
        )

        setInterviews(result?.data?.interviews || [])
      } catch (error) {
        console.error(error)
        toast.error(error?.response?.data?.message || "Failed to load interview history")
      } finally {
        setLoading(false)
      }
    }

    getMyInterviews()
  }, [])

  return (
    <div className={`min-h-screen px-4 py-10 md:px-8 transition-all duration-300 ${
      isDark
        ? "bg-linear-to-b from-[#0E021D] via-[#190730] to-[#0E021D] text-white"
        : "bg-linear-to-b from-[#FAF5FF] via-[#FAF5FF] to-white text-black"
    }`}>
      <div className="mx-auto max-w-6xl">
        <div className={`flex flex-col gap-4 rounded-3xl border p-6 shadow-lg md:flex-row md:items-center md:justify-between md:p-8 transition-all duration-300 ${
          isDark ? "border-fuchsia-800 bg-[#190730]" : "border-fuchsia-200 bg-white"
        }`}>
          <div>
            <div className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ${
              isDark ? "bg-[#EC4899]/15 text-pink-300" : "bg-[#FAF5FF] text-[#BE185D]"
            }`}>
              <FaHistory /> Interview History
            </div>
            <h1 className={`mt-3 text-3xl font-bold md:text-4xl ${isDark ? "text-fuchsia-50" : "text-[#190730]"}`}>
              Track your past AI interviews
            </h1>
            <p className={`mt-2 max-w-2xl text-sm md:text-base ${isDark ? "text-fuchsia-200" : "text-[#4C1D95]"}`}>
              Review your interview attempts, completion status, and overall scores in one place.
            </p>
          </div>

          <button
            onClick={() => navigate("/ai-interview/start")}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#9333EA] to-[#EC4899] px-5 py-3 font-semibold text-white shadow-md hover:from-[#BE185D] hover:to-[#9333EA]"
          >
            <FaPlayCircle /> Start New Interview
          </button>
        </div>

        {loading ? (
          <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className={`animate-pulse rounded-2xl border p-5 shadow-sm ${
                  isDark ? "border-fuchsia-800 bg-[#190730]" : "border-fuchsia-200 bg-white"
                }`}
              >
                <div className={`h-5 w-32 rounded ${isDark ? "bg-fuchsia-800" : "bg-fuchsia-200"}`} />
                <div className={`mt-4 h-4 w-24 rounded ${isDark ? "bg-fuchsia-800" : "bg-fuchsia-200"}`} />
                <div className={`mt-6 h-20 rounded-xl ${isDark ? "bg-[#240B47]" : "bg-fuchsia-50"}`} />
              </div>
            ))}
          </div>
        ) : interviews.length === 0 ? (
          <div className={`mt-8 rounded-3xl border border-dashed p-10 text-center shadow-sm transition-all duration-300 ${
            isDark ? "border-fuchsia-800 bg-[#190730]" : "border-fuchsia-200 bg-white"
          }`}>
            <div className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${
              isDark ? "bg-[#EC4899]/15 text-pink-300" : "bg-[#FAF5FF] text-[#9333EA]"
            }`}>
              <FaHistory className="text-2xl" />
            </div>
            <h2 className={`mt-4 text-2xl font-bold ${isDark ? "text-fuchsia-50" : "text-[#190730]"}`}>No interview history yet</h2>
            <p className={`${isDark ? "text-fuchsia-200" : "text-[#4C1D95]"} mt-2`}>
              Start your first AI interview to see your attempts here.
            </p>
            <button
              onClick={() => navigate("/ai-interview/start")}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#9333EA] px-5 py-3 font-semibold text-white hover:bg-[#BE185D]"
            >
              Start Interview <FaArrowRight />
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {interviews.map((interview) => (
              <div
                key={interview._id}
                onClick={() => navigate(`/ai-interview/report/${interview._id}`)}
                className={`cursor-pointer rounded-2xl border p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
                  isDark ? "border-fuchsia-800 bg-[#190730]" : "border-fuchsia-200 bg-white"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className={`text-xl font-bold ${isDark ? "text-fuchsia-50" : "text-[#190730]"}`}>
                      {interview.role || "Untitled Interview"}
                    </h2>
                    <p className={`mt-1 text-sm ${isDark ? "text-purple-300" : "text-slate-500"}`}>
                      {interview.experience || "Experience not specified"}
                    </p>
                  </div>

                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusClasses(interview.status, isDark)}`}>
                    {interview.status || "Incompleted"}
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className={`rounded-xl p-3 ${isDark ? "bg-[#240B47]" : "bg-[#FAF5FF]"}`}>
                    <p className={`text-xs ${isDark ? "text-purple-300" : "text-slate-500"}`}>Mode</p>
                    <p className={`mt-1 font-semibold capitalize ${isDark ? "text-fuchsia-200" : "text-[#240B47]"}`}>
                      {interview.mode || "mixed"}
                    </p>
                  </div>

                  <div className={`rounded-xl p-3 ${isDark ? "bg-[#240B47]" : "bg-[#FAF5FF]"}`}>
                    <p className={`text-xs ${isDark ? "text-purple-300" : "text-slate-500"}`}>Final Score</p>
                    <p className={`mt-1 inline-flex items-center gap-1 font-semibold ${isDark ? "text-fuchsia-200" : "text-[#240B47]"}`}>
                      <FaStar className="text-amber-400" /> {interview.finalScore ?? 0}/10
                    </p>
                  </div>
                </div>

                <div className={`mt-5 flex items-center justify-between border-t pt-4 text-sm ${
                  isDark ? "border-fuchsia-800 text-purple-300" : "border-fuchsia-50 text-slate-500"
                }`}>
                  <span className="inline-flex items-center gap-2">
                    <FaClock /> {new Date(interview.createdAt).toLocaleDateString()}
                  </span>

                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      navigate("/ai-interview/start")
                    }}
                    className="font-semibold text-[#9333EA] hover:text-[#BE185D]"
                  >
                    Practice Again
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default InterviewHistory

