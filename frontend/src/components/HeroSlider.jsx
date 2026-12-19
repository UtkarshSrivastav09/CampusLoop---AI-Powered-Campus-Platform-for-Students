import React, { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Link, useNavigate } from "react-router-dom"
import { useSelector } from "react-redux"
import { Search, Sparkles } from "lucide-react"

import image1 from "../assets/LostAndFound.jpg"
import image2 from "../assets/Book.jpg"
import image3 from "../assets/Study.jpg"
import image4 from "../assets/aiImage.jpg"

const slides = [
  {
    image: image1,
    title: "Connect Campus Lost & Found",
    subtitle: "Report, search, and recover lost items across your campus instantly",
    path: "/lost-found"
  },
  {
    image: image2,
    title: "Jobs & Internships 20+ LPA",
    subtitle: "Live openings that refresh themselves — apply in one tap, practice free",
    path: "/jobs"
  },
  {
    image: image3,
    title: "AI Smart Notes",
    subtitle: "Create, organize, and access intelligent study notes anytime",
    path: "/note"
  },
  {
    image: image4,
    title: "AI Mock Interview",
    subtitle: "Practice role-based interviews and get instant AI feedback",
    path: "/ai-interview"
  }
]

const SLIDE_MS = 3000

const HeroSlider = () => {
  const navigate = useNavigate()
  const { userData } = useSelector((state) => state.user)
  const [index, setIndex] = useState(0)
  const [query, setQuery] = useState("")
  const [scope, setScope] = useState("lost")

  const handleSearch = (e) => {
    e.preventDefault()
    const path = scope === "jobs" ? "/jobs" : "/lost-found"
    const q = query.trim()
    navigate(q ? `${path}?q=${encodeURIComponent(q)}` : path)
  }

  // Single stable interval (no recreation per slide). CSS opacity crossfade
  // below is far cheaper than Framer Motion sliding full-screen <img>s
  // every 2s, which caused the jank/hang on lower-end devices.
  // No hover-pause: the mouse usually rests over the hero, which made the
  // slider appear frozen/not sliding fast.
  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState === "hidden") return
      setIndex((prev) => (prev + 1) % slides.length)
    }, SLIDE_MS)

    return () => clearInterval(interval)
  }, [])

  const current = slides[index]

  return (
    <div className="relative w-full min-h-[540px] sm:min-h-[600px] sm:h-[78vh] lg:h-[90vh] overflow-hidden flex items-center">
      {/* MAIN BACKGROUND IMAGES — stacked, GPU opacity crossfade */}
      {slides.map((slide, i) => (
        <img
          key={slide.path}
          src={slide.image}
          alt={slide.title}
          aria-hidden={i !== index}
          loading={i === 0 ? "eager" : "lazy"}
          fetchPriority={i === 0 ? "high" : undefined}
          decoding="async"
          draggable={false}
          className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500 ease-in-out ${
            i === index ? "opacity-100 scale-100" : "opacity-0 pointer-events-none"
          }`}
        />
      ))}

      {/* OVERLAY — keeps background image visible while ensuring readable contrast on mobile & desktop */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0E021D]/90 via-[#190730]/55 to-[#0E021D]/30 sm:bg-gradient-to-r sm:from-[#0E021D]/85 sm:via-[#190730]/50 sm:to-transparent" />

      {/* TEXT */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-10 md:px-16 pt-10 pb-16 sm:py-14">
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="max-w-xl"
        >
          {userData && (
            <div className="mb-3 sm:mb-4 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs sm:text-sm font-medium text-white backdrop-blur">
                Welcome back, {(userData.name || "Student").split(" ")[0]} 👋
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/90 px-3 py-1 text-xs sm:text-sm font-semibold text-emerald-950">
                <Sparkles size={13} /> Free forever
              </span>
            </div>
          )}

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold leading-tight text-white mb-3 sm:mb-4">
            {current.title}
          </h1>

          <p className="text-purple-100/95 text-sm sm:text-lg md:text-xl mb-5 sm:mb-6 leading-relaxed">
            {current.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => navigate(current.path)}
              className="bg-linear-to-r from-[#9333EA] to-[#EC4899] px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl text-sm sm:text-base text-white font-semibold shadow-lg hover:scale-105 transition cursor-pointer"
            >
              Explore Now
            </button>
            <button
              type="button"
              onClick={() => navigate("/lost-found/add")}
              className="rounded-xl border border-white/40 bg-white/10 px-4 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base font-semibold text-white backdrop-blur transition hover:bg-white/20 cursor-pointer"
            >
              + Post Lost Item
            </button>
          </div>

          {/* HOME SEARCH — responsive stacked/row layout for mobile & desktop */}
          <form
            onSubmit={handleSearch}
            className="mt-5 sm:mt-6 flex flex-col sm:flex-row max-w-lg items-stretch sm:items-center gap-2 rounded-2xl bg-white/95 p-2 shadow-xl"
          >
            <select
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              aria-label="Search in"
              className="rounded-xl bg-[#FAF5FF] px-3 py-2 text-xs sm:text-sm font-semibold text-[#3B0764] outline-none"
            >
              <option value="lost">Lost &amp; Found</option>
              <option value="jobs">Jobs &amp; Internships</option>
            </select>
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <div className="relative flex-1 min-w-0">
                <Search size={16} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-purple-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search items, books, location…"
                  aria-label="Search CampusLoop"
                  className="w-full rounded-xl py-2 pl-8 pr-2 text-xs sm:text-sm text-[#240B47] outline-none placeholder:text-purple-400"
                />
              </div>
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-linear-to-r from-[#9333EA] to-[#EC4899] px-4 py-2 text-xs sm:text-sm font-semibold text-white transition hover:scale-105 cursor-pointer"
              >
                Search
              </button>
            </div>
          </form>
        </motion.div>
      </div>

      {/* DOTS */}
      <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-10 flex gap-2.5 sm:gap-3">
        {slides.map((slide, i) => (
          <button
            key={slide.path}
            aria-label={`Go to slide ${i + 1}: ${slide.title}`}
            onClick={() => setIndex(i)}
            className={`w-3 h-3 rounded-full transition ${
              i === index
                ? "bg-[#EC4899] scale-125"
                : "bg-white/40 hover:bg-white/70"
            }`}
          />
        ))}
      </div>
    </div>
  )
}

export default HeroSlider
