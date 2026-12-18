import React from "react"
import { Trash2 } from "lucide-react"

const SenderMessage = ({ image, message, time, onDelete, onImageClick }) => {
  return (
    <div className="group flex w-full justify-end mb-2.5 items-end gap-1.5">
      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          title="Delete message"
          className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1.5 rounded-full text-purple-300/70 hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      )}

      <div
        className="
          max-w-[78%] sm:max-w-[70%]
          bg-gradient-to-br from-[#9333EA] to-[#EC4899]
          text-white
          px-4 py-2.5
          rounded-2xl rounded-br-sm
          shadow-md shadow-pink-500/15
          flex flex-col gap-1.5
          break-words
        "
      >
        {image && (
          <img
            loading="lazy"
            decoding="async"
            src={image}
            alt="sent attachment"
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
          <span className="text-[10px] text-white/75 self-end">
            {time}
          </span>
        )}
      </div>
    </div>
  )
}

export default SenderMessage
