import React from "react"
import { motion } from "framer-motion"
import { MapPin, Clock } from "lucide-react"
import { useTheme } from "../context/ThemeContext"
import ItemImage from "./ItemImage"

const LostItemCard = ({ item }) => {
  const { isDark } = useTheme()

  const cardBg = isDark
    ? "bg-slate-950/80 border-blue-500/20 hover:shadow-blue-500/10"
    : "bg-white border-slate-200 hover:shadow-slate-300/40"

  const title = isDark ? "text-white" : "text-slate-800"
  const text1 = isDark ? "text-blue-200/80" : "text-slate-600"
  const text2 = isDark ? "text-blue-300/60" : "text-slate-500"

  return (
    <motion.div
      whileHover={{ y: -6 }}
      className={`group h-full rounded-2xl overflow-hidden border backdrop-blur-xl shadow-lg transition ${cardBg}`}
    >
      {/* IMAGE */}
      <div className="h-52 w-full shrink-0 overflow-hidden">
        <ItemImage
          src={item.image || item.images?.[0]}
          alt={item.title}
          title={item.title}
          category={item.category}
          type={item.type}
          description={item.description}
          className="w-full h-full object-cover hover:scale-105 transition duration-500"
        />
      </div>

      {/* CONTENT */}
      <div className="p-4">
        <h3 className={`font-semibold text-lg mb-2 ${title}`}>
          {item.title}
        </h3>

        <div className={`flex items-center text-sm gap-2 mb-1 ${text1}`}>
          <MapPin size={14} className="text-blue-400" />
          {item.location}
        </div>

        <div className={`flex items-center text-xs gap-2 ${text2}`}>
          <Clock size={14} />
          {(item.date || item.createdAt)
            ? new Date(item.date || item.createdAt).toLocaleDateString("en-IN")
            : "-"}
        </div>

        {/* span (not button) so the card can safely sit inside a <Link> */}
        <span className="mt-4 block w-full rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600 py-2 text-center text-sm font-medium text-white transition group-hover:scale-[1.02]">
          View Details
        </span>
      </div>
    </motion.div>
  )
}

export default LostItemCard