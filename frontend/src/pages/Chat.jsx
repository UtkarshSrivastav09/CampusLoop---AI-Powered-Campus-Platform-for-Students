import React, { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useParams, useSearchParams } from "react-router-dom"
import ChatMessages from "../components/ChatMessages"
import MessageSideBar from "../components/MessageSideBar"
import ChatHelpProfile from "../components/ChatHelpProfile"
import { useTheme } from "../context/ThemeContext"
import { setSelectedUser } from "../redux/messageSlice"
import { fetchAllUsers } from "../servers/api"

const Chat = () => {
  const { userId } = useParams()
  const [searchParams] = useSearchParams()
  const targetUserId = userId || searchParams.get("user") || ""

  const { selectedUser, conversationUsers = [], allUsers = [] } = useSelector(
    (state) => state.message
  )
  const dispatch = useDispatch()
  const { isDark } = useTheme()

  const [showHelp, setShowHelp] = useState(() => searchParams.get("tab") === "help")
  const [browseUsersTick, setBrowseUsersTick] = useState(0)

  useEffect(() => {
    if (!targetUserId) return

    const pool = [...conversationUsers, ...allUsers]
    const found = pool.find((u) => String(u?._id) === String(targetUserId))
    if (found) {
      if (String(selectedUser?._id) !== String(found._id)) {
        dispatch(setSelectedUser(found))
      }
      return
    }

    if (allUsers.length === 0) {
      fetchAllUsers(dispatch)
    }
  }, [targetUserId, conversationUsers, allUsers, selectedUser?._id, dispatch])

  const handleOpenHelp = () => {
    setShowHelp(true)
  }

  const handleSelectConversation = () => {
    setShowHelp(false)
  }

  const handleBrowseUsers = () => {
    setShowHelp(false)
    dispatch(setSelectedUser(null))
    setBrowseUsersTick((n) => n + 1)
  }

  const showingRightHelp = showHelp || !selectedUser
  const showSidebarOnMobile = !selectedUser && !showHelp

  return (
    <div
      className={`min-h-[calc(100svh-4rem)] p-2 sm:p-4 lg:p-6 ${
        isDark
          ? "bg-[radial-gradient(ellipse_at_top_left,_rgba(168,85,247,0.22),_transparent_45%),linear-gradient(180deg,#0E021D_0%,#16062E_100%)]"
          : "bg-[radial-gradient(ellipse_at_top_left,_rgba(236,72,153,0.08),_transparent_45%),linear-gradient(180deg,#FDF7FF_0%,#FAF5FF_100%)]"
      }`}
    >
      <div
        className={`max-w-7xl mx-auto h-[calc(100svh-5.5rem)] min-h-[540px] flex rounded-2xl overflow-hidden border shadow-xl ${
          isDark
            ? "border-fuchsia-500/25 bg-[#120424]/90 shadow-purple-950/40"
            : "border-fuchsia-200 bg-white shadow-fuchsia-200/30"
        }`}
      >
        {/* LEFT SIDEBAR - Show on desktop always; on mobile when no chat or help view active */}
        <div
          className={`${
            showSidebarOnMobile ? "flex" : "hidden"
          } lg:flex w-full lg:w-80 xl:w-96 shrink-0 h-full`}
        >
          <MessageSideBar
            onOpenHelp={handleOpenHelp}
            onSelectConversation={handleSelectConversation}
            showHelp={showHelp}
            browseUsersTick={browseUsersTick}
          />
        </div>

        {/* RIGHT WORKSPACE - Live Chat or Help & Designable Profile Showcase */}
        <div
          className={`flex-1 min-w-0 h-full flex-col ${
            !showSidebarOnMobile ? "flex" : "hidden lg:flex"
          }`}
        >
          {showingRightHelp ? (
            <ChatHelpProfile
              onBackToChats={() => setShowHelp(false)}
              onBrowseUsers={handleBrowseUsers}
            />
          ) : (
            <ChatMessages onOpenHelp={handleOpenHelp} />
          )}
        </div>
      </div>
    </div>
  )
}

export default Chat
