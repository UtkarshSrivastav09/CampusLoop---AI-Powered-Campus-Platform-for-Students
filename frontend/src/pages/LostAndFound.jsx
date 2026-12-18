import React, { useEffect, useMemo, useState } from "react"
import { motion } from "framer-motion"
import {
  MapPin,
  CalendarDays,
  User,
  CheckCircle,
  Search,
  Plus,
  X,
  Bookmark,
  ShieldCheck,
  MessageCircle,
  ClipboardList,
  Bell,
  LayoutGrid,
  List,
  Sparkles,
  ArrowRight,
  PackageSearch,
} from "lucide-react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate, useSearchParams } from "react-router-dom"
import { fetchItems } from "../servers/api"
import { useTheme } from "../context/ThemeContext"
import ItemImage from "../components/ItemImage"

const SAVED_ITEMS_KEY = "campusloop-saved-lostfound"

const CATEGORIES = [
  { id: "all", label: "All Categories" },
  { id: "electronics", label: "Electronics" },
  { id: "books", label: "Books" },
  { id: "id_cards", label: "ID Cards" },
  { id: "documents", label: "Documents" },
  { id: "keys", label: "Keys" },
  { id: "wallet", label: "Wallet" },
  { id: "bag", label: "Bag" },
  { id: "mobile", label: "Mobile" },
  { id: "laptop", label: "Laptop" },
  { id: "accessories", label: "Accessories" },
  { id: "clothing", label: "Clothing" },
  { id: "other", label: "Other" },
]

