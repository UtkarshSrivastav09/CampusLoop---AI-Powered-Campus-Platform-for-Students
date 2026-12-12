import React, { useId } from "react"
import { useTheme } from "../context/ThemeContext"

/**
 * CampusLoop logo
 * Mark: an open loop (the campus community, always connected) around a
 * graduation cap, with a cyan node where the loop opens — students joining in.
 */
export const LogoMark = ({ size = 40, className = "" }) => {
  const rawId = useId().replace(/[^a-zA-Z0-9]/g, "")
  const gradId = `campusloop-grad-${rawId}`

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      role="img"
      aria-label="CampusLoop logo"
      className={`shrink-0 drop-shadow-[0_6px_16px_rgba(37,99,235,0.35)] ${className}`}
    >
      <defs>
        <linearGradient id={gradId} x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2563EB" />
          <stop offset="0.55" stopColor="#4F46E5" />
          <stop offset="1" stopColor="#9333EA" />
        </linearGradient>
      </defs>

      {/* tile */}
      <rect x="1.5" y="1.5" width="45" height="45" rx="13" fill={`url(#${gradId})`} />
      <ellipse cx="16" cy="9" rx="18" ry="9" fill="#FFFFFF" opacity="0.16" />

      {/* the loop */}
      <path
        d="M31.4 15.2 A11.5 11.5 0 1 0 30.6 33.4"
        stroke="#FFFFFF"
        strokeWidth="4.2"
        strokeLinecap="round"
      />

      {/* graduation cap */}
      <polygon points="24,18.5 30.5,21.5 24,24.5 17.5,21.5" fill="#FFFFFF" />
      <path
        d="M20.2 23.4 V27.2 C20.2 29 21.9 30.4 24 30.4 C26.1 30.4 27.8 29 27.8 27.2 V23.4"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <line x1="30.5" y1="21.5" x2="30.5" y2="26" stroke="#67E8F9" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="30.5" cy="27.6" r="1.5" fill="#67E8F9" />

      {/* joining node */}
      <circle cx="34" cy="13" r="2.5" fill="#22D3EE" stroke="#FFFFFF" strokeWidth="1.4" />
    </svg>
  )
}

const Logo = ({
  markSize = 40,
  textClassName = "text-lg md:text-xl",
  showTagline = false,
  tone = "auto", // "auto" follows theme, "light" forces white text (dark panels)
  className = "",
}) => {
  const { isDark } = useTheme()
  const mainColor =
    tone === "light" || isDark ? "text-white" : "text-slate-800"

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark size={markSize} />
      <span className="leading-none">
        <span className={`block font-extrabold tracking-tight ${textClassName}`}>
          <span className={mainColor}>Campus</span>
          <span className="bg-linear-to-r from-blue-500 via-indigo-400 to-violet-500 bg-clip-text text-transparent">
            Loop
          </span>
        </span>
        {showTagline && (
          <span
            className={`mt-1 block text-[9px] font-semibold uppercase tracking-[0.24em] ${
              tone === "light" || isDark ? "text-blue-300/80" : "text-slate-500"
            }`}
          >
            Learn · Trade · Connect
          </span>
        )}
      </span>
    </span>
  )
}

export default Logo
