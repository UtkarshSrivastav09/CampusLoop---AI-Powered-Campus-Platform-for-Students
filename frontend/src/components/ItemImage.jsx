import React, { useState } from "react"
import { useTheme } from "../context/ThemeContext"

const COVER_PALETTES = {
  lost: { c1: "#be123c", c2: "#190730" },
  found: { c1: "#9333EA", c2: "#190730" },
  claimed: { c1: "#0f766e", c2: "#190730" },
}

const parseSvgCardMeta = (svgDataUrl) => {
  try {
    const raw = decodeURIComponent(svgDataUrl.replace(/^data:image\/svg\+xml[^,]*,/, ""))
    const texts = [...raw.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/g)].map((m) =>
      m[1].trim()
    )
    const stops = [...raw.matchAll(/stop-color="([^"]+)"/g)].map((m) => m[1])
    return {
      badge: texts[0] || "",
      title: texts[1] || "",
      subtitle: texts[2] || "",
      c1: stops[0] || "",
      c2: stops[1] || "",
    }
  } catch {
    return null
  }
}

/**
 * ItemImage — renders uploaded photos full-bleed with object-cover; for
 * seeded SVG card images or items without a photo, renders a full-bleed
 * responsive cover card that fills 100% of the card slot and wraps text
 * cleanly so words are never clipped and there are no half-empty bars.
 */
const ItemImage = ({
  src,
  alt = "",
  title = "",
  category = "",
  type = "",
  location = "",
  description = "",
  hasTopOverlay = false,
  className = "",
}) => {
  const { isDark } = useTheme()
  const cleanSrc = typeof src === "string" ? src.trim() : ""
  const [failedSrc, setFailedSrc] = useState(null)

  const isSvgCard = cleanSrc.startsWith("data:image/svg+xml")
  const hasRealPhoto = Boolean(cleanSrc) && !isSvgCard && failedSrc !== cleanSrc

  if (hasRealPhoto) {
    return (
      <img
        loading="lazy"
        decoding="async"
        draggable={false}
        src={cleanSrc}
        alt={alt || title || "item"}
        onError={() => setFailedSrc(cleanSrc)}
        className={className}
      />
    )
  }

  const svgMeta = isSvgCard ? parseSvgCardMeta(cleanSrc) : null
  const normalizedType = (type || "lost").toLowerCase()
  const defaultColors =
    COVER_PALETTES[normalizedType] ||
    (isDark ? COVER_PALETTES.lost : COVER_PALETTES.found)

  const c1 = svgMeta?.c1 || defaultColors.c1
  const c2 = svgMeta?.c2 || defaultColors.c2

  const badgeText =
    svgMeta?.badge ||
    (normalizedType === "found"
      ? "FOUND ITEM"
      : normalizedType === "claimed"
      ? "CLAIMED"
      : "LOST ITEM")

  const displayName = (svgMeta?.title || title || alt || "Campus Item").trim()
  const subLine = (
    svgMeta?.subtitle ||
    location ||
    (category ? category.replace("_", " ") : "") ||
    description ||
    "Campus Listing"
  ).trim()

  const containerClasses = className
    .replace(/\bobject-\S+/g, "")
    .replace(/\bgroup-hover:scale-\S+/g, "")
    .trim()
  const posClass = /\b(absolute|fixed|sticky|relative)\b/.test(containerClasses)
    ? ""
    : "relative"

  return (
    <div
      role="img"
      aria-label={displayName}
      style={{
        background: `linear-gradient(135deg, ${c1} 0%, ${c2} 100%)`,
      }}
      className={`${containerClasses} ${posClass} flex flex-col justify-between p-4 sm:p-5 ${
        hasTopOverlay ? "pt-11 sm:pt-11" : ""
      } text-left text-white select-none overflow-hidden`}
    >
      {/* Decorative circles */}
      <div className="pointer-events-none absolute -top-12 -right-10 w-40 h-40 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute -bottom-14 -left-10 w-36 h-36 rounded-full bg-white/5" />

      {/* Top badge */}
      <div className="relative">
        <span className="inline-block px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-[10px] font-bold tracking-wider uppercase text-white">
          {badgeText}
        </span>
      </div>

      {/* Main title & subtitle — wraps cleanly inside full card width */}
      <div className="relative my-auto py-1.5 space-y-1">
        <p className="font-bold text-base sm:text-lg leading-snug text-white break-words line-clamp-2">
          {displayName}
        </p>
        <p className="text-xs sm:text-sm text-white/80 break-words line-clamp-1 capitalize">
          {subLine}
        </p>
      </div>

      {/* Footer */}
      <p className="relative text-[11px] font-medium text-white/70 pr-10">
        CampusLoop Verified Listing
      </p>
    </div>
  )
}

export default ItemImage
