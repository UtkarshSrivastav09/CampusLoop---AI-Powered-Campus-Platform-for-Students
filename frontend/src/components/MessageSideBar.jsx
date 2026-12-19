import React, { useEffect, useRef, useState } from "react"
import { motion } from "framer-motion"
import { Users, Search, MessageCircle, X, RefreshCw, UserPlus, HelpCircle, Sparkles } from "lucide-react"
import { useTheme } from "../context/ThemeContext"
import { useSocket } from "../context/SocketContext"
import { useDispatch, useSelector } from "react-redux"
import { fetchConversationUsers, fetchAllUsers } from "../servers/api"
import { setSelectedUser } from "../redux/messageSlice"

const MessageSideBar = ({
  onOpenHelp,
  onSelectConversation,
  showHelp = false,
  browseUsersTick = 0,
}) => {
  const { isDark } = useTheme()
  const dispatch = useDispatch()
  const [search, setSearch] = useState("")
  const [viewMode, setViewMode] = useState("conversations") // 'conversations' | 'allUsers' | 'online'
  const [refreshing, setRefreshing] = useState(false)
  const [prevTick, setPrevTick] = useState(browseUsersTick)
  const searchInputRef = useRef(null)

  if (browseUsersTick !== prevTick) {
    setPrevTick(browseUsersTick)
    if (viewMode !== "allUsers") {
      setViewMode("allUsers")
    }
  }

  const {
    conversationUsers = [],
    allUsers = [],
    selectedUser,
    onlineUsers = [],
  } = useSelector((state) => state.message)
  const socket = useSocket()

  useEffect(() => {
    fetchConversationUsers(dispatch)
    fetchAllUsers(dispatch)
  }, [dispatch])

  // Refresh conversation previews when messages arrive or are deleted
  useEffect(() => {
    if (!socket) return

    const handleRefresh = () => {
      fetchConversationUsers(dispatch)
    }

    socket.on("newMessage", handleRefresh)
    socket.on("messageDeleted", handleRefresh)

    return () => {
      socket.off("newMessage", handleRefresh)
      socket.off("messageDeleted", handleRefresh)
    }
  }, [socket, dispatch])

  const formatTime = (value) => {
    if (!value) return ""
    return new Date(value).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const handleViewToggle = (mode) => {
    setViewMode(mode)
    if ((mode === "allUsers" || mode === "online") && allUsers.length === 0) {
      fetchAllUsers(dispatch)
    }
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    await Promise.all([
      fetchConversationUsers(dispatch),
      fetchAllUsers(dispatch),
    ])
    setRefreshing(false)
  }

  const isUserOnline = (userId) =>
    onlineUsers.some((id) => String(id) === String(userId))

  const baseList =
    viewMode === "conversations"
      ? conversationUsers
      : viewMode === "online"
      ? (allUsers.length > 0 ? allUsers : conversationUsers).filter((u) =>
          isUserOnline(u._id)
        )
      : allUsers

  const filteredUsers = baseList.filter((u) => {
    const q = search.toLowerCase().trim()
    if (!q) return true
    return (
      (u?.name || "").toLowerCase().includes(q) ||
      (u?.email || "").toLowerCase().includes(q)
    )
  })

  const onlineFilteredUsers = (allUsers.length > 0 ? allUsers : conversationUsers).filter(
    (u) => isUserOnline(u._id)
  )

  return (
    <div
      className={`h-full w-full flex flex-col border-r ${
        isDark
          ? "bg-[#140529] border-fuchsia-500/20"
          : "bg-white border-fuchsia-200"
      }`}
    >
      {/* HEADER */}
      <div
        className={`px-4 py-3.5 border-b flex items-center justify-between gap-2 ${
          isDark ? "border-fuchsia-500/20" : "border-fuchsia-200"
        }`}
      >
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-gradient-to-br from-[#9333EA] to-[#EC4899] text-white">
            <MessageCircle className="w-4 h-4" />
          </div>
          <div>
            <h2 className={`font-semibold text-sm sm:text-base leading-tight ${isDark ? "text-white" : "text-[#1E0B36]"}`}>
              Campus Chat
            </h2>
            <p className={`text-[11px] ${isDark ? "text-purple-300/75" : "text-purple-900/60"}`}>
              {onlineFilteredUsers.length} online now
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {onOpenHelp && (
            <button
              type="button"
              onClick={onOpenHelp}
              title="Help Hub & My Designable Profile"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer border ${
                showHelp
                  ? "bg-gradient-to-r from-[#9333EA] to-[#EC4899] text-white border-transparent shadow-sm"
                  : isDark
                  ? "bg-[#190730] border-fuchsia-500/30 text-pink-200 hover:bg-[#240B47]"
                  : "bg-[#FAF5FF] border-fuchsia-200 text-[#7E22CE] hover:bg-fuchsia-100"
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Help</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              onSelectConversation?.()
              handleViewToggle("allUsers")
              setTimeout(() => searchInputRef.current?.focus(), 50)
            }}
            title="Start a new chat"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-[#9333EA] to-[#EC4899] text-white text-xs font-semibold shadow-sm hover:opacity-95 transition cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            New
          </button>

          <button
            type="button"
            onClick={handleRefresh}
            title="Refresh users & chats"
            className={`p-2 rounded-xl border transition cursor-pointer ${
              isDark
                ? "bg-[#190730] border-fuchsia-500/25 text-purple-200 hover:bg-[#240B47]"
                : "bg-[#FAF5FF] border-fuchsia-200 text-[#4C1D95] hover:bg-fuchsia-100"
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* HELP & PROFILE QUICK CARD */}
      {onOpenHelp && (
        <div
          className={`px-3 py-2 border-b ${
            isDark ? "border-fuchsia-500/20" : "border-fuchsia-200"
          }`}
        >
          <button
            type="button"
            onClick={onOpenHelp}
            className={`w-full px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition cursor-pointer border ${
              showHelp
                ? "bg-gradient-to-r from-[#9333EA] via-[#EC4899] to-[#FF5A5F] text-white border-transparent shadow-sm"
                : isDark
                ? "bg-[#190730] border-fuchsia-500/25 text-purple-100 hover:border-pink-400/50"
                : "bg-[#FAF5FF] border-fuchsia-200 text-[#4C1D95] hover:bg-fuchsia-50"
            }`}
          >
            <span className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5" />
              Help &amp; My Profile Cards
            </span>
            <span className="text-[10px] opacity-80">Skills · Exp</span>
          </button>
        </div>
      )}

      {/* TOGGLE BUTTONS */}
      <div
        className={`px-3 py-2 border-b flex gap-1.5 ${
          isDark ? "border-fuchsia-500/20" : "border-fuchsia-200"
        }`}
      >
        {[
          { id: "conversations", label: "Chats", icon: MessageCircle },
          { id: "allUsers", label: "All Users", icon: Users },
          { id: "online", label: `Online (${onlineFilteredUsers.length})`, icon: null },
        ].map((tab) => {
          const Icon = tab.icon
          const active = viewMode === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleViewToggle(tab.id)}
              className={`flex-1 py-1.5 px-2.5 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1 ${
                active
                  ? "bg-gradient-to-r from-[#9333EA] to-[#EC4899] text-white shadow-sm"
                  : isDark
                  ? "bg-[#190730] text-purple-200/80 hover:bg-[#240B47]"
                  : "bg-[#FAF5FF] text-[#4C1D95] hover:bg-fuchsia-100"
              }`}
            >
              {Icon && <Icon className="w-3.5 h-3.5" />}
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* SEARCH */}
      <div
        className={`px-3 py-2.5 border-b ${
          isDark ? "border-fuchsia-500/20" : "border-fuchsia-200"
        }`}
      >
        <div className="relative">
          <Search className="w-4 h-4 text-[#EC4899] absolute left-3 top-1/2 -translate-y-1/2" />

          <input
            ref={searchInputRef}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className={`w-full pl-9 pr-8 py-2 rounded-xl text-xs sm:text-sm outline-none border transition ${
              isDark
                ? "bg-[#190730] border-fuchsia-500/25 text-purple-100 placeholder:text-purple-300/45 focus:border-[#EC4899]"
                : "bg-[#FAF5FF] border-fuchsia-200 text-[#1E0B36] placeholder:text-purple-400 focus:border-[#EC4899]"
            }`}
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-purple-300 hover:text-[#EC4899] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* ONLINE QUICK STRIP */}
      {onlineFilteredUsers.length > 0 && (
        <div
          className={`px-3 py-2.5 border-b ${
            isDark ? "border-fuchsia-500/20" : "border-fuchsia-200"
          }`}
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider mb-2 text-emerald-400">
            Active Now
          </p>
          <div className="flex gap-2.5 overflow-x-auto pb-1">
            {onlineFilteredUsers.map((user) => (
              <button
                type="button"
                key={user._id}
                onClick={() => {
                  onSelectConversation?.()
                  dispatch(setSelectedUser(user))
                }}
                className="flex-shrink-0 cursor-pointer text-center group"
              >
                <div className="relative mx-auto w-11 h-11">
                  {user.profileImage ? (
                    <img
                      loading="lazy"
                      decoding="async"
                      src={user.profileImage}
                      alt={user.name}
                      className={`w-11 h-11 rounded-full object-cover transition-all ${
                        selectedUser?._id === user._id
                          ? "border-2 border-[#EC4899] ring-2 ring-pink-400/50"
                          : "border-2 border-emerald-400"
                      }`}
                    />
                  ) : (
                    <div
                      className={`w-11 h-11 rounded-full bg-gradient-to-br from-[#9333EA] to-[#EC4899] flex items-center justify-center text-white font-semibold text-xs transition-all ${
                        selectedUser?._id === user._id
                          ? "ring-2 ring-[#EC4899]"
                          : "border-2 border-emerald-400"
                      }`}
                    >
                      {(user.name || "U").charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 rounded-full border-2 border-[#140529]" />
                </div>
                <p
                  className={`text-[10px] mt-1 truncate w-12 ${
                    isDark ? "text-purple-200" : "text-[#3B0764]"
                  }`}
                >
                  {(user.name || "User").split(" ")[0]}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* USER LIST */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {filteredUsers.length > 0 ? (
          filteredUsers.map((user) => {
            const active = selectedUser?._id === user?._id
            const online = isUserOnline(user._id)

            return (
              <motion.button
                type="button"
                key={user._id}
                whileHover={{ scale: 1.01 }}
                onClick={() => {
                  onSelectConversation?.()
                  dispatch(setSelectedUser(user))
                }}
                className={`w-full text-left flex items-center gap-3 p-3 rounded-xl border transition cursor-pointer ${
                  active
                    ? isDark
                      ? "bg-[#EC4899]/20 border-pink-400/50"
                      : "bg-pink-50 border-pink-300"
                    : isDark
                    ? "bg-[#190730]/70 border-fuchsia-500/15 hover:border-pink-400/40"
                    : "bg-[#FAF5FF] border-fuchsia-200/80 hover:bg-fuchsia-50"
                }`}
              >
                <div className="relative shrink-0">
                  {user.profileImage ? (
                    <img
                      loading="lazy"
                      decoding="async"
                      src={user.profileImage}
                      alt={user.name}
                      className="w-10 h-10 rounded-full object-cover border border-pink-300/30"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#9333EA] to-[#EC4899] flex items-center justify-center text-white font-semibold text-sm">
                      {(user.name || "U").charAt(0).toUpperCase()}
                    </div>
                  )}
                  {online && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 rounded-full border-2 border-[#140529]" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p
                      className={`text-sm font-semibold truncate ${
                        isDark ? "text-white" : "text-[#1E0B36]"
                      }`}
                    >
                      {user.name || "Student"}
                    </p>
                    {viewMode === "conversations" && user.lastMessageAt && (
                      <span
                        className={`text-[10px] shrink-0 ${
                          isDark ? "text-purple-300/70" : "text-purple-900/55"
                        }`}
                      >
                        {formatTime(user.lastMessageAt)}
                      </span>
                    )}
                  </div>

                  <p
                    className={`text-xs truncate mt-0.5 ${
                      isDark ? "text-purple-200/75" : "text-[#4C1D95]/75"
                    }`}
                  >
                    {viewMode === "conversations"
                      ? user.lastMessage || (online ? "Online · Say hello!" : "Start conversation")
                      : online
                      ? "● Online"
                      : "○ Offline"}
                  </p>
                </div>
              </motion.button>
            )
          })
        ) : (
          <div
            className={`flex flex-col items-center justify-center py-12 text-center ${
              isDark ? "text-purple-200/70" : "text-[#4C1D95]/70"
            }`}
          >
            <MessageCircle className="w-8 h-8 mb-2 opacity-50" />
            <p className="text-sm font-medium">
              {viewMode === "conversations"
                ? "No conversations yet"
                : viewMode === "online"
                ? "No users online right now"
                : "No users found"}
            </p>
            {viewMode === "conversations" && (
              <button
                type="button"
                onClick={() => handleViewToggle("allUsers")}
                className="mt-2 text-xs font-semibold text-[#EC4899] hover:underline cursor-pointer"
              >
                Browse All Users →
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default MessageSideBar
