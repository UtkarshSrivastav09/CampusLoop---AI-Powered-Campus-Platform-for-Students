import React from "react"
import { motion } from "framer-motion"
import { MapPin, Clock } from "lucide-react"
import { useTheme } from "../context/ThemeContext"
import ItemImage from "./ItemImage"

const LostItemCard = ({ item }) => {
  const { isDark } = useTheme()

  const cardBg = isDark
    ? "bg-[#190730]/90 border-fuchsia-500/25 hover:border-pink-400/50 hover:shadow-[#EC4899]/10"
    : "bg-white border-fuchsia-200 hover:border-pink-300 hover:shadow-fuchsia-200/40"

  const title = isDark ? "text-white" : "text-[#1E0B36]"
  const text1 = isDark ? "text-purple-200/80" : "text-[#4C1D95]"
  const text2 = isDark ? "text-pink-300/70" : "text-purple-900/60"

  return (
    <motion.div
      whileHover={{ y: -6 }}
      className={`group flex flex-col h-full rounded-2xl overflow-hidden border backdrop-blur-xl shadow-lg transition ${cardBg}`}
    >
      {/* IMAGE */}
      <div className="relative h-52 w-full shrink-0 overflow-hidden">
        <ItemImage
          src={item.image || item.images?.[0]}
          alt={item.title}
          title={item.title}
          category={item.category}
          type={item.type}
          location={item.location}
          description={item.description}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
        />
      </div>

      {/* CONTENT */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h3 className={`font-semibold text-base leading-snug line-clamp-2 break-words min-h-[2.75rem] mb-1.5 ${title}`}>
          {item.title}
        </h3>

        <p className={`text-xs leading-relaxed line-clamp-2 min-h-[2.25rem] mb-3 ${text1}`}>
          {item.description || "Campus lost & found listing."}
        </p>

        <div className={`flex items-center text-xs gap-2 mb-1.5 ${text1}`}>
          <MapPin size={14} className="text-[#EC4899] shrink-0" />
          <span className="truncate">{item.location || "Campus"}</span>
        </div>

        <div className={`flex items-center text-xs gap-2 ${text2}`}>
          <Clock size={14} className="shrink-0" />
          {(item.date || item.createdAt)
            ? new Date(item.date || item.createdAt).toLocaleDateString("en-IN")
            : "-"}
        </div>

        {/* span (not button) so the card can safely sit inside a <Link> */}
        <span className="mt-auto pt-4 block">
          <span className="flex h-9 w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#9333EA] to-[#EC4899] text-xs sm:text-sm font-semibold text-white transition group-hover:opacity-95">
            View Details
          </span>
        </span>
      </div>
    </motion.div>
  )
}

export default LostItemCard
