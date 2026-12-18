import React from "react"
import { motion } from "framer-motion"
import { MapPin, Brain, Briefcase } from "lucide-react"
import { Link } from "react-router-dom"
import { useTheme } from "../context/ThemeContext"

const features = [
  {
    title: "Report Lost Item",
    desc: "Quickly report lost belongings and reconnect them with their rightful owners across campus.",
    icon: MapPin,
    link: "/lost-found"
  },
  {
    title: "Jobs & Internships",
    desc: "Live job and internship openings with 20+ LPA packages, refreshed automatically every hour.",
    icon: Briefcase,
    link: "/jobs"
  },
  {
    title: "AI Study · Take Notes",
    desc: "Create intelligent notes, organize study material, and enhance learning with AI-powered tools.",
    icon: Brain,
    link: "/note"
  },
  {
    title: "AI Interview Practice",
    desc: "Practice HR and technical interviews with AI, timed rounds, and instant performance insights.",
    icon: Briefcase,
    link: "/ai-interview"
  }
]

const CampusFeatures = () => {
  const { isDark } = useTheme()
  
  return (
    <section className="py-12 sm:py-16 md:py-24 px-4 sm:px-6 max-w-7xl mx-auto">

      {/* HEADER */}
  <motion.div
  initial={{ opacity: 0, y: 40 }}
  whileInView={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.7 }}
  className="relative text-center max-w-3xl mx-auto mb-12 sm:mb-16 md:mb-20"
>
  {/* BACKGROUND GLOW */}
  <div className="absolute inset-0 flex justify-center">
    <div className={`w-60 h-60 sm:w-80 sm:h-80 ${isDark ? "bg-[#EC4899]/20" : "bg-pink-400/15"} blur-[120px] rounded-full`} />
  </div>

  {/* TITLE */}
  <h2 className="relative text-3xl sm:text-4xl md:text-5xl font-bold mb-4 sm:mb-6">
    <span className={isDark ? "text-white" : "text-[#190730]"}>Campus</span>
    <span className={`bg-clip-text text-transparent ${isDark ? "bg-linear-to-r from-[#3B0764] via-[#EC4899] to-[#9333EA]" : "bg-linear-to-r from-[#9333EA] via-[#EC4899] to-[#EC4899]"}`}>
      Loop
    </span>
  </h2>

  {/* DESC */}
  <p className={`relative ${isDark ? "text-purple-200/90" : "text-[#4C1D95]"} text-base sm:text-lg leading-relaxed max-w-2xl mx-auto px-4`}>
    Find lost items, land jobs &amp; internships, and connect with students in real time.
    Your campus utility platform for seamless academic life.
  </p>

  {/* ACCENT LINE */}
  <div className="mt-6 sm:mt-8 flex justify-center">
    <div className="h-0.5 w-20 sm:w-28 bg-linear-to-r from-transparent via-[#EC4899] to-transparent rounded-full" />
  </div>
</motion.div>


      {/* CARDS */}
      <div className="grid gap-6 sm:gap-8 md:gap-10 md:grid-cols-2 lg:grid-cols-4">
        {features.map((f, i) => {
          const Icon = f.icon

          return (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.15, duration: 0.6 }}
              whileHover={{ y: -10, scale: 1.03 }}
              className={`group relative rounded-2xl p-px ${isDark ? "bg-linear-to-br from-[#9333EA]/40 via-[#EC4899]/20 to-transparent" : "bg-linear-to-br from-[#A855F7]/30 via-pink-300/15 to-transparent"}`}
            >
              {/* CARD INNER dsadasdads*/}
              <div className={`h-full rounded-2xl ${isDark ? "bg-[#0E021D]/90" : "bg-white/90"} backdrop-blur-xl ${isDark ? "border-[#EC4899]/10" : "border-pink-300/20"} border p-6 sm:p-8 relative overflow-hidden`}>

                {/* GLOW EFFECT */}
                <div className={`pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition duration-500 ${isDark ? "bg-linear-to-br from-[#9333EA]/10 via-[#EC4899]/10 to-transparent" : "bg-linear-to-br from-[#A855F7]/10 via-pink-300/10 to-transparent"}`} />

                {/* ICON */}
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-linear-to-br from-[#9333EA] to-[#EC4899] flex items-center justify-center mb-5 sm:mb-6 shadow-lg shadow-[#EC4899]/40 group-hover:shadow-[#EC4899]/60 transition">
                  <Icon className="text-white" size={22} />
                </div>

                {/* TITLE */}
                <h3 className={`text-lg sm:text-xl font-semibold ${isDark ? "text-white" : "text-[#190730]"} mb-2 sm:mb-3`}>
                  {f.title}
                </h3>

                {/* DESC */}
                <p className={`${isDark ? "text-gray-300/90" : "text-[#4C1D95]/90"} text-sm sm:text-base mb-5 sm:mb-6 leading-relaxed`}>
                  {f.desc}
                </p>

                {/* CTA sdfsdss*/}
                <Link
                  to={f.link}
                  className={`inline-flex items-center gap-2 ${isDark ? "text-pink-400 hover:text-pink-300" : "text-[#9333EA] hover:text-[#BE185D]"} font-medium group-hover:text-pink-300 transition`}
                >
                  Explore
                  <span className="group-hover:translate-x-1 transition">→</span>
                </Link>
              </div>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}

export default CampusFeatures
