import React, { useMemo, useState } from "react"
import { motion } from "framer-motion"
import {
  FaUserTie,
  FaMicrophoneAlt,
  FaChartLine,
  FaFileUpload,
  FaCheckCircle,
} from "react-icons/fa"
import axios from "axios"
import toast from "react-hot-toast"
import { useSelector } from "react-redux"
import { serverUrl } from "../../main"
import { useTheme } from "../../context/ThemeContext"

const features = [
  {
    icon: <FaUserTie className="text-[#9333EA] text-xl" />,
    text: "Choose Role & Experience",
  },
  {
    icon: <FaMicrophoneAlt className="text-[#9333EA] text-xl" />,
    text: "Smart Voice Interview",
  },
  {
    icon: <FaChartLine className="text-[#9333EA] text-xl" />,
    text: "Performance Analytics",
  },
]

const Step1SetUp = ({ onStart }) => {
  const userData = useSelector((state) => state.user.userData)
  const { isDark } = useTheme()

  const [role, setRole] = useState("")
  const [experience, setExperience] = useState("")
  const [mode, setMode] = useState("")
  const [resume, setResume] = useState(null)

  const [loading, setLoading] = useState(false)
  const [projects, setProjects] = useState([])
  const [skills, setSkills] = useState([])
  const [resumeText, setResumeText] = useState("")
  const [analysisDone, setAnalysisDone] = useState(false)
  const [analysing, setAnalysing] = useState(false)

  const canStart = useMemo(() => {
    return role.trim() && experience && mode && !loading
  }, [role, experience, mode, loading])

  /* ---------- RESUME ANALYSIS ---------- */

  const handleUploadResume = async () => {

    if (!resume) {
      toast.error("Please upload your resume first.")
      return
    }

    if (analysing) return

    setAnalysing(true)

    const toastId = toast.loading("Analyzing your resume...")

    try {
      const formdata = new FormData()
      formdata.append("resume", resume)

      const result = await axios.post(
        `${serverUrl}/api/interview/resume`,
        formdata,
        { withCredentials: true }
      )

      const data = result?.data || {}
      setProjects(data.projects || [])
      setSkills(data.skills || [])
      setResumeText(data.resumeText || data.text || "")
      setAnalysisDone(true)

      toast.success("Resume analyzed successfully!", { id: toastId })
    } catch (error) {
      console.error(error)
      setAnalysisDone(false)
      toast.error(
        error?.response?.data?.message ||
          "Resume analysis failed. Please upload a valid PDF.",
        { id: toastId }
      )
    } finally {
      setAnalysing(false)
    }
  }

  /* ---------- START INTERVIEW ---------- */

  const handleSubmit = async () => {

    if (!role.trim() || !experience || !mode) {
      toast.error("Please fill in role, experience, and interview mode.")
      return
    }

    setLoading(true)
    const toastId = toast.loading("Generating interview questions...")

    try {
      const result = await axios.post(
        `${serverUrl}/api/interview/generate-questions`,
        {
          role: role.trim(),
          experience,
          mode,
          resumeText,
          projects,
          skills,
        },
        { withCredentials: true }
      )

      toast.success("Interview ready! Let's go.", { id: toastId })

      onStart(result.data.interview)

    } catch (error) {
      console.error(error)
      toast.error(
        error?.response?.data?.message || "Failed to start interview. Try again.",
        { id: toastId }
      )
      setLoading(false)
    }
  }

  return (
    <div className={`max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 transition-all duration-300 ${
      isDark ? "text-white" : "text-black"
    }`}>
      <div className="grid lg:grid-cols-2 gap-8 xl:gap-12 items-start">

        {/* LEFT SIDE */}

        <motion.div
          initial={{ opacity: 0, x: -32 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45 }}
          className="space-y-6"
        >

          <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
            isDark ? "bg-[#EC4899]/15 text-pink-300 border-[#EC4899]/30" : "bg-[#FAF5FF] text-[#BE185D] border-purple-100"
          }`}>
            AI Interview Setup
          </span>

          <h2 className={`text-3xl sm:text-4xl font-bold leading-tight ${isDark ? "text-fuchsia-50" : "text-[#190730]"}`}>
            Start Your AI Interview
          </h2>

          <p className={`text-sm sm:text-base max-w-xl ${isDark ? "text-fuchsia-200" : "text-[#4C1D95]"}`}>
            Practice real interview scenarios powered by AI.
            Improve communication, technical skills, and confidence.
          </p>

          <div className="grid sm:grid-cols-3 gap-3 sm:gap-4">

            {features.map((item, index) => (
              <motion.div
                key={index}
                whileHover={{ y: -4 }}
                className={`rounded-xl border p-4 shadow-sm transition-all duration-300 ${
                  isDark ? "border-fuchsia-800 bg-[#190730]" : "border-fuchsia-200 bg-white"
                }`}
              >
                <div className="mb-2">{item.icon}</div>
                <span className={`text-xs sm:text-sm font-medium ${isDark ? "text-fuchsia-200" : "text-[#3B0764]"}`}>
                  {item.text}
                </span>
              </motion.div>
            ))}
          </div>
        </motion.div>


        {/* RIGHT SIDE FORM */}

        <motion.div
          initial={{ opacity: 0, x: 32 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45 }}
          className={`relative overflow-hidden rounded-2xl border p-6 sm:p-7 shadow-lg transition-all duration-300 ${
            isDark ? "border-fuchsia-800 bg-[#190730]/95" : "border-fuchsia-200 bg-white/95"
          }`}
        >
          <div className={`absolute -top-24 -right-24 h-56 w-56 rounded-full blur-3xl ${
            isDark ? "bg-[#EC4899]/20" : "bg-purple-100/60"
          }`} />

          <div className="relative space-y-5">

            {/* ROLE */}

            <div>
              <label className={`text-sm font-semibold ${isDark ? "text-fuchsia-200" : "text-[#3B0764]"}`}>
                Job Role
              </label>

              <input
                type="text"
                placeholder="Frontend Developer"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className={`w-full mt-1 p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-[#EC4899]/30 focus:border-[#EC4899] transition-all duration-300 ${
                  isDark ? "border-fuchsia-800 bg-[#240B47] text-fuchsia-50" : "border-fuchsia-200 bg-white text-[#190730]"
                }`}
              />
            </div>


            {/* EXPERIENCE */}

            <div>
              <label className={`text-sm font-semibold ${isDark ? "text-fuchsia-200" : "text-[#3B0764]"}`}>
                Experience Level
              </label>

              <select
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className={`w-full mt-1 p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-[#EC4899]/30 focus:border-[#EC4899] transition-all duration-300 ${
                  isDark ? "border-fuchsia-800 bg-[#240B47] text-fuchsia-50" : "border-fuchsia-200 bg-white text-[#190730]"
                }`}
              >
                <option value="">Select Experience</option>
                <option value="fresher">Fresher</option>
                <option value="1-2">1-2 Years</option>
                <option value="3-5">3-5 Years</option>
                <option value="5+">5+ Years</option>
              </select>
            </div>


            {/* MODE */}

            <div>
              <label className={`text-sm font-semibold ${isDark ? "text-fuchsia-200" : "text-[#3B0764]"}`}>
                Interview Mode
              </label>

              <select
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                className={`w-full mt-1 p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-[#EC4899]/30 focus:border-[#EC4899] transition-all duration-300 ${
                  isDark ? "border-fuchsia-800 bg-[#240B47] text-fuchsia-50" : "border-fuchsia-200 bg-white text-[#190730]"
                }`}
              >
                <option value="">Select Mode</option>
                <option value="technical">Technical</option>
                <option value="hr">HR Interview</option>
               
              </select>
            </div>


            {/* RESUME */}

            <div>
              <label className={`text-sm font-semibold ${isDark ? "text-fuchsia-200" : "text-[#3B0764]"}`}>
                Upload Resume (PDF)
              </label>

              <label
                htmlFor="resume-upload"
                className={`mt-2 flex items-center justify-center gap-2 w-full border border-dashed rounded-lg p-3.5 cursor-pointer transition-all duration-300 hover:border-[#EC4899] ${
                  isDark ? "border-fuchsia-800 hover:bg-[#EC4899]/10" : "border-fuchsia-200 hover:bg-[#FAF5FF]"
                }`}
              >
                <FaFileUpload className="text-[#9333EA] text-lg" />
                <span className={`text-sm font-medium truncate ${isDark ? "text-fuchsia-200" : "text-[#3B0764]"}`}>
                  {resume ? resume.name : "Choose your resume file"}
                </span>
              </label>

              <input
                id="resume-upload"
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) => {
                  const selectedFile = e.target.files?.[0] || null
                  setResume(selectedFile)
                  setAnalysisDone(false)
                  setProjects([])
                  setSkills([])
                  setResumeText("")
                }}
                className="hidden"
              />

              {resume && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={(e) => {
                    e.stopPropagation()
                    handleUploadResume()
                  }}
                  disabled={analysing}
                  className={`mt-3 text-white px-5 py-2 rounded-lg disabled:opacity-70 transition-all duration-300 ${
                    isDark ? "bg-fuchsia-800 hover:bg-slate-600" : "bg-[#190730] hover:bg-[#240B47]"
                  }`}
                >
                  {analysing ? "Analyzing..." : "Analyze Resume"}
                </motion.button>
              )}

              {analysisDone && (
                <p className="mt-2 text-xs text-emerald-600 font-medium inline-flex items-center gap-1">
                  <FaCheckCircle /> Resume analyzed successfully.
                </p>
              )}

            </div>


            {/* SHOW ANALYSIS */}

            {analysisDone && (

              <div className={`border rounded-xl p-3.5 space-y-3 transition-all duration-300 ${
                isDark ? "border-[#EC4899]/30 bg-[#EC4899]/10" : "border-purple-100 bg-[#FAF5FF]/50"
              }`}>

                {/* SKILLS */}

                <div>

                  <p className={`text-sm font-semibold mb-2 ${isDark ? "text-fuchsia-50" : "text-[#240B47]"}`}>
                    Detected Skills
                  </p>

                  <div className="flex flex-wrap gap-2">

                    {skills.map((skill, index) => (
                      <span
                        key={index}
                        className={`px-2 py-1 text-xs rounded-full ${
                          isDark ? "bg-[#EC4899]/20 text-purple-200" : "bg-purple-100 text-[#BE185D]"
                        }`}
                      >
                        {skill}
                      </span>
                    ))}

                  </div>

                </div>


                {/* PROJECTS */}

                {projects.length > 0 && (

                  <div>

                    <p className={`text-sm font-semibold mb-1 ${isDark ? "text-fuchsia-50" : "text-[#240B47]"}`}>
                      Projects
                    </p>

                    <ul className={`text-sm list-disc ml-4 ${isDark ? "text-fuchsia-200" : "text-[#3B0764]"}`}>

                      {projects.map((project, index) => (
                        <li key={index}>{project}</li>
                      ))}

                    </ul>

                  </div>

                )}

              </div>

            )}

            {/* START BUTTON */}

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSubmit}
              disabled={!canStart}
              className="w-full bg-[#9333EA] text-white py-2.5 rounded-lg font-medium hover:bg-[#BE185D] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Starting..." : "Start Interview"}
            </motion.button>

          </div>

        </motion.div>

      </div>

    </div>

  )
}

export default Step1SetUp