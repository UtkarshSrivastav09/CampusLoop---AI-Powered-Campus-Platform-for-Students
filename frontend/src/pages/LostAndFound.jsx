import React, { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { MapPin, CalendarDays, User, CheckCircle } from "lucide-react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate, useSearchParams } from "react-router-dom"
import { fetchItems } from "../servers/api"
import { useTheme } from "../context/ThemeContext"
import ItemImage from "../components/ItemImage"

const LostAndFound = () => {
  const { isDark } = useTheme()
  const { userData } = useSelector((state) => state.user)
  const { itemData, pages, total } = useSelector((state) => state.item)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const [filterType, setFilterType] = useState("all")
  const [filterCategory, setFilterCategory] = useState("all")
  const [searchParams] = useSearchParams()
  // Initialised from ?q= so the Home hero search lands pre-filtered.
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get("q") || "")
  const [page, setPage] = useState(1)

  // Filtering/search/pagination happen on the server now — Redux holds
  // only the current page instead of the whole collection.
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchItems(dispatch, {
        type: filterType,
        category: filterCategory,
        search: searchQuery.trim(),
        page,
        limit: 12,
      })
    }, 300)
    return () => clearTimeout(timer)
  }, [dispatch, filterType, filterCategory, searchQuery, page])

  const filteredItems = itemData

  const handleClaim = (e, id) => {
    e.preventDefault()
    e.stopPropagation()
    navigate(`/claim-item/${id}`)
  }

  return (
    <div
      className={`min-h-screen p-6 ${
        isDark
          ? "bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 text-white"
          : "bg-slate-50 text-slate-900"
      }`}
    >
      {/* HEADER */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex flex-col gap-4 mb-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold mb-2">
              Campus <span className="text-blue-500">Lost & Found</span>
            </h1>
            <p className={isDark ? "text-blue-200/80 text-sm" : "text-slate-600 text-sm"}>
              Browse lost and found items across campus
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <input
              type="search"
              placeholder="Search items, descriptions or users"
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setPage(1) }}
              className={`flex-1 px-3 py-2 rounded-lg border text-sm ${
                isDark
                  ? "bg-slate-900 border-blue-500/20 text-blue-200"
                  : "bg-white border-slate-300 text-slate-700"
              }`}
            />

            <button
              onClick={() => navigate("/lost-found/add")}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium shadow text-sm whitespace-nowrap"
            >
              + Add Item
            </button>
          </div>
        </div>
      </div>

      {/* FILTERS */}
      <div className="max-w-7xl mx-auto flex flex-wrap gap-2 sm:gap-3 mb-8">
        {["all", "lost", "found"].map((t) => (
          <button
            key={t}
            onClick={() => { setFilterType(t); setPage(1) }}
            className={`px-3 sm:px-4 py-1.5 rounded-lg border text-xs sm:text-sm transition ${
              filterType === t
                ? "bg-blue-500/20 border-blue-400 text-blue-500"
                : isDark
                ? "border-blue-500/20 text-blue-200 hover:bg-white/5"
                : "border-slate-300 text-slate-600 hover:bg-slate-100"
            }`}
          >
            {t === "all" ? "All" : t.toUpperCase()}
          </button>
        ))}

        <select
          value={filterCategory}
          onChange={(e) => { setFilterCategory(e.target.value); setPage(1) }}
          className={`px-3 py-1.5 rounded-lg border text-xs sm:text-sm ${
            isDark
              ? "bg-slate-900 border-blue-500/20 text-blue-200"
              : "bg-white border-slate-300 text-slate-700"
          }`}
        >
          <option value="all">All Categories</option>
          <option value="electronics">Electronics</option>
          <option value="books">Books</option>
          <option value="clothing">Clothing</option>
          <option value="documents">Documents</option>
          <option value="keys">Keys</option>
          <option value="wallet">Wallet</option>
          <option value="bag">Bag</option>
          <option value="mobile">Mobile</option>
          <option value="laptop">Laptop</option>
          <option value="other">Other</option>
        </select>
      </div>

      {/* ITEMS GRID */}
      <div className="max-w-7xl mx-auto grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {filteredItems.map((item, i) => {
          const isOwner = item.postedBy?._id === userData?._id

          return (
            <motion.div
              key={item._id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -6 }}
              onClick={() => navigate(`/item/${item._id}`)}
              className={`group relative flex h-full flex-col rounded-2xl overflow-hidden border backdrop-blur-xl shadow cursor-pointer ${
                isDark
                  ? "border-blue-500/20 bg-gradient-to-br from-white/5 to-white/0 hover:shadow-blue-500/20"
                  : "border-slate-200 bg-white hover:shadow-slate-300/50"
              }`}
            >
              {/* IMAGE — always visible, real-photo fallback */}
              <div className={`relative h-52 shrink-0 overflow-hidden ${isDark ? "bg-slate-900" : "bg-slate-100"}`}>
                <ItemImage
                  src={item.images?.[0]}
                  alt={item.title}
                  title={item.title}
                  category={item.category}
                  type={item.type}
                  description={item.description}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/35 to-transparent" />
              </div>

              {/* TYPE */}
              <div
                className={`absolute top-3 right-3 px-3 py-1 text-xs font-semibold rounded-full shadow ${
                  item.type === "lost"
                    ? "bg-red-500 text-white"
                    : "bg-green-500 text-white"
                }`}
              >
                {(item.type || "lost").toUpperCase()}
              </div>

              {/* CONTENT */}
              <div className="flex flex-1 flex-col gap-2 p-4">
                <h3 className={`line-clamp-1 font-semibold ${isDark ? "text-blue-100" : "text-slate-900"}`}>
                  {item.title}
                </h3>

                <p className={`line-clamp-2 text-sm ${isDark ? "text-blue-200/80" : "text-slate-600"}`}>
                  {item.description}
                </p>

                <div className={isDark ? "flex items-center gap-2 text-xs text-blue-300/70" : "flex items-center gap-2 text-xs text-slate-500"}>
                  <MapPin className="w-3.5 h-3.5" />
                  {item.location}
                </div>

                <div className={isDark ? "flex items-center gap-2 text-xs text-blue-300/70" : "flex items-center gap-2 text-xs text-slate-500"}>
                  <CalendarDays className="w-3.5 h-3.5" />
                  {(item.date || item.createdAt) ? new Date(item.date || item.createdAt).toLocaleDateString() : "-"}
                </div>

                <div className={isDark ? "flex items-center gap-2 text-xs text-blue-300/70" : "flex items-center gap-2 text-xs text-slate-500"}>
                  <User className="w-3.5 h-3.5" />
                  {item.postedBy?.name || "User"}
                </div>

                <div className="mt-auto pt-3">
                  {!isOwner && item.status === "active" && (
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={(e) => handleClaim(e, item._id)}
                      className="flex w-full items-center justify-center gap-2 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-sm font-medium shadow"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Claim Item
                    </motion.button>
                  )}

                  {isOwner && (
                    <p className="text-xs text-blue-500">
                      Your post
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      {pages > 1 && (
        <div className="mx-auto mt-10 flex max-w-7xl items-center justify-center gap-3 text-sm">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="rounded-lg border border-blue-500/30 px-4 py-2 font-medium transition hover:bg-white/5 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="opacity-70">
            Page {page} of {pages} · {total} items
          </span>
          <button
            onClick={() => setPage((p) => Math.min(pages, p + 1))}
            disabled={page >= pages}
            className="rounded-lg border border-blue-500/30 px-4 py-2 font-medium transition hover:bg-white/5 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      {filteredItems.length === 0 && (
        <div className={isDark ? "text-center text-blue-300/60 mt-16" : "text-center text-slate-500 mt-16"}>
          No items found
        </div>
      )}
    </div>
  )
}

export default LostAndFound