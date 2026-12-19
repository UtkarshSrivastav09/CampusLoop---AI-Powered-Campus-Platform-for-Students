// components/FloatingActions.jsx
import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Package, Briefcase } from "lucide-react"
import { Link, useLocation } from "react-router-dom"
import { useTheme } from "../context/ThemeContext"

const FloatingActions = () => {
  const { isDark } = useTheme()
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const [prevPath, setPrevPath] = useState(location.pathname)

  if (location.pathname !== prevPath) {
    setPrevPath(location.pathname)
    if (open) setOpen(false)
  }

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end gap-2.5 sm:gap-3">
      
      {/* ACTION BUTTONS */}
      <AnimatePresence>
        {open && (
          <>
            <ActionBtn
              to="/jobs/add"
              label="Post a Job"
              iconEl={<Briefcase size={20} />}
              delay={0.05}
              isDark={isDark}
            />
            <ActionBtn
              to="/lost-found/add"
              label="Post Lost Item"
              iconEl={<Package size={20} />}
              delay={0.1}
              isDark={isDark}
            />
          </>
        )}
      </AnimatePresence>

      {/* MAIN FAB */}
      <motion.button
        onClick={() => setOpen(!open)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className="w-14 h-14 rounded-full bg-gradient-to-br from-[#9333EA] via-[#EC4899] to-[#FF5A5F] text-white shadow-lg shadow-pink-500/40 flex items-center justify-center"
      >
        <motion.div animate={{ rotate: open ? 45 : 0 }}>
          <Plus size={26} />
        </motion.div>
      </motion.button>
    </div>
  )
}

export default FloatingActions


// ✅ Fully Clickable Action Button
const ActionBtn = ({ to, label, iconEl, delay, isDark }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.8 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.8 }}
      transition={{ delay }}
    >
      {/* WHOLE ROW CLICKABLE */}
      <Link
        to={to}
        className="flex items-center gap-3 group"
      >
        {/* Label */}
        <div
          className={`
            px-3 py-1.5 text-sm rounded-lg shadow-md whitespace-nowrap border
            transition
            ${isDark 
              ? "bg-[#190730] border-fuchsia-500/30 text-white group-hover:bg-[#240B47]" 
              : "bg-white border-fuchsia-200 text-[#1E0B36] group-hover:bg-fuchsia-50"}
          `}
        >
          {label}
        </div>

        {/* Icon Circle */}
        <div
          className={`
            w-11 h-11 rounded-full shadow-lg flex items-center justify-center border
            transition
            ${isDark
              ? "bg-[#190730] border-fuchsia-500/30 text-pink-300 group-hover:bg-[#240B47]"
              : "bg-white border-fuchsia-200 text-[#9333EA] group-hover:bg-fuchsia-50"}
          `}
        >
          {iconEl}
        </div>
      </Link>
    </motion.div>
  )
}