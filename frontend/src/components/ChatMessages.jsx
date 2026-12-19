import React, { useState, useRef, useEffect, useMemo } from "react"
import { useDispatch, useSelector } from "react-redux"
import {
  MessageCircle,
  ArrowLeft,
  Image,
  Smile,
  Send,
  Search,
  X,
  Info,
  HelpCircle,
  Mail,
  Phone,
  Loader2,
} from "lucide-react"
import EmojiPicker from "emoji-picker-react"
import axios from "axios"
import toast from "react-hot-toast"
import { serverUrl } from "../main"
import {
  appendMessage,
  removeMessage,
  setMessages,
  setSelectedUser,
} from "../redux/messageSlice"
import { fetchMessages, fetchConversationUsers } from "../servers/api"
import SenderMessage from "./SenderMessage"
import ReceiverMessage from "./ReceiverMessage"
import { useTheme } from "../context/ThemeContext"
import { useSocket } from "../context/SocketContext"

const QUICK_REPLIES = [
  "Hi! Is this still available?",
  "Where on campus can we meet?",
  "Can you share more details?",
  "Thanks, got it!",
]

const formatDateLabel = (dateValue) => {
  if (!dateValue) return ""
  const d = new Date(dateValue)
  const today = new Date()
  const yesterday = new Date(Date.now() - 86400000)

  if (d.toDateString() === today.toDateString()) return "Today"
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday"
  return d.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

const ChatMessages = ({ onOpenHelp }) => {
  const dispatch = useDispatch()
  const { isDark } = useTheme()

  const { userData } = useSelector((state) => state.user)
  const { selectedUser, messages = [], onlineUsers = [] } = useSelector(
    (state) => state.message
  )
  const socket = useSocket()

  const [input, setInput] = useState("")
  const [showPicker, setShowPicker] = useState(false)
  const [frontendImage, setFrontendImage] = useState(null)
  const [backendImage, setBackendImage] = useState(null)
  const [sending, setSending] = useState(false)
  const [isRemoteTyping, setIsRemoteTyping] = useState(false)
  const [showSearch, setShowSearch] = useState(false)
  const [msgSearch, setMsgSearch] = useState("")
  const [showInfo, setShowInfo] = useState(false)
  const [lightboxImage, setLightboxImage] = useState(null)

  const imageRef = useRef(null)
  const endRef = useRef(null)
  const messagesContainerRef = useRef(null)
  const typingTimeoutRef = useRef(null)

  const firstLetter = selectedUser?.name?.charAt(0)?.toUpperCase() || "U"
  const isOnline = onlineUsers?.some(
    (id) => String(id) === String(selectedUser?._id)
  )

  useEffect(() => {
    if (!selectedUser?._id) {
      dispatch(setMessages([]))
      return
    }
    fetchMessages(selectedUser._id, dispatch)
  }, [selectedUser?._id, dispatch])

  // Clean up object URL previews when replaced or unmounted
  useEffect(() => {
    return () => {
      if (frontendImage) {
        URL.revokeObjectURL(frontendImage)
      }
    }
  }, [frontendImage])

  /* ================= SOCKET EVENTS ================= */
  useEffect(() => {
    if (!socket || !selectedUser?._id) return

    const selectedUserId = String(selectedUser._id)
    const currentUserId = String(userData?._id || "")

    const handleNewMessage = (newMessage) => {
      const senderId = String(newMessage?.sender?._id || newMessage?.sender || "")
      const receiverId = String(newMessage?.receiver?._id || newMessage?.receiver || "")

      if (
        (senderId === selectedUserId || receiverId === selectedUserId) &&
        (senderId === currentUserId || receiverId === currentUserId)
      ) {
        dispatch(appendMessage(newMessage))
        if (senderId === selectedUserId) {
          setIsRemoteTyping(false)
        }
      }
    }

    const handleMessageDeleted = ({ messageId } = {}) => {
      if (messageId) dispatch(removeMessage(messageId))
    }

    const handleUserTyping = ({ senderId, isTyping } = {}) => {
      if (String(senderId) === selectedUserId) {
        setIsRemoteTyping(Boolean(isTyping))
      }
    }

    socket.on("newMessage", handleNewMessage)
    socket.on("messageDeleted", handleMessageDeleted)
    socket.on("userTyping", handleUserTyping)

    return () => {
      socket.off("newMessage", handleNewMessage)
      socket.off("messageDeleted", handleMessageDeleted)
      socket.off("userTyping", handleUserTyping)
      setIsRemoteTyping(false)
    }
  }, [socket, selectedUser?._id, userData?._id, dispatch])

  /* ================= AUTO SCROLL TO BOTTOM ================= */
  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight
    }
  }, [messages, isRemoteTyping])

  /* ================= TYPING INDICATOR EMITTER ================= */
  const emitTyping = (typingState) => {
    if (!socket || !selectedUser?._id) return
    socket.emit("typing", {
      receiverId: selectedUser._id,
      isTyping: typingState,
    })
  }

  const handleInputChange = (value) => {
    setInput(value)
    emitTyping(Boolean(value.trim()))

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
    if (value.trim()) {
      typingTimeoutRef.current = setTimeout(() => {
        emitTyping(false)
      }, 1600)
    }
  }

  /* ================= IMAGE ================= */
  const handleImage = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file")
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error("Image size must be less than 10MB")
      return
    }

    try {
      const objectUrl = URL.createObjectURL(file)
      setFrontendImage(objectUrl)
      setBackendImage(file)
    } catch (error) {
      console.error("Error creating image preview:", error)
      toast.error("Failed to create image preview")
    }
  }

  /* ================= SEND MESSAGE ================= */
  const sendMessageTextOrImage = async (textOverride = null) => {
    if (sending || !selectedUser?._id) return
    const textToSend = (textOverride !== null ? textOverride : input).trim()
    if (!backendImage && !textToSend) return

    try {
      setSending(true)
      emitTyping(false)
      const formData = new FormData()
      if (textToSend) formData.append("message", textToSend)
      if (backendImage) formData.append("image", backendImage)

      const res = await axios.post(
        `${serverUrl}/api/message/send/${selectedUser._id}`,
        formData,
        { withCredentials: true }
      )

      const newMessage = res?.data
      if (newMessage?._id) {
        dispatch(appendMessage(newMessage))
        fetchConversationUsers(dispatch)
      }

      if (textOverride === null) setInput("")
      setFrontendImage(null)
      setBackendImage(null)
      setShowPicker(false)
      if (imageRef.current) imageRef.current.value = ""
    } catch (err) {
      console.error("Send message error:", err?.response?.data || err.message)
      toast.error(err?.response?.data?.msg || "Failed to send message")
    } finally {
      setSending(false)
    }
  }

  const handleSendMessage = (e) => {
    e.preventDefault()
    sendMessageTextOrImage()
  }

  const handleDeleteMessage = async (messageId) => {
    try {
      await axios.delete(`${serverUrl}/api/message/${messageId}`, {
        withCredentials: true,
      })
      dispatch(removeMessage(messageId))
      fetchConversationUsers(dispatch)
    } catch (err) {
      toast.error(err?.response?.data?.msg || "Could not delete message")
    }
  }

  const onEmojiClick = (emojiData) => {
    handleInputChange(input + (emojiData?.emoji ?? ""))
  }

  const formatMessageTime = (dateValue) => {
    if (!dateValue) return ""
    return new Date(dateValue).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const visibleMessages = useMemo(() => {
    const q = msgSearch.trim().toLowerCase()
    if (!q) return messages
    return messages.filter((m) => (m?.message || "").toLowerCase().includes(q))
  }, [messages, msgSearch])

  return (
    <>
      <div
        className={`w-full h-full flex flex-col overflow-hidden ${
          isDark ? "bg-[#0E021D]" : "bg-white"
        }`}
      >
        {selectedUser ? (
          <>
            {/* ================= HEADER ================= */}
            <div className="shrink-0 bg-gradient-to-r from-[#9333EA] via-[#EC4899] to-[#FF5A5F] px-3 sm:px-5 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => dispatch(setSelectedUser(null))}
                  className="lg:hidden text-white hover:bg-white/15 p-2 rounded-xl cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>

                <div className="relative shrink-0">
                  {selectedUser.profileImage ? (
                    <img
                      loading="lazy"
                      decoding="async"
                      src={selectedUser.profileImage}
                      alt={selectedUser.name}
                      className="w-10 h-10 rounded-full object-cover border-2 border-white"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#9333EA] font-bold border-2 border-white">
                      {firstLetter}
                    </div>
                  )}
                  {isOnline && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-white rounded-full" />
                  )}
                </div>

                <div className="min-w-0">
                  <p className="font-semibold text-white truncate">
                    {selectedUser.name}
                  </p>
                  <p className="text-xs text-white/85">
                    {isRemoteTyping
                      ? "Typing..."
                      : isOnline
                      ? "Online now"
                      : "Offline"}
                  </p>
                </div>
              </div>

              {/* HEADER ACTIONS */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setShowSearch((prev) => !prev)
                    setMsgSearch("")
                  }}
                  title="Search messages"
                  className="p-2 rounded-xl text-white/90 hover:bg-white/15 transition cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                </button>

                {onOpenHelp && (
                  <button
                    type="button"
                    onClick={onOpenHelp}
                    title="Help & My Designable Profile"
                    className="p-2 rounded-xl text-white/90 hover:bg-white/15 transition cursor-pointer"
                  >
                    <HelpCircle className="w-4 h-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowInfo((prev) => !prev)}
                  title="Contact info"
                  className="p-2 rounded-xl text-white/90 hover:bg-white/15 transition cursor-pointer"
                >
                  <Info className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* OPTIONAL IN-CHAT SEARCH BAR */}
            {showSearch && (
              <div
                className={`px-4 py-2 border-b flex items-center gap-2 ${
                  isDark
                    ? "bg-[#190730] border-fuchsia-500/20"
                    : "bg-[#FAF5FF] border-fuchsia-200"
                }`}
              >
                <Search className="w-4 h-4 text-[#EC4899]" />
                <input
                  type="text"
                  value={msgSearch}
                  onChange={(e) => setMsgSearch(e.target.value)}
                  placeholder="Search inside this conversation..."
                  className={`flex-1 bg-transparent text-xs sm:text-sm outline-none ${
                    isDark ? "text-white placeholder:text-purple-300/50" : "text-[#1E0B36]"
                  }`}
                />
                {msgSearch && (
                  <button
                    type="button"
                    onClick={() => setMsgSearch("")}
                    className="text-purple-300 hover:text-[#EC4899] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}

            {/* OPTIONAL CONTACT INFO BAR */}
            {showInfo && (
              <div
                className={`px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2 text-xs ${
                  isDark
                    ? "bg-[#190730]/80 border-fuchsia-500/20 text-purple-200"
                    : "bg-[#FAF5FF] border-fuchsia-200 text-[#4C1D95]"
                }`}
              >
                <div className="flex flex-wrap items-center gap-4">
                  {selectedUser.email && (
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-[#EC4899]" />
                      {selectedUser.email}
                    </span>
                  )}
                  {selectedUser.phone && (
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#EC4899]" />
                      {selectedUser.phone}
                    </span>
                  )}
                  {!selectedUser.email && !selectedUser.phone && (
                    <span>CampusLoop Student</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setShowInfo(false)}
                  className="hover:text-[#EC4899] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* ================= MESSAGES ================= */}
            <div
              ref={messagesContainerRef}
              className={`flex-1 overflow-y-auto p-3 sm:p-5 space-y-2 ${
                isDark
                  ? "bg-gradient-to-b from-[#0E021D] via-[#16062E] to-[#0E021D]"
                  : "bg-gradient-to-b from-[#FDF7FF] to-white"
              }`}
            >
              {visibleMessages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-8 space-y-4">
                  <div
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                      isDark
                        ? "bg-[#190730] text-pink-300 border border-fuchsia-500/25"
                        : "bg-pink-50 text-[#EC4899] border border-fuchsia-200"
                    }`}
                  >
                    <MessageCircle className="w-7 h-7" />
                  </div>
                  <div>
                    <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-[#1E0B36]"}`}>
                      {msgSearch ? "No matching messages" : `Say hello to ${selectedUser.name}!`}
                    </p>
                    <p className={`text-xs mt-1 ${isDark ? "text-purple-200/70" : "text-[#4C1D95]/70"}`}>
                      {msgSearch
                        ? "Try a different keyword"
                        : "Tap a quick reply below or type your message"}
                    </p>
                  </div>

                  {!msgSearch && (
                    <div className="flex flex-wrap justify-center gap-2 max-w-md pt-1">
                      {QUICK_REPLIES.map((qr) => (
                        <button
                          key={qr}
                          type="button"
                          onClick={() => sendMessageTextOrImage(qr)}
                          className={`text-xs px-3 py-1.5 rounded-full border transition cursor-pointer ${
                            isDark
                              ? "bg-[#190730] border-fuchsia-500/25 text-purple-100 hover:border-pink-400"
                              : "bg-white border-fuchsia-200 text-[#4C1D95] hover:bg-pink-50"
                          }`}
                        >
                          {qr}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                visibleMessages.map((msg, idx) => {
                  const isSender =
                    String(msg?.sender?._id || msg?.sender) === String(userData?._id)
                  const currDate = formatDateLabel(msg?.createdAt)
                  const prevDate =
                    idx > 0 ? formatDateLabel(visibleMessages[idx - 1]?.createdAt) : ""
                  const showDateHeader = currDate && currDate !== prevDate

                  return (
                    <React.Fragment key={msg?._id || idx}>
                      {showDateHeader && (
                        <div className="flex justify-center my-3">
                          <span
                            className={`px-3 py-1 rounded-full text-[11px] font-medium border ${
                              isDark
                                ? "bg-[#190730] border-fuchsia-500/20 text-purple-200/80"
                                : "bg-[#FAF5FF] border-fuchsia-200 text-[#4C1D95]"
                            }`}
                          >
                            {currDate}
                          </span>
                        </div>
                      )}

                      {isSender ? (
                        <SenderMessage
                          image={msg?.image}
                          message={msg?.message}
                          time={formatMessageTime(msg?.createdAt)}
                          onDelete={() => handleDeleteMessage(msg._id)}
                          onImageClick={(img) => setLightboxImage(img)}
                        />
                      ) : (
                        <ReceiverMessage
                          image={msg?.image}
                          message={msg?.message}
                          time={formatMessageTime(msg?.createdAt)}
                          onImageClick={(img) => setLightboxImage(img)}
                        />
                      )}
                    </React.Fragment>
                  )
                })
              )}

              {isRemoteTyping && (
                <div className="flex items-center gap-2 pt-1">
                  <div
                    className={`px-3.5 py-2 rounded-2xl border text-xs flex items-center gap-1.5 ${
                      isDark
                        ? "bg-[#240B47] border-fuchsia-500/20 text-pink-200"
                        : "bg-[#FAF5FF] border-fuchsia-200 text-[#4C1D95]"
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#EC4899] animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#EC4899] animate-bounce [animation-delay:0.15s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#EC4899] animate-bounce [animation-delay:0.3s]" />
                  </div>
                </div>
              )}

              <div ref={endRef} />
            </div>

            {/* ================= INPUT ================= */}
            <div
              className={`shrink-0 p-2.5 sm:p-3 border-t ${
                isDark
                  ? "bg-[#140529] border-fuchsia-500/20"
                  : "bg-white border-fuchsia-200"
              }`}
            >
              <div className="relative">
                {showPicker && (
                  <div className="absolute bottom-14 left-0 z-30">
                    <EmojiPicker
                      width={300}
                      height={380}
                      onEmojiClick={onEmojiClick}
                      theme={isDark ? "dark" : "light"}
                    />
                  </div>
                )}

                {frontendImage && (
                  <div className="mb-2.5 relative inline-block">
                    <img
                      loading="lazy"
                      decoding="async"
                      src={frontendImage}
                      alt="preview"
                      className="w-28 h-28 rounded-xl object-cover border-2 border-[#EC4899]"
                    />

                    <button
                      type="button"
                      onClick={() => {
                        setFrontendImage(null)
                        setBackendImage(null)
                        if (imageRef.current) imageRef.current.value = ""
                      }}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-rose-500 text-white rounded-full flex items-center justify-center shadow cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowPicker((prev) => !prev)}
                    className={`p-2 rounded-xl transition cursor-pointer ${
                      isDark
                        ? "hover:bg-[#EC4899]/20 text-pink-300"
                        : "hover:bg-fuchsia-100 text-[#9333EA]"
                    }`}
                  >
                    <Smile className="w-5 h-5" />
                  </button>

                  <input
                    type="file"
                    hidden
                    ref={imageRef}
                    accept="image/*"
                    onChange={handleImage}
                  />

                  <button
                    type="button"
                    onClick={() => imageRef.current?.click()}
                    className={`p-2 rounded-xl transition cursor-pointer ${
                      isDark
                        ? "hover:bg-[#EC4899]/20 text-pink-300"
                        : "hover:bg-fuchsia-100 text-[#9333EA]"
                    }`}
                  >
                    <Image className="w-5 h-5" />
                  </button>

                  <input
                    type="text"
                    value={input}
                    onChange={(e) => handleInputChange(e.target.value)}
                    placeholder={`Message ${selectedUser.name?.split(" ")[0] || ""}...`}
                    className={`flex-1 px-3.5 py-2.5 rounded-xl text-sm outline-none border transition ${
                      isDark
                        ? "bg-[#190730] border-fuchsia-500/25 text-white placeholder:text-purple-300/45 focus:border-[#EC4899]"
                        : "bg-[#FAF5FF] border-fuchsia-200 text-[#1E0B36] placeholder:text-purple-400 focus:border-[#EC4899]"
                    }`}
                  />

                  <button
                    type="submit"
                    disabled={sending || (!input.trim() && !backendImage)}
                    className="px-4 py-2.5 bg-gradient-to-r from-[#9333EA] to-[#EC4899] text-white rounded-xl flex items-center gap-1.5 font-medium text-sm hover:opacity-95 transition disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {sending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                    <span className="hidden sm:inline">Send</span>
                  </button>
                </form>
              </div>
            </div>
          </>
        ) : (
          /* NO USER SELECTED */
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <div
              className={`w-20 h-20 rounded-2xl flex items-center justify-center mb-4 border ${
                isDark
                  ? "bg-[#190730] border-fuchsia-500/25 text-pink-300"
                  : "bg-[#FAF5FF] border-fuchsia-200 text-[#EC4899]"
              }`}
            >
              <MessageCircle className="w-9 h-9" />
            </div>

            <h3
              className={`text-lg sm:text-xl font-semibold mb-2 ${
                isDark ? "text-white" : "text-[#1E0B36]"
              }`}
            >
              Select a conversation
            </h3>

            <p
              className={`text-xs sm:text-sm max-w-sm ${
                isDark ? "text-purple-200/75" : "text-[#4C1D95]/75"
              }`}
            >
              Choose a student from the left sidebar or switch to All Users to start a live chat
            </p>
          </div>
        )}
      </div>

      {/* IMAGE LIGHTBOX */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={lightboxImage}
            alt="Full preview"
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[85vh] rounded-2xl shadow-2xl object-contain"
          />
        </div>
      )}
    </>
  )
}

export default ChatMessages
