import React, { useState, useEffect } from "react"
import { motion } from "framer-motion"
import {
  Search,
  Tag,
  IndianRupee,
  User,
  ShoppingBag,
  Plus,
} from "lucide-react"
import { useDispatch, useSelector } from "react-redux"
import { fetchMarketplaceItems } from "../servers/api"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { useTheme } from "../context/ThemeContext"
import ItemImage from "../components/ItemImage"

const CATEGORIES = [
  "all",
  "books",
  "electronics",
  "accessories",
  "clothing",
  "stationery",
  "furniture",
  "other",
]

const MarketPlace = () => {
  const { isDark } = useTheme()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { items, loading, total, pages } = useSelector((state) => state.marketplace)

  const [searchParams] = useSearchParams()
  // Initialised from ?q= so the Home hero search lands pre-filtered.
  const [search, setSearch] = useState(() => searchParams.get("q") || "")
  const [category, setCategory] = useState("all")
  const [page, setPage] = useState(1)

  // Search/category/pagination are handled by the server; Redux holds
  // only the current page of results.
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMarketplaceItems(dispatch, {
        category,
        search: search.trim(),
        page,
        limit: 12,
      })
    }, 300)
    return () => clearTimeout(timer)
  }, [category, search, page, dispatch])

  const filtered = items

  return (
    <div
      className={`min-h-screen p-6 ${
        isDark
          ? "bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 text-white"
          : "bg-slate-50 text-slate-900"
      }`}
    >
      <div className="max-w-7xl mx-auto">

        {/* HEADER */}
        <div className="flex flex-col gap-4 mb-8">
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
            <ShoppingBag
              className={isDark ? "w-6 h-6 md:w-7 md:h-7 text-blue-400" : "w-6 h-6 md:w-7 md:h-7 text-blue-500"}
            />
            Campus Marketplace
          </h1>

          <div className="flex flex-col sm:flex-row gap-3">
            {/* SEARCH */}
            <div className="relative flex-1">
              <Search
                className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${
                  isDark ? "text-blue-300" : "text-slate-400"
                }`}
              />
              <input
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1) }}
                placeholder="Search items..."
                className={`w-full pl-10 pr-4 py-2 rounded-lg border text-sm ${
                  isDark
                    ? "bg-slate-900 border-blue-500/20 text-white"
                    : "bg-white border-slate-300 text-slate-900"
                }`}
              />
            </div>

            {/* SELL */}
            <motion.button
              onClick={() => navigate("/sell/add")}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold shadow-lg text-sm whitespace-nowrap"
            >
              <Plus className="w-4 h-4 md:w-5 md:h-5" />
              Sell Item
            </motion.button>
          </div>
        </div>

        {/* FILTER */}
        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => { setCategory(cat); setPage(1) }}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm border transition ${
                category === cat
                  ? "bg-blue-500/20 border-blue-400 text-blue-500"
                  : isDark
                  ? "border-blue-500/20 text-blue-200 hover:bg-white/5"
                  : "border-slate-300 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {cat.toUpperCase()}
            </button>
          ))}
        </div>

        {/* GRID */}
        {loading ? (
          <div className={isDark ? "text-center text-blue-300/60 mt-20" : "text-center text-slate-500 mt-20"}>
            Loading...
          </div>
        ) : filtered.length === 0 ? (
          <div className={isDark ? "text-center text-blue-300/60 mt-20" : "text-center text-slate-500 mt-20"}>
            No items found
          </div>
        ) : (
          <>
          <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((item, i) => (
              <Link key={item._id} to={`/sell/${item._id}`} className="group block h-full">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  whileHover={{ y: -6 }}
                  className={`flex h-full flex-col rounded-2xl border overflow-hidden backdrop-blur-xl shadow cursor-pointer ${
                    isDark
                      ? "border-blue-500/20 bg-white/5 hover:shadow-blue-500/20"
                      : "border-slate-200 bg-white hover:shadow-slate-300/50"
                  }`}
                >
                  {/* IMAGE — always visible, real-photo fallback */}
                  <div className={`relative h-52 shrink-0 overflow-hidden ${isDark ? "bg-slate-800" : "bg-slate-100"}`}>
                    <ItemImage
                      src={item.images?.[0]}
                      alt={item.title}
                      title={item.title}
                      category={item.category}
                      description={item.description}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-3 left-3 rounded-full bg-slate-950/60 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
                      {item.condition || item.category || "other"}
                    </span>
                  </div>

                  {/* BODY */}
                  <div className="flex flex-1 flex-col gap-2 p-4">
                    <h3 className={`line-clamp-1 font-semibold ${isDark ? "text-white" : "text-slate-900"}`}>
                      {item.title}
                    </h3>

                    <div className={isDark ? "flex items-center gap-1 text-xs text-blue-300/70" : "flex items-center gap-1 text-xs text-slate-500"}>
                      <Tag className="w-3.5 h-3.5" />
                      {item.category || "other"}
                    </div>

                    <div className="flex items-center gap-1 text-lg font-bold text-green-500">
                      <IndianRupee className="w-4 h-4" />
                      {item.price}
                    </div>

                    <div className={isDark ? "flex items-center gap-2 text-xs text-blue-200/70" : "flex items-center gap-2 text-xs text-slate-500"}>
                      <User className="w-3.5 h-3.5" />
                      {item.seller?.name || "Student"}
                    </div>

                    <div className="mt-auto w-full py-2 pt-2 text-center text-sm font-medium text-white shadow rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600">
                      View Details
                    </div>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
          {pages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-3 text-sm">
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
          </>
        )}
      </div>
    </div>
  )
}

export default MarketPlace