import React, { useState } from "react"
import { motion } from "framer-motion"
import {
  ArrowLeft,
  Award,
  BadgeCheck,
  Briefcase,
  Camera,
  Check,
  ChevronDown,
  Code2,
  ExternalLink,
  Globe,
  HelpCircle,
  Layers,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Palette,
  Phone,
  Plus,
  Save,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react"
import axios from "axios"
import toast from "react-hot-toast"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { serverUrl } from "../main"
import { setUserData } from "../redux/userSlice"
import { useTheme } from "../context/ThemeContext"

const CARD_THEMES = {
  "royal-plum": {
    name: "Royal Plum",
    swatch: "from-[#9333EA] via-[#C026D3] to-[#EC4899]",
    banner: "from-[#240B47] via-[#7E22CE] to-[#EC4899]",
    badge: "bg-purple-500/15 text-purple-300 border-purple-400/30",
    badgeLight: "bg-purple-100 text-purple-800 border-purple-200",
    borderDark: "border-fuchsia-500/25",
    borderLight: "border-fuchsia-200",
    bar: "from-[#9333EA] to-[#EC4899]",
    glow: "shadow-purple-500/20",
  },
  "sunset-magenta": {
    name: "Sunset Coral",
    swatch: "from-[#EC4899] via-[#FF5A5F] to-[#F59E0B]",
    banner: "from-[#500724] via-[#DB2777] to-[#FF5A5F]",
    badge: "bg-rose-500/15 text-rose-300 border-rose-400/30",
    badgeLight: "bg-rose-100 text-rose-800 border-rose-200",
    borderDark: "border-rose-500/25",
    borderLight: "border-rose-200",
    bar: "from-[#EC4899] via-[#FF5A5F] to-[#F59E0B]",
    glow: "shadow-rose-500/20",
  },
  "cyber-midnight": {
    name: "Cyber Aurora",
    swatch: "from-[#4F46E5] via-[#06B6D4] to-[#A855F7]",
    banner: "from-[#0F172A] via-[#4338CA] to-[#0891B2]",
    badge: "bg-cyan-500/15 text-cyan-300 border-cyan-400/30",
    badgeLight: "bg-cyan-50 text-cyan-800 border-cyan-200",
    borderDark: "border-cyan-500/25",
    borderLight: "border-indigo-200",
    bar: "from-[#4F46E5] to-[#06B6D4]",
    glow: "shadow-cyan-500/20",
  },
  "champagne-rose": {
    name: "Rose Gold",
    swatch: "from-[#BE185D] via-[#F43F5E] to-[#FBBF24]",
    banner: "from-[#3B0764] via-[#BE185D] to-[#D97706]",
    badge: "bg-amber-500/15 text-amber-200 border-amber-400/30",
    badgeLight: "bg-amber-50 text-amber-900 border-amber-200",
    borderDark: "border-amber-400/25",
    borderLight: "border-amber-200",
    bar: "from-[#BE185D] to-[#F59E0B]",
    glow: "shadow-amber-500/20",
  },
}

const DEFAULT_SKILLS = [
  { id: "sk-1", name: "React & Next.js", category: "Frontend", level: "Expert", percent: 92 },
  { id: "sk-2", name: "Node.js & Express", category: "Backend", level: "Expert", percent: 88 },
  { id: "sk-3", name: "MongoDB & Redis", category: "Databases", level: "Advanced", percent: 84 },
  { id: "sk-4", name: "Data Structures & Algorithms", category: "Core CS", level: "Advanced", percent: 86 },
  { id: "sk-5", name: "System Design & Docker", category: "DevOps", level: "Core", percent: 76 },
  { id: "sk-6", name: "AI / LLM Integration", category: "AI / ML", level: "Advanced", percent: 82 },
]

const DEFAULT_EXPERIENCE = [
  {
    id: "exp-1",
    role: "Full-Stack Campus Platform Builder",
    company: "CampusSync Engineering",
    duration: "2025 – Present",
    type: "Featured Project",
    summary:
      "Architected real-time Socket.IO messaging, AI study & interview workflows, and Redis-cached placement feeds.",
  },
  {
    id: "exp-2",
    role: "Technical Mentor & Peer Coordinator",
    company: "Campus Developer Circle",
    duration: "2024 – 2025",
    type: "Leadership",
    summary:
      "Conducted weekly DSA prep sprints, mock interviews, and hackathon project reviews for junior batches.",
  },
]

const DEFAULT_CERTS = [
  {
    id: "cert-1",
    title: "Full-Stack Web Engineering",
    issuer: "CampusSync Verified Track",
    date: "2026",
    credentialId: "CS-FS-2026",
  },
  {
    id: "cert-2",
    title: "Cloud Architecture & Containers",
    issuer: "Developer Cloud Guild",
    date: "2025",
    credentialId: "DCG-8841",
  },
  {
    id: "cert-3",
    title: "AI Engineering & Prompt Systems",
    issuer: "LLM Systems Lab",
    date: "2026",
    credentialId: "LLM-4109",
  },
]

const HELP_FAQS = [
  {
    q: "How do I message someone new or connect with an admin?",
    a: "Click 'All Users' (or 'New' in the left sidebar), search any classmate or coordinator by name or email, and tap their card to open a real-time encrypted Socket.IO chat.",
  },
  {
    q: "How do I customize my designable profile cards shown here?",
    a: "Pick any of the 4 card themes above, toggle 'Edit Cards' to update your headline, bio, skills, experience, or certifications, and click 'Save Cards' to store them on your account.",
  },
  {
    q: "How do Lost & Found claims and AI Notes Studio work?",
    a: "Post lost/found items with campus location proof and verify ownership requests in Claim Requests. Open Notes Studio for Groq-powered structured exam guides, flowcharts, and charts.",
  },
  {
    q: "Where can I update my avatar photo or cover image?",
    a: "Click 'Edit Photo & Account' on your Hero Profile Card to upload a new profile avatar or custom cover banner directly on CampusSync.",
  },
]

const LEVEL_TO_PERCENT = {
  Expert: 92,
  Advanced: 82,
  Core: 70,
}

const buildInitialPortfolio = (userData) => {
  const saved = userData?.portfolio || {}
  return {
    cardTheme: saved.cardTheme && CARD_THEMES[saved.cardTheme] ? saved.cardTheme : "royal-plum",
    headline: saved.headline || "Full-Stack Developer & Placement Aspirant",
    department: saved.department || "Computer Science & Engineering",
    year: saved.year || "Final Year",
    campusLocation: saved.campusLocation || "Main Campus",
    bio:
      saved.bio ||
      "Building high-impact campus software, preparing for 20+ LPA engineering roles, and always open to collaborate on projects or help fellow students.",
    github: saved.github || "",
    linkedin: saved.linkedin || "",
    website: saved.website || "",
    skills: Array.isArray(saved.skills) && saved.skills.length > 0 ? saved.skills : DEFAULT_SKILLS,
    experience:
      Array.isArray(saved.experience) && saved.experience.length > 0
        ? saved.experience
        : DEFAULT_EXPERIENCE,
    certifications:
      Array.isArray(saved.certifications) && saved.certifications.length > 0
        ? saved.certifications
        : DEFAULT_CERTS,
  }
}

const ChatHelpProfile = ({ onBackToChats, onBrowseUsers }) => {
  const { isDark } = useTheme()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { userData } = useSelector((state) => state.user)
  const { onlineUsers = [] } = useSelector((state) => state.message)

  const [portfolio, setPortfolio] = useState(() => buildInitialPortfolio(userData))
  const [prevUserId, setPrevUserId] = useState(() => userData?._id || "")
  const [editMode, setEditMode] = useState(false)
  const [saving, setSaving] = useState(false)
  const [openFaq, setOpenFaq] = useState(0)

  const [newSkill, setNewSkill] = useState({ name: "", category: "Frontend", level: "Advanced" })
  const [newExp, setNewExp] = useState({ role: "", company: "", duration: "", type: "Internship", summary: "" })
  const [newCert, setNewCert] = useState({ title: "", issuer: "", date: "2026", credentialId: "" })

  // Sync local draft when signed-in user identity changes
  const currentUserId = userData?._id || ""
  if (currentUserId !== prevUserId) {
    setPrevUserId(currentUserId)
    setPortfolio(buildInitialPortfolio(userData))
  }

  const theme = CARD_THEMES[portfolio.cardTheme] || CARD_THEMES["royal-plum"]
  const cardSurface = isDark
    ? `bg-[#16062E]/90 border ${theme.borderDark} shadow-xl ${theme.glow}`
    : `bg-white border ${theme.borderLight} shadow-lg shadow-fuchsia-900/5`
  const subSurface = isDark
    ? "bg-[#1F093D]/80 border border-white/10"
    : "bg-[#FAF5FF] border border-fuchsia-100"
  const inputCls = isDark
    ? "w-full rounded-xl border border-fuchsia-500/25 bg-[#120424] px-3 py-2 text-xs sm:text-sm text-white placeholder:text-purple-300/45 outline-none focus:border-[#EC4899]"
    : "w-full rounded-xl border border-fuchsia-200 bg-white px-3 py-2 text-xs sm:text-sm text-[#1E0B36] placeholder:text-purple-400 outline-none focus:border-[#EC4899]"

  const isMeOnline = onlineUsers.some((id) => String(id) === String(userData?._id))
  const initials = (userData?.name || "You")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase()

  const profileStrength = Math.min(
    100,
    [
      userData?.name,
      userData?.ProfileImage,
      portfolio.headline,
      portfolio.bio,
      portfolio.skills.length > 0,
      portfolio.experience.length > 0,
      portfolio.certifications.length > 0,
    ].filter(Boolean).length * 14 + 2
  )

  const persistPortfolio = async (nextPortfolio, silent = false) => {
    setSaving(true)
    try {
      const res = await axios.put(
        `${serverUrl}/api/user/portfolio`,
        { portfolio: nextPortfolio },
        { withCredentials: true }
      )
      if (res?.data?.user) {
        dispatch(setUserData(res.data.user))
      }
      if (!silent) toast.success("Profile cards saved!")
    } catch (err) {
      toast.error(err?.response?.data?.message || "Could not save profile cards")
    } finally {
      setSaving(false)
    }
  }

  const handleThemePick = (themeKey) => {
    const next = { ...portfolio, cardTheme: themeKey }
    setPortfolio(next)
    persistPortfolio(next, true)
  }

  const handleAddSkill = (e) => {
    e.preventDefault()
    if (!newSkill.name.trim()) return
    const percent = LEVEL_TO_PERCENT[newSkill.level] || 80
    const next = {
      ...portfolio,
      skills: [
        ...portfolio.skills,
        {
          id: `sk-${Date.now()}`,
          name: newSkill.name.trim(),
          category: newSkill.category,
          level: newSkill.level,
          percent,
        },
      ],
    }
    setPortfolio(next)
    setNewSkill({ name: "", category: "Frontend", level: "Advanced" })
  }

  const handleRemoveSkill = (id) => {
    setPortfolio((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s.id !== id),
    }))
  }

  const handleAddExperience = (e) => {
    e.preventDefault()
    if (!newExp.role.trim() || !newExp.company.trim()) return
    const next = {
      ...portfolio,
      experience: [
        {
          id: `exp-${Date.now()}`,
          role: newExp.role.trim(),
          company: newExp.company.trim(),
          duration: newExp.duration.trim() || "2026",
          type: newExp.type,
          summary: newExp.summary.trim() || "Delivered measurable engineering impact.",
        },
        ...portfolio.experience,
      ],
    }
    setPortfolio(next)
    setNewExp({ role: "", company: "", duration: "", type: "Internship", summary: "" })
  }

  const handleRemoveExperience = (id) => {
    setPortfolio((prev) => ({
      ...prev,
      experience: prev.experience.filter((item) => item.id !== id),
    }))
  }

  const handleAddCert = (e) => {
    e.preventDefault()
    if (!newCert.title.trim() || !newCert.issuer.trim()) return
    const next = {
      ...portfolio,
      certifications: [
        {
          id: `cert-${Date.now()}`,
          title: newCert.title.trim(),
          issuer: newCert.issuer.trim(),
          date: newCert.date.trim() || "2026",
          credentialId: newCert.credentialId.trim() || `CS-${String(Date.now()).slice(-4)}`,
        },
        ...portfolio.certifications,
      ],
    }
    setPortfolio(next)
    setNewCert({ title: "", issuer: "", date: "2026", credentialId: "" })
  }

  const handleRemoveCert = (id) => {
    setPortfolio((prev) => ({
      ...prev,
      certifications: prev.certifications.filter((c) => c.id !== id),
    }))
  }

  return (
    <div
      className={`w-full h-full overflow-y-auto px-4 py-4 sm:px-6 sm:py-6 space-y-5 ${
        isDark ? "bg-[#0E021D] text-white" : "bg-[#FDF9FF] text-[#1E0B36]"
      }`}
    >
      {/* TOP BAR: MOBILE BACK + DESIGNABLE CARD THEME PICKER */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {onBackToChats && (
            <button
              type="button"
              onClick={onBackToChats}
              className={`lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                isDark
                  ? "bg-[#190730] border-fuchsia-500/30 text-purple-200"
                  : "bg-white border-fuchsia-200 text-[#4C1D95]"
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Chats
            </button>
          )}
          <div className="flex items-center gap-2">
            <span className={`p-2 rounded-xl bg-gradient-to-br ${theme.swatch} text-white shadow-md`}>
              <HelpCircle className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-sm sm:text-base font-bold leading-tight">
                Help Hub &amp; My Designable Profile
              </h2>
              <p className={`text-[11px] ${isDark ? "text-purple-200/70" : "text-[#4C1D95]/70"}`}>
                Showcase your photo, skills, experience &amp; certifications — or get quick campus help
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Card Theme Switcher */}
          <div
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border ${
              isDark ? "bg-[#190730] border-fuchsia-500/25" : "bg-white border-fuchsia-200"
            }`}
          >
            <Palette className="w-3.5 h-3.5 text-[#EC4899] mr-0.5" />
            <span className="text-[11px] font-semibold hidden sm:inline mr-1">Card Design:</span>
            {Object.entries(CARD_THEMES).map(([key, t]) => {
              const active = portfolio.cardTheme === key
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleThemePick(key)}
                  title={t.name}
                  className={`w-5 h-5 rounded-full bg-gradient-to-br ${t.swatch} transition cursor-pointer flex items-center justify-center ${
                    active ? "ring-2 ring-offset-1 ring-[#EC4899] scale-110" : "opacity-75 hover:opacity-100"
                  }`}
                >
                  {active && <Check className="w-3 h-3 text-white" />}
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              if (editMode) {
                persistPortfolio(portfolio)
              }
              setEditMode((prev) => !prev)
            }}
            disabled={saving}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer shadow-sm ${
              editMode
                ? "bg-emerald-500 hover:bg-emerald-600 text-white"
                : `bg-gradient-to-r ${theme.swatch} text-white hover:opacity-95`
            }`}
          >
            {saving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : editMode ? (
              <Save className="w-3.5 h-3.5" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            {editMode ? "Save Cards" : "Customize Cards"}
          </button>
        </div>
      </div>

      {/* HERO DESIGNABLE PROFILE SHOWCASE CARD */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-3xl overflow-hidden ${cardSurface}`}
      >
        {/* Dynamic Cover Banner */}
        <div className="relative h-36 sm:h-44 overflow-hidden">
          {userData?.CoverImage ? (
            <img
              src={userData.CoverImage}
              alt="Profile cover"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className={`w-full h-full bg-gradient-to-r ${theme.banner}`} />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />

          {/* Floating badges on cover */}
          <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-white/15 backdrop-blur-md text-white border border-white/25">
              <BadgeCheck className="w-3.5 h-3.5 text-emerald-300" />
              CampusSync Verified Profile
            </span>

            <button
              type="button"
              onClick={() => navigate("/profile")}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-black/45 hover:bg-black/65 backdrop-blur-md text-white border border-white/20 transition cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
              Edit Photo &amp; Cover
            </button>
          </div>
        </div>

        {/* Profile Body */}
        <div className="px-5 sm:px-7 pb-6">
          <div className="-mt-12 sm:-mt-14 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              {/* Avatar */}
              <div className="relative shrink-0">
                {userData?.ProfileImage ? (
                  <img
                    src={userData.ProfileImage}
                    alt={userData?.name || "Profile"}
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-4 border-white shadow-xl"
                  />
                ) : (
                  <div
                    className={`w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-gradient-to-br ${theme.swatch} flex items-center justify-center text-white text-2xl sm:text-3xl font-extrabold border-4 border-white shadow-xl`}
                  >
                    {initials}
                  </div>
                )}
                <span
                  title={isMeOnline ? "Online now" : "Active member"}
                  className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white ${
                    isMeOnline ? "bg-emerald-400" : "bg-fuchsia-400"
                  }`}
                />
              </div>

              <div className="pb-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight truncate">
                    {userData?.name || "CampusSync Member"}
                  </h1>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                      isDark ? theme.badge : theme.badgeLight
                    }`}
                  >
                    <UserCheck className="w-3 h-3" />
                    {portfolio.year}
                  </span>
                </div>
                <p className={`text-xs sm:text-sm font-medium mt-0.5 ${isDark ? "text-pink-200" : "text-[#7E22CE]"}`}>
                  {portfolio.headline}
                </p>
              </div>
            </div>

            {/* Quick Social / Action Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {onBrowseUsers && (
                <button
                  type="button"
                  onClick={onBrowseUsers}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r ${theme.swatch} text-white shadow-md hover:opacity-95 transition cursor-pointer`}
                >
                  <Users className="w-3.5 h-3.5" />
                  Connect &amp; Chat
                </button>
              )}
              {portfolio.github && (
                <a
                  href={portfolio.github.startsWith("http") ? portfolio.github : `https://${portfolio.github}`}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold border transition ${
                    isDark ? "border-white/15 hover:bg-white/10" : "border-fuchsia-200 hover:bg-fuchsia-50"
                  }`}
                >
                  GitHub <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {portfolio.linkedin && (
                <a
                  href={portfolio.linkedin.startsWith("http") ? portfolio.linkedin : `https://${portfolio.linkedin}`}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold border transition ${
                    isDark ? "border-white/15 hover:bg-white/10" : "border-fuchsia-200 hover:bg-fuchsia-50"
                  }`}
                >
                  LinkedIn <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>

          {/* Bio or Inline Identity Editor */}
          {editMode ? (
            <div className={`mt-5 p-4 rounded-2xl grid grid-cols-1 sm:grid-cols-2 gap-3 ${subSurface}`}>
              <input
                value={portfolio.headline}
                onChange={(e) => setPortfolio({ ...portfolio, headline: e.target.value })}
                placeholder="Headline (e.g. Full-Stack Engineer)"
                className={inputCls}
              />
              <input
                value={portfolio.department}
                onChange={(e) => setPortfolio({ ...portfolio, department: e.target.value })}
                placeholder="Department (e.g. Computer Science)"
                className={inputCls}
              />
              <input
                value={portfolio.year}
                onChange={(e) => setPortfolio({ ...portfolio, year: e.target.value })}
                placeholder="Batch / Year (e.g. 3rd Year)"
                className={inputCls}
              />
              <input
                value={portfolio.campusLocation}
                onChange={(e) => setPortfolio({ ...portfolio, campusLocation: e.target.value })}
                placeholder="Campus Location"
                className={inputCls}
              />
              <input
                value={portfolio.github}
                onChange={(e) => setPortfolio({ ...portfolio, github: e.target.value })}
                placeholder="GitHub URL"
                className={inputCls}
              />
              <input
                value={portfolio.linkedin}
                onChange={(e) => setPortfolio({ ...portfolio, linkedin: e.target.value })}
                placeholder="LinkedIn URL"
                className={inputCls}
              />
              <textarea
                rows={2}
                value={portfolio.bio}
                onChange={(e) => setPortfolio({ ...portfolio, bio: e.target.value })}
                placeholder="Short profile bio..."
                className={`${inputCls} sm:col-span-2 resize-none`}
              />
            </div>
          ) : (
            <p className={`mt-4 text-xs sm:text-sm leading-relaxed ${isDark ? "text-purple-100/85" : "text-[#3B1768]"}`}>
              {portfolio.bio}
            </p>
          )}

          {/* Contact + Campus Info Chips */}
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl ${subSurface}`}>
              <Layers className="w-3.5 h-3.5 text-[#EC4899]" />
              {portfolio.department}
            </span>
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl ${subSurface}`}>
              <MapPin className="w-3.5 h-3.5 text-[#EC4899]" />
              {portfolio.campusLocation}
            </span>
            {userData?.email && (
              <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl ${subSurface}`}>
                <Mail className="w-3.5 h-3.5 text-[#EC4899]" />
                {userData.email}
              </span>
            )}
            {userData?.phone && (
              <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl ${subSurface}`}>
                <Phone className="w-3.5 h-3.5 text-[#EC4899]" />
                {userData.phone}
              </span>
            )}
          </div>

          {/* 4 DESIGNABLE STAT CARDS */}
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Skills Tracked", value: portfolio.skills.length, icon: Code2 },
              { label: "Experiences", value: portfolio.experience.length, icon: Briefcase },
              { label: "Certifications", value: portfolio.certifications.length, icon: Award },
              { label: "Profile Score", value: `${profileStrength}%`, icon: Sparkles },
            ].map((stat) => {
              const Icon = stat.icon
              return (
                <div
                  key={stat.label}
                  className={`rounded-2xl p-3.5 ${subSurface} flex items-center justify-between`}
                >
                  <div>
                    <p className={`text-[11px] font-medium ${isDark ? "text-purple-200/70" : "text-[#4C1D95]/75"}`}>
                      {stat.label}
                    </p>
                    <p className="text-lg sm:text-xl font-extrabold mt-0.5">{stat.value}</p>
                  </div>
                  <div className={`p-2 rounded-xl bg-gradient-to-br ${theme.swatch} text-white`}>
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </motion.div>

      {/* BENTO DESIGNABLE CARDS: SKILLS + EXPERIENCE + CERTIFICATIONS + HELP */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* SKILLS CARD */}
        <div className={`rounded-3xl p-5 sm:p-6 ${cardSurface}`}>
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <div className={`p-2 rounded-xl bg-gradient-to-br ${theme.swatch} text-white`}>
                <Code2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold">Skills &amp; Tech Stack</h3>
                <p className={`text-[11px] ${isDark ? "text-purple-200/65" : "text-[#4C1D95]/70"}`}>
                  {portfolio.skills.length} verified capabilities
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {portfolio.skills.map((skill) => (
              <div key={skill.id} className={`rounded-2xl p-3 ${subSurface} relative group`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs sm:text-sm font-bold leading-snug">{skill.name}</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                          isDark ? theme.badge : theme.badgeLight
                        }`}
                      >
                        {skill.category}
                      </span>
                      <span className={`text-[10px] ${isDark ? "text-purple-200/70" : "text-[#4C1D95]/75"}`}>
                        {skill.level}
                      </span>
                    </div>
                  </div>
                  {editMode && (
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill.id)}
                      className="p-1 rounded-lg text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                      title="Remove skill"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className={`mt-2.5 h-1.5 rounded-full overflow-hidden ${isDark ? "bg-white/10" : "bg-fuchsia-100"}`}>
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${theme.bar}`}
                    style={{ width: `${skill.percent || 80}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {editMode && (
            <form onSubmit={handleAddSkill} className={`mt-4 p-3 rounded-2xl grid grid-cols-1 sm:grid-cols-4 gap-2 ${subSurface}`}>
              <input
                value={newSkill.name}
                onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                placeholder="Skill (e.g. TypeScript)"
                className={`${inputCls} sm:col-span-2`}
              />
              <select
                value={newSkill.level}
                onChange={(e) => setNewSkill({ ...newSkill, level: e.target.value })}
                className={inputCls}
              >
                <option value="Expert">Expert</option>
                <option value="Advanced">Advanced</option>
                <option value="Core">Core</option>
              </select>
              <button
                type="submit"
                className={`inline-flex items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold bg-gradient-to-r ${theme.swatch} text-white cursor-pointer`}
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </form>
          )}
        </div>

        {/* EXPERIENCE TIMELINE CARD */}
        <div className={`rounded-3xl p-5 sm:p-6 ${cardSurface}`}>
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <div className={`p-2 rounded-xl bg-gradient-to-br ${theme.swatch} text-white`}>
                <Briefcase className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold">Experience &amp; Leadership</h3>
                <p className={`text-[11px] ${isDark ? "text-purple-200/65" : "text-[#4C1D95]/70"}`}>
                  Internships, campus roles &amp; impact
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {portfolio.experience.map((exp) => (
              <div
                key={exp.id}
                className={`rounded-2xl p-3.5 ${subSurface} border-l-4 ${
                  portfolio.cardTheme === "cyber-midnight"
                    ? "border-l-cyan-400"
                    : portfolio.cardTheme === "champagne-rose"
                    ? "border-l-amber-400"
                    : "border-l-[#EC4899]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-xs sm:text-sm font-bold">{exp.role}</h4>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                          isDark ? theme.badge : theme.badgeLight
                        }`}
                      >
                        {exp.type}
                      </span>
                    </div>
                    <p className={`text-[11px] font-medium mt-0.5 ${isDark ? "text-pink-200/80" : "text-[#7E22CE]"}`}>
                      {exp.company} • {exp.duration}
                    </p>
                  </div>
                  {editMode && (
                    <button
                      type="button"
                      onClick={() => handleRemoveExperience(exp.id)}
                      className="p-1 rounded-lg text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                      title="Remove experience"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <p className={`text-xs mt-2 leading-relaxed ${isDark ? "text-purple-100/80" : "text-[#3B1768]"}`}>
                  {exp.summary}
                </p>
              </div>
            ))}
          </div>

          {editMode && (
            <form onSubmit={handleAddExperience} className={`mt-4 p-3 rounded-2xl grid grid-cols-1 sm:grid-cols-2 gap-2 ${subSurface}`}>
              <input
                value={newExp.role}
                onChange={(e) => setNewExp({ ...newExp, role: e.target.value })}
                placeholder="Role (e.g. SDE Intern)"
                className={inputCls}
              />
              <input
                value={newExp.company}
                onChange={(e) => setNewExp({ ...newExp, company: e.target.value })}
                placeholder="Company / Club"
                className={inputCls}
              />
              <input
                value={newExp.duration}
                onChange={(e) => setNewExp({ ...newExp, duration: e.target.value })}
                placeholder="Duration (e.g. May–Jul 2026)"
                className={inputCls}
              />
              <select
                value={newExp.type}
                onChange={(e) => setNewExp({ ...newExp, type: e.target.value })}
                className={inputCls}
              >
                <option value="Internship">Internship</option>
                <option value="Leadership">Leadership</option>
                <option value="Featured Project">Featured Project</option>
                <option value="Open Source">Open Source</option>
              </select>
              <input
                value={newExp.summary}
                onChange={(e) => setNewExp({ ...newExp, summary: e.target.value })}
                placeholder="Key achievement..."
                className={`${inputCls} sm:col-span-2`}
              />
              <button
                type="submit"
                className={`sm:col-span-2 inline-flex items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold bg-gradient-to-r ${theme.swatch} text-white cursor-pointer`}
              >
                <Plus className="w-3.5 h-3.5" /> Add Experience Card
              </button>
            </form>
          )}
        </div>

        {/* CERTIFICATIONS DESIGNABLE FOIL CARDS */}
        <div className={`rounded-3xl p-5 sm:p-6 ${cardSurface}`}>
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <div className={`p-2 rounded-xl bg-gradient-to-br ${theme.swatch} text-white`}>
                <Award className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold">Certifications &amp; Credentials</h3>
                <p className={`text-[11px] ${isDark ? "text-purple-200/65" : "text-[#4C1D95]/70"}`}>
                  Verified achievements &amp; badges
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {portfolio.certifications.map((cert) => (
              <div
                key={cert.id}
                className={`rounded-2xl p-4 ${subSurface} relative overflow-hidden`}
              >
                <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${theme.swatch}`} />
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      isDark ? theme.badge : theme.badgeLight
                    }`}
                  >
                    <BadgeCheck className="w-3 h-3" /> {cert.date}
                  </span>
                  {editMode && (
                    <button
                      type="button"
                      onClick={() => handleRemoveCert(cert.id)}
                      className="p-1 rounded-lg text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                      title="Remove certification"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <h4 className="text-xs sm:text-sm font-bold mt-2.5 leading-snug">{cert.title}</h4>
                <p className={`text-[11px] mt-1 ${isDark ? "text-purple-200/75" : "text-[#4C1D95]/80"}`}>
                  {cert.issuer}
                </p>
                {cert.credentialId && (
                  <p className={`text-[10px] font-mono mt-2 opacity-70`}>
                    ID: {cert.credentialId}
                  </p>
                )}
              </div>
            ))}
          </div>

          {editMode && (
            <form onSubmit={handleAddCert} className={`mt-4 p-3 rounded-2xl grid grid-cols-1 sm:grid-cols-2 gap-2 ${subSurface}`}>
              <input
                value={newCert.title}
                onChange={(e) => setNewCert({ ...newCert, title: e.target.value })}
                placeholder="Certification Title"
                className={inputCls}
              />
              <input
                value={newCert.issuer}
                onChange={(e) => setNewCert({ ...newCert, issuer: e.target.value })}
                placeholder="Issuing Organization"
                className={inputCls}
              />
              <input
                value={newCert.date}
                onChange={(e) => setNewCert({ ...newCert, date: e.target.value })}
                placeholder="Year (e.g. 2026)"
                className={inputCls}
              />
              <input
                value={newCert.credentialId}
                onChange={(e) => setNewCert({ ...newCert, credentialId: e.target.value })}
                placeholder="Credential ID"
                className={inputCls}
              />
              <button
                type="submit"
                className={`sm:col-span-2 inline-flex items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold bg-gradient-to-r ${theme.swatch} text-white cursor-pointer`}
              >
                <Plus className="w-3.5 h-3.5" /> Add Certification Card
              </button>
            </form>
          )}
        </div>

        {/* CAMPUS HELP CENTER & SHORTCUTS CARD */}
        <div className={`rounded-3xl p-5 sm:p-6 ${cardSurface}`}>
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <div className={`p-2 rounded-xl bg-gradient-to-br ${theme.swatch} text-white`}>
                <Globe className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold">CampusSync Help Center</h3>
                <p className={`text-[11px] ${isDark ? "text-purple-200/65" : "text-[#4C1D95]/70"}`}>
                  Quick answers, peer support &amp; navigation shortcuts
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            {HELP_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx
              return (
                <div key={item.q} className={`rounded-2xl overflow-hidden ${subSurface}`}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left text-xs sm:text-sm font-semibold cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform ${
                        isOpen ? "rotate-180 text-[#EC4899]" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className={`px-3.5 pb-3 text-xs leading-relaxed ${isDark ? "text-purple-100/80" : "text-[#3B1768]"}`}>
                      {item.a}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[
              { label: "AI Notes Studio", to: "/note" },
              { label: "AI Mock Interview", to: "/ai-interview" },
              { label: "20+ LPA Jobs", to: "/jobs" },
              { label: "Lost & Found", to: "/lost-found" },
              { label: "My Profile", to: "/profile" },
              { label: "Contact Support", to: "/contact" },
            ].map((shortcut) => (
              <button
                key={shortcut.to}
                type="button"
                onClick={() => navigate(shortcut.to)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition cursor-pointer ${
                  isDark
                    ? "bg-white/5 hover:bg-white/10 border border-white/10 text-purple-100"
                    : "bg-[#FAF5FF] hover:bg-fuchsia-100 border border-fuchsia-200 text-[#4C1D95]"
                }`}
              >
                <span className="truncate">{shortcut.label}</span>
                <MessageCircle className="w-3 h-3 shrink-0 text-[#EC4899]" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ChatHelpProfile
