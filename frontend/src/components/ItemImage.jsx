import React, { useEffect, useState } from "react"
import lostAndFoundImg from "../assets/LostAndFound.jpg"
import studyImg from "../assets/Study.jpg"
import bookImg from "../assets/Book.jpg"
import authBgImg from "../assets/auth-bg.jpg"
import aiImg from "../assets/aiImage.jpg"
import img1 from "../assets/img1.png"

/**
 * ItemImage — always shows a real photo.
 * Uses the item's own image first; if it is missing or fails to load,
 * falls back to a category-matched real/AI image from the project assets
 * so no card on Lost & Found / Marketplace ever renders blank.
 */

const POOL = [lostAndFoundImg, studyImg, bookImg, authBgImg, aiImg, img1]

const hashSeed = (text = "") => {
  let h = 0
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0
  return h
}

export const getFallbackImage = ({ title = "", category = "", type = "", description = "" } = {}) => {
  const text = `${title} ${category} ${type} ${description}`.toLowerCase()

  if (/(book|textbook|note|study|exam|novel|pdf)/.test(text)) return bookImg
  if (/(electronic|mobile|phone|laptop|charger|earbud|headphone|keyboard|mouse|camera|watch)/.test(text)) return aiImg
  if (/(lost|found|keys|wallet|bag|document)/.test(text)) return lostAndFoundImg
  if (/(clothing|cloth|shirt|shoe|dress)/.test(text)) return authBgImg
  if (/(furniture|desk|chair|table)/.test(text)) return studyImg

  // deterministic pick from the real-photo pool so cards look varied
  return POOL[hashSeed(`${title}-${category}`) % POOL.length]
}

const ItemImage = ({ src, alt = "", title = "", category = "", type = "", description = "", className = "", seed = "" }) => {
  const fallback = getFallbackImage({ title: title || seed, category, type, description })
  const cleanSrc = typeof src === "string" ? src.trim() : ""
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [src])

  const shownSrc = !cleanSrc || failed ? fallback : cleanSrc

  return (
    <img
      loading="lazy"
      decoding="async"
      draggable={false}
      src={shownSrc}
      alt={alt || title || "item"}
      onError={() => {
        if (shownSrc !== fallback) setFailed(true)
      }}
      className={className}
    />
  )
}

export default ItemImage