const LostAndFound = () => {
  const { isDark } = useTheme()
  const { userData } = useSelector((state) => state.user)
  const { itemData = [], pages = 1, total = 0 } = useSelector((state) => state.item)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [filterType, setFilterType] = useState("all")
  const [filterCategory, setFilterCategory] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")
  const [sortOrder, setSortOrder] = useState("newest")
  const [viewMode, setViewMode] = useState("grid") // 'grid' | 'list'
  const [savedOnly, setSavedOnly] = useState(false)
  const [savedIds, setSavedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(SAVED_ITEMS_KEY) || "[]")
    } catch {
      return []
    }
  })
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get("q") || "")
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    const timer = setTimeout(async () => {
      setLoading(true)
      await fetchItems(dispatch, {
        type: filterType,
        category: filterCategory,
        status: filterStatus,
        search: searchQuery.trim(),
        page,
        limit: 12,
      })
      if (active) setLoading(false)
    }, 250)

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [dispatch, filterType, filterCategory, filterStatus, searchQuery, page])

  const displayedItems = useMemo(() => {
    let list = Array.isArray(itemData) ? [...itemData] : []
    if (savedOnly) {
      list = list.filter((it) => savedIds.includes(it._id))
    }
    if (sortOrder === "oldest") {
      list.sort(
        (a, b) =>
          new Date(a.date || a.createdAt || 0) - new Date(b.date || b.createdAt || 0)
      )
    }
    return list
  }, [itemData, savedOnly, savedIds, sortOrder])

  const lostCount = useMemo(
    () => itemData.filter((i) => i.type === "lost").length,
    [itemData]
  )
  const foundCount = useMemo(
    () => itemData.filter((i) => i.type === "found").length,
    [itemData]
  )

  const toggleSaveItem = (e, id) => {
    e.preventDefault()
    e.stopPropagation()
    setSavedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id]
      localStorage.setItem(SAVED_ITEMS_KEY, JSON.stringify(next))
      return next
    })
  }

  const handleClaim = (e, id) => {
    e.preventDefault()
    e.stopPropagation()
    navigate(`/claim-item/${id}`)
  }

  const handleResetFilters = () => {
    setFilterType("all")
    setFilterCategory("all")
    setFilterStatus("all")
    setSortOrder("newest")
    setSavedOnly(false)
    setSearchQuery("")
    setPage(1)
  }

  const hasActiveFilters =
    filterType !== "all" ||
    filterCategory !== "all" ||
    filterStatus !== "all" ||
    savedOnly ||
    Boolean(searchQuery.trim())

  /* ---------- THEME TOKENS ---------- */
  const cardSurface = isDark
    ? "bg-[#190730]/90 border-fuchsia-500/25"
    : "bg-white border-fuchsia-200 shadow-sm"
  const subText = isDark ? "text-purple-200/80" : "text-[#4C1D95]"
  const mutedText = isDark ? "text-purple-300/75" : "text-purple-900/60"

  return (
    <div
      className={`min-h-screen px-4 sm:px-6 py-8 ${
        isDark
          ? "bg-[radial-gradient(ellipse_at_top_left,_rgba(168,85,247,0.22),_transparent_45%),radial-gradient(ellipse_at_bottom_right,_rgba(236,72,153,0.16),_transparent_45%),linear-gradient(180deg,#0E021D_0%,#16062E_55%,#0E021D_100%)] text-white"
          : "bg-[radial-gradient(ellipse_at_top_left,_rgba(236,72,153,0.08),_transparent_45%),linear-gradient(180deg,#FDF7FF_0%,#FAF5FF_100%)] text-[#1E0B36]"
      }`}
    >
      <div className="max-w-7xl mx-auto space-y-6">
        {/* HERO BANNER */}
        <div className={`rounded-3xl border p-6 sm:p-8 relative overflow-hidden ${cardSurface}`}>
          <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#EC4899]/15 blur-3xl" />

          <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                  isDark
                    ? "bg-pink-500/15 border-pink-500/30 text-pink-300"
                    : "bg-pink-50 border-pink-200 text-[#BE185D]"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                Campus Recovery Hub
              </span>

              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
                Campus{" "}
                <span className="bg-gradient-to-r from-[#9333EA] via-[#EC4899] to-[#FF5A5F] bg-clip-text text-transparent">
                  Lost &amp; Found
                </span>
              </h1>

              <p className={`text-sm sm:text-base leading-relaxed ${subText}`}>
                Search reported belongings across campus, verify ownership securely, and connect directly with finders via real-time chat.
              </p>

              {/* STATS ROW */}
              <div className="flex flex-wrap gap-2.5 pt-1 text-xs">
                <span className={`px-3 py-1.5 rounded-xl border ${isDark ? "bg-[#120424] border-fuchsia-500/20" : "bg-[#FAF5FF] border-fuchsia-200"}`}>
                  <strong className={isDark ? "text-white" : "text-[#1E0B36]"}>{total || itemData.length}</strong> Total Listings
                </span>
                <span className={`px-3 py-1.5 rounded-xl border ${isDark ? "bg-[#120424] border-fuchsia-500/20" : "bg-[#FAF5FF] border-fuchsia-200"}`}>
                  <strong className="text-rose-400">{lostCount}</strong> Lost on Page
                </span>
                <span className={`px-3 py-1.5 rounded-xl border ${isDark ? "bg-[#120424] border-fuchsia-500/20" : "bg-[#FAF5FF] border-fuchsia-200"}`}>
                  <strong className="text-emerald-400">{foundCount}</strong> Found on Page
                </span>
              </div>
            </div>

            {/* QUICK ACTIONS */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => navigate("/lost-found/add")}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#9333EA] via-[#EC4899] to-[#FF5A5F] text-white font-semibold text-sm shadow-lg shadow-pink-500/25 hover:opacity-95 transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Report Lost / Found
              </button>

              {userData && (
                <>
                  <button
                    type="button"
                    onClick={() => navigate("/item/myclaim")}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-3 rounded-xl border text-xs sm:text-sm font-medium transition cursor-pointer ${
                      isDark
                        ? "bg-[#120424] border-fuchsia-500/25 text-purple-100 hover:bg-[#240B47]"
                        : "bg-white border-fuchsia-200 text-[#4C1D95] hover:bg-fuchsia-50"
                    }`}
                  >
                    <ClipboardList className="w-4 h-4 text-[#EC4899]" />
                    My Claims
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate("/item/claim-request")}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-3 rounded-xl border text-xs sm:text-sm font-medium transition cursor-pointer ${
                      isDark
                        ? "bg-[#120424] border-fuchsia-500/25 text-purple-100 hover:bg-[#240B47]"
                        : "bg-white border-fuchsia-200 text-[#4C1D95] hover:bg-fuchsia-50"
                    }`}
                  >
                    <Bell className="w-4 h-4 text-[#FF5A5F]" />
                    Claim Requests
                  </button>
                </>
              )}
            </div>
          </div>

          {/* 3-STEP RECOVERY STRIP */}
          <div className={`mt-6 pt-5 border-t grid grid-cols-1 sm:grid-cols-3 gap-3 ${isDark ? "border-fuchsia-500/20" : "border-fuchsia-200"}`}>
            {[
              { icon: Search, title: "1. Search or Post", desc: "Filter by item type, category, or campus location" },
              { icon: ShieldCheck, title: "2. Verify Ownership", desc: "Submit identifying details so items reach the real owner" },
              { icon: MessageCircle, title: "3. Chat & Recover", desc: "Coordinate a safe campus handover in real-time chat" },
            ].map((step) => {
              const Icon = step.icon
              return (
                <div
                  key={step.title}
                  className={`flex items-start gap-3 p-3 rounded-xl border ${
                    isDark ? "bg-[#120424]/70 border-fuchsia-500/15" : "bg-[#FAF5FF] border-fuchsia-200/80"
                  }`}
                >
                  <div className="p-2 rounded-lg bg-gradient-to-br from-[#9333EA] to-[#EC4899] text-white shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold">{step.title}</p>
                    <p className={`text-[11px] mt-0.5 ${mutedText}`}>{step.desc}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* SEARCH & FILTER BAR */}
        <div className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${cardSurface}`}>
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
            {/* SEARCH INPUT */}
            <div className="relative flex-1">
              <Search className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${mutedText}`} />
              <input
                type="text"
                placeholder="Search by item name, description, location, or student..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setPage(1)
                }}
                className={`w-full pl-10 pr-9 py-2.5 rounded-xl border text-sm outline-none transition ${
                  isDark
                    ? "bg-[#120424] border-fuchsia-500/25 text-white placeholder:text-purple-300/45 focus:border-[#EC4899]"
                    : "bg-[#FAF5FF] border-fuchsia-200 text-[#1E0B36] placeholder:text-purple-400 focus:border-[#EC4899]"
                }`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("")
                    setPage(1)
                  }}
                  aria-label="Clear search"
                  className={`absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded ${mutedText} hover:text-[#EC4899] cursor-pointer`}
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* STATUS + SORT + VIEW MODE */}
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={filterStatus}
                onChange={(e) => {
                  setFilterStatus(e.target.value)
                  setPage(1)
                }}
                className={`px-3 py-2.5 rounded-xl border text-xs sm:text-sm outline-none ${
                  isDark
                    ? "bg-[#120424] border-fuchsia-500/25 text-purple-100"
                    : "bg-[#FAF5FF] border-fuchsia-200 text-[#3B0764]"
                }`}
              >
                <option value="all">All Statuses</option>
                <option value="active">Active Only</option>
                <option value="claimed">Claimed</option>
              </select>

              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className={`px-3 py-2.5 rounded-xl border text-xs sm:text-sm outline-none ${
                  isDark
                    ? "bg-[#120424] border-fuchsia-500/25 text-purple-100"
                    : "bg-[#FAF5FF] border-fuchsia-200 text-[#3B0764]"
                }`}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>

              <div
                className={`inline-flex rounded-xl border p-1 ${
                  isDark ? "bg-[#120424] border-fuchsia-500/25" : "bg-[#FAF5FF] border-fuchsia-200"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  title="Grid view"
                  className={`p-1.5 rounded-lg transition cursor-pointer ${
                    viewMode === "grid"
                      ? "bg-gradient-to-r from-[#9333EA] to-[#EC4899] text-white"
                      : mutedText
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  title="List view"
                  className={`p-1.5 rounded-lg transition cursor-pointer ${
                    viewMode === "list"
                      ? "bg-gradient-to-r from-[#9333EA] to-[#EC4899] text-white"
                      : mutedText
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* TYPE TABS + SAVED + CATEGORY CHIPS */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: "all", label: "All Items" },
                { id: "lost", label: "Lost" },
                { id: "found", label: "Found" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setFilterType(t.id)
                    setPage(1)
                  }}
                  className={`px-3.5 py-1.5 rounded-full border text-xs font-semibold transition cursor-pointer ${
                    filterType === t.id
                      ? "bg-gradient-to-r from-[#9333EA] to-[#EC4899] border-transparent text-white shadow-sm"
                      : isDark
                      ? "bg-[#120424] border-fuchsia-500/25 text-purple-200 hover:border-pink-400"
                      : "bg-white border-fuchsia-200 text-[#4C1D95] hover:bg-fuchsia-50"
                  }`}
                >
                  {t.label}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setSavedOnly((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-semibold transition cursor-pointer ${
                  savedOnly
                    ? "bg-[#FF5A5F] border-transparent text-white"
                    : isDark
                    ? "bg-[#120424] border-fuchsia-500/25 text-purple-200 hover:border-pink-400"
                    : "bg-white border-fuchsia-200 text-[#4C1D95] hover:bg-fuchsia-50"
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                Saved ({savedIds.length})
              </button>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs font-semibold text-[#EC4899] hover:underline cursor-pointer"
              >
                Reset all filters
              </button>
            )}
          </div>

          {/* SCROLLABLE CATEGORY CHIPS */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setFilterCategory(cat.id)
                  setPage(1)
                }}
                className={`px-3 py-1 rounded-lg border text-xs whitespace-nowrap transition cursor-pointer ${
                  filterCategory === cat.id
                    ? isDark
                      ? "bg-pink-500/20 border-pink-400 text-pink-200 font-semibold"
                      : "bg-pink-50 border-pink-400 text-[#BE185D] font-semibold"
                    : isDark
                    ? "bg-[#120424]/70 border-fuchsia-500/15 text-purple-200/75 hover:border-pink-500/40"
                    : "bg-[#FAF5FF] border-fuchsia-200 text-[#4C1D95]/80 hover:border-pink-300"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* LOADING SKELETONS */}
        {loading && (
          <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className={`rounded-2xl border overflow-hidden animate-pulse ${cardSurface}`}
              >
                <div className={`h-48 ${isDark ? "bg-[#240B47]" : "bg-fuchsia-100"}`} />
                <div className="p-4 space-y-3">
                  <div className={`h-4 w-2/3 rounded ${isDark ? "bg-[#240B47]" : "bg-fuchsia-100"}`} />
                  <div className={`h-3 w-full rounded ${isDark ? "bg-[#240B47]" : "bg-fuchsia-100"}`} />
                  <div className={`h-3 w-1/2 rounded ${isDark ? "bg-[#240B47]" : "bg-fuchsia-100"}`} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ITEMS GRID / LIST */}
        {!loading && displayedItems.length > 0 && (
          <div
            className={
              viewMode === "grid"
                ? "grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                : "space-y-4"
            }
          >
            {displayedItems.map((item, i) => {
              const isOwner = item.postedBy?._id === userData?._id
              const isSaved = savedIds.includes(item._id)

              return (
                <motion.div
                  key={item._id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.04, 0.3) }}
                  whileHover={{ y: -4 }}
                  onClick={() => navigate(`/item/${item._id}`)}
                  className={`group relative rounded-2xl overflow-hidden border transition cursor-pointer ${cardSurface} ${
                    viewMode === "list"
                      ? "flex flex-col sm:flex-row"
                      : "flex h-full flex-col"
                  } ${
                    isDark
                      ? "hover:border-pink-400/50 hover:shadow-xl hover:shadow-pink-500/10"
                      : "hover:border-pink-300 hover:shadow-lg hover:shadow-pink-100"
                  }`}
                >
                  {/* IMAGE */}
                  <div
                    className={`relative shrink-0 overflow-hidden ${
                      viewMode === "list" ? "h-48 sm:h-auto sm:w-56" : "h-52 w-full"
                    } ${isDark ? "bg-[#120424]" : "bg-fuchsia-50"}`}
                  >
                    <ItemImage
                      src={item.images?.[0]}
                      alt={item.title}
                      title={item.title}
                      category={item.category}
                      type={item.type}
                      location={item.location}
                      description={item.description}
                      hasTopOverlay
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/45 to-transparent" />

                    {/* CATEGORY PILL */}
                    {item.category && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-medium capitalize bg-black/55 text-white backdrop-blur-sm">
                        {item.category.replace("_", " ")}
                      </span>
                    )}

                    {/* TYPE PILL */}
                    <span
                      className={`absolute top-3 right-3 px-2.5 py-1 text-[11px] font-bold rounded-full shadow ${
                        item.type === "lost"
                          ? "bg-rose-500 text-white"
                          : "bg-emerald-500 text-white"
                      }`}
                    >
                      {(item.type || "lost").toUpperCase()}
                    </span>

                    {/* BOOKMARK BUTTON */}
                    <button
                      type="button"
                      onClick={(e) => toggleSaveItem(e, item._id)}
                      title={isSaved ? "Remove bookmark" : "Save item"}
                      className={`absolute bottom-3 right-3 p-2 rounded-full backdrop-blur-md transition cursor-pointer ${
                        isSaved
                          ? "bg-[#EC4899] text-white"
                          : "bg-black/45 text-white/90 hover:bg-black/70"
                      }`}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isSaved ? "fill-current" : ""}`} />
                    </button>
                  </div>

                  {/* CONTENT */}
                  <div className="flex flex-1 flex-col gap-2.5 p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-2 min-h-[3rem]">
                      <h3 className={`line-clamp-2 break-words font-semibold text-base leading-snug ${isDark ? "text-white" : "text-[#1E0B36]"}`}>
                        {item.title}
                      </h3>
                      {item.status && item.status !== "active" && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-amber-500/15 text-amber-400 shrink-0">
                          {item.status}
                        </span>
                      )}
                    </div>

                    <p className={`line-clamp-2 text-sm leading-relaxed min-h-[2.75rem] ${subText}`}>
                      {item.description || "No additional details provided."}
                    </p>

                    <div className="space-y-1.5 pt-1">
                      <div className={`flex items-center gap-2 text-xs ${mutedText}`}>
                        <MapPin className="w-3.5 h-3.5 text-[#EC4899] shrink-0" />
                        <span className="truncate">{item.location || "Campus"}</span>
                      </div>

                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className={`flex items-center gap-1.5 ${mutedText}`}>
                          <CalendarDays className="w-3.5 h-3.5 shrink-0" />
                          {item.date || item.createdAt
                            ? new Date(item.date || item.createdAt).toLocaleDateString()
                            : "-"}
                        </span>

                        <span className={`flex items-center gap-1.5 truncate ${mutedText}`}>
                          <User className="w-3.5 h-3.5 shrink-0" />
                          {item.postedBy?.name || "Student"}
                        </span>
                      </div>
                    </div>

                    <div className="mt-auto pt-3 flex items-center gap-2">
                      {!isOwner && item.status === "active" ? (
                        <button
                          type="button"
                          onClick={(e) => handleClaim(e, item._id)}
                          className="h-9 flex-1 inline-flex items-center justify-center gap-1.5 px-3 rounded-xl bg-gradient-to-r from-[#9333EA] to-[#EC4899] text-white text-xs sm:text-sm font-semibold shadow-sm hover:opacity-95 transition cursor-pointer"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Claim Item
                        </button>
                      ) : (
                        <span
                          className={`h-9 flex-1 inline-flex items-center justify-center text-xs font-semibold px-3 rounded-xl border ${
                            isOwner
                              ? isDark
                                ? "bg-pink-500/15 border-pink-500/30 text-pink-300"
                                : "bg-pink-50 border-pink-200 text-[#BE185D]"
                              : isDark
                              ? "bg-[#120424] border-fuchsia-500/20 text-purple-200/75"
                              : "bg-fuchsia-50 border-fuchsia-200 text-[#4C1D95]"
                          }`}
                        >
                          {isOwner ? "Your Post" : "Claimed"}
                        </span>
                      )}

                      <span
                        className={`h-9 inline-flex items-center gap-1 px-3 rounded-xl border text-xs font-medium transition shrink-0 ${
                          isDark
                            ? "bg-[#120424] border-fuchsia-500/25 text-purple-100 group-hover:border-pink-400"
                            : "bg-[#FAF5FF] border-fuchsia-200 text-[#4C1D95] group-hover:border-pink-400"
                        }`}
                      >
                        Details <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && displayedItems.length === 0 && (
          <div className={`rounded-3xl border p-12 text-center space-y-4 ${cardSurface}`}>
            <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-[#9333EA]/20 to-[#EC4899]/20 flex items-center justify-center text-[#EC4899]">
              <PackageSearch className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">No matching items found</h3>
              <p className={`text-sm mt-1 ${mutedText}`}>
                Try clearing your filters or post a lost/found report so the campus can help.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className={`px-4 py-2 rounded-xl border text-sm font-medium cursor-pointer ${
                    isDark
                      ? "border-fuchsia-500/30 text-purple-100 hover:bg-[#240B47]"
                      : "border-fuchsia-200 text-[#4C1D95] hover:bg-fuchsia-50"
                  }`}
                >
                  Reset Filters
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate("/lost-found/add")}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#9333EA] to-[#EC4899] text-white text-sm font-semibold cursor-pointer"
              >
                + Post Lost / Found Item
              </button>
            </div>
          </div>
        )}

        {/* PAGINATION */}
        {pages > 1 && (
          <div className="flex items-center justify-center gap-3 pt-4 text-sm">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className={`rounded-xl border px-4 py-2 font-medium transition disabled:opacity-40 cursor-pointer ${
                isDark
                  ? "border-fuchsia-500/30 text-purple-100 hover:bg-[#240B47]"
                  : "border-fuchsia-200 text-[#4C1D95] hover:bg-fuchsia-50"
              }`}
            >
              Previous
            </button>
            <span className={mutedText}>
              Page {page} of {pages} · {total} items
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(pages, p + 1))}
              disabled={page >= pages}
              className={`rounded-xl border px-4 py-2 font-medium transition disabled:opacity-40 cursor-pointer ${
                isDark
                  ? "border-fuchsia-500/30 text-purple-100 hover:bg-[#240B47]"
                  : "border-fuchsia-200 text-[#4C1D95] hover:bg-fuchsia-50"
              }`}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default LostAndFound
