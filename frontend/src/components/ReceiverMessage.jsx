import React from "react"
import { useTheme } from "../context/ThemeContext"

const ReceiverMessage = ({ image, message, time, onImageClick }) => {
  const { isDark } = useTheme()

  return (
    <div className="flex w-full justify-start mb-2.5">
      <div
        className={`
          max-w-[78%] sm:max-w-[70%]
          px-4 py-2.5
          rounded-2xl rounded-bl-sm
          border
          flex flex-col gap-1.5
          break-words
          ${
            isDark
              ? "bg-[#240B47] border-fuchsia-500/20 text-purple-50"
              : "bg-[#FAF5FF] border-fuchsia-200 text-[#1E0B36]"
          }
        `}
      >
        {image && (
          <img
            loading="lazy"
            decoding="async"
            src={image}
            alt="received attachment"
            onClick={() => onImageClick?.(image)}
            className="w-52 max-h-64 object-cover rounded-xl cursor-pointer hover:opacity-95 transition"
          />
        )}

        {message && (
          <p className="text-sm sm:text-[15px] leading-relaxed whitespace-pre-wrap">
            {message}
          </p>
        )}

        {time && (
          <span
            className={`text-[10px] self-end ${
              isDark ? "text-purple-300/70" : "text-purple-900/55"
            }`}
          >
            {time}
          </span>
        )}
      </div>
    </div>
  )
}

export default ReceiverMessage
