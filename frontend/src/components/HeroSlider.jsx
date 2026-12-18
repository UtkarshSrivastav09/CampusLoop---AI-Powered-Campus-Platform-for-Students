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
    <div className="relative w-full lg:h-screen h-[70vh] overflow-hidden">
      {/* SLIDES — stacked, crossfaded with opacity only */}
      {slides.map((slide, i) => (
        <img
          key={slide.path}
          src={slide.image}
          alt=""
          aria-hidden={i !== index}
          loading={i === 0 ? "eager" : "lazy"}
          fetchPriority={i === 0 ? "high" : undefined}
          decoding="async"
          draggable={false}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ease-in-out ${
            i === index ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        />
      ))}

      {/* OVERLAY */}
      <div className="absolute inset-0 bg-linear-to-r from-[#0E021D]/80 via-[#190730]/50 to-transparent" />

      {/* TEXT */}
      <div className="relative z-10 h-full flex items-center px-10 md:px-20">
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-xl"
        >
          {userData && (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white/15 px-3 py-1 text-sm font-medium text-white backdrop-blur">
                Welcome back, {(userData.name || "Student").split(" ")[0]} 👋
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/90 px-3 py-1 text-sm font-semibold text-emerald-950">
                <Sparkles size={14} /> Free forever
              </span>
            </div>
          )}

          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">
            {current.title}
          </h1>

          <p className="text-purple-200 text-lg md:text-xl mb-6">
            {current.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => navigate(current.path)}
              className="bg-linear-to-r from-[#9333EA] to-[#EC4899] px-6 py-3 rounded-xl text-white font-semibold shadow-lg hover:scale-105 transition"
            >
              Explore Now
            </button>
            <button
              onClick={() => navigate("/lost-found/add")}
              className="rounded-xl border border-white/40 bg-white/10 px-6 py-3 font-semibold text-white backdrop-blur transition hover:bg-white/20"
            >
              + Post Lost Item
            </button>
          </div>

          {/* HOME SEARCH — lands on the listing page pre-filtered via ?q= */}
          <form
            onSubmit={handleSearch}
            className="mt-6 flex max-w-lg items-center gap-2 rounded-2xl bg-white/95 p-2 shadow-xl"
          >
            <select
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              aria-label="Search in"
              className="hidden rounded-xl bg-[#FAF5FF] px-2 py-2 text-sm font-medium text-[#3B0764] outline-none sm:block"
            >
              <option value="lost">Lost & Found</option>
              <option value="jobs">Jobs &amp; Internships</option>
            </select>
            <div className="relative flex-1">
              <Search size={16} className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-purple-300" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search items, books, location…"
                aria-label="Search CampusLoop"
                className="w-full rounded-xl py-2 pl-8 pr-2 text-sm text-[#240B47] outline-none placeholder:text-purple-300"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-linear-to-r from-[#9333EA] to-[#EC4899] px-4 py-2 text-sm font-semibold text-white transition hover:scale-105"
            >
              Search
            </button>
          </form>
        </motion.div>
      </div>

      {/* DOTS */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3">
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
