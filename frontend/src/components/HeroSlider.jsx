import React, { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { useNavigate } from "react-router-dom"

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
    title: "Campus Marketplace",
    subtitle: "Buy, sell, and exchange books and daily-use items with students",
    path: "/market"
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
  const [index, setIndex] = useState(0)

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
      <div className="absolute inset-0 bg-linear-to-r from-slate-950/80 via-blue-950/50 to-transparent" />

      {/* TEXT */}
      <div className="relative z-10 h-full flex items-center px-10 md:px-20">
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-xl"
        >
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">
            {current.title}
          </h1>

          <p className="text-blue-200 text-lg md:text-xl mb-6">
            {current.subtitle}
          </p>

          <button
            onClick={() => navigate(current.path)}
            className="bg-linear-to-r from-blue-500 to-indigo-600 px-6 py-3 rounded-xl text-white font-semibold shadow-lg hover:scale-105 transition"
          >
            Explore Now
          </button>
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
                ? "bg-blue-500 scale-125"
                : "bg-white/40 hover:bg-white/70"
            }`}
          />
        ))}
      </div>
    </div>
  )
}

export default HeroSlider
