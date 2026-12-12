import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, IndianRupee, User } from "lucide-react";
import { fetchItems, fetchMarketplaceItems } from "../../servers/api";
import { useTheme } from "../context/ThemeContext";
import LostItemCard from "../LostItemCard";
import ItemImage from "../ItemImage";

const SectionHeader = ({ eyebrow, title, desc, viewAllTo, viewAllLabel }) => {
  const { isDark } = useTheme();
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="mb-1 text-xs font-bold uppercase tracking-widest text-blue-500">{eyebrow}</p>
        <h2 className={`text-2xl font-bold sm:text-3xl ${isDark ? "text-white" : "text-slate-900"}`}>{title}</h2>
        {desc && (
          <p className={`mt-2 max-w-xl text-sm sm:text-base ${isDark ? "text-blue-200/80" : "text-slate-600"}`}>{desc}</p>
        )}
      </div>
      <Link
        to={viewAllTo}
        className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/30 px-4 py-2 text-sm font-semibold text-blue-500 transition hover:bg-blue-500/10"
      >
        {viewAllLabel} <ArrowRight size={16} />
      </Link>
    </div>
  );
};

const Skeletons = ({ count = 6 }) => (
  <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="h-80 animate-pulse rounded-2xl bg-blue-500/10" />
    ))}
  </div>
);

/* ---------------- Latest Lost & Found (live API data) ---------------- */
export const LiveLostFound = () => {
  const { isDark } = useTheme();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchItems(null, { limit: 6, page: 1, status: "active" })
      .then((data) => {
        if (!cancelled) setItems(data?.items || []);
      })
      .catch(() => {
        if (!cancelled) setItems([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10">
      <SectionHeader
        eyebrow="Lost & Found"
        title="Latest lost & found posts"
        desc="Fresh items reported by students across campus — yours might be here."
        viewAllTo="/lost-found"
        viewAllLabel="View all items"
      />
      {loading ? (
        <Skeletons count={6} />
      ) : items.length === 0 ? (
        <div className={`rounded-2xl border border-dashed p-10 text-center ${isDark ? "border-blue-500/30 text-blue-200/80" : "border-slate-300 text-slate-500"}`}>
          <p className="font-medium">No active lost & found posts yet.</p>
          <Link to="/lost-found/add" className="mt-3 inline-block rounded-lg bg-linear-to-r from-blue-500 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:scale-105">
            Be the first to post
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {items.map((item) => (
            <Link key={item._id} to={`/item/${item._id}`} className="block h-full">
              <LostItemCard item={item} />
            </Link>
          ))}
        </div>
      )}
    </section>
  );
};

/* ---------------- Latest Marketplace (live API data) ---------------- */
export const LiveMarketplace = () => {
  const { isDark } = useTheme();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchMarketplaceItems(null, { limit: 8, page: 1 })
      .then((data) => {
        if (!cancelled) setItems(data?.items || []);
      })
      .catch(() => {
        if (!cancelled) setItems([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10">
      <SectionHeader
        eyebrow="Marketplace"
        title="Fresh in the marketplace"
        desc="Books, gadgets and daily-use items listed by fellow students."
        viewAllTo="/market"
        viewAllLabel="View all listings"
      />
      {loading ? (
        <Skeletons count={8} />
      ) : items.length === 0 ? (
        <div className={`rounded-2xl border border-dashed p-10 text-center ${isDark ? "border-blue-500/30 text-blue-200/80" : "border-slate-300 text-slate-500"}`}>
          <p className="font-medium">No marketplace listings yet.</p>
          <Link to="/sell/add" className="mt-3 inline-block rounded-lg bg-linear-to-r from-emerald-500 to-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:scale-105">
            Sell your first item
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {items.map((item, i) => (
            <Link key={item._id} to={`/sell/${item._id}`} className="group block h-full">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ delay: (i % 4) * 0.07, duration: 0.45 }}
                whileHover={{ y: -6 }}
                className={`flex h-full flex-col overflow-hidden rounded-2xl border shadow-sm transition ${
                  isDark
                    ? "border-blue-500/20 bg-white/5 hover:shadow-blue-500/20"
                    : "border-slate-200 bg-white hover:shadow-slate-300/50"
                }`}
              >
                <div className={`relative h-44 shrink-0 overflow-hidden ${isDark ? "bg-slate-800" : "bg-slate-100"}`}>
                  <ItemImage
                    src={item.images?.[0]}
                    alt={item.title}
                    title={item.title}
                    category={item.category}
                    description={item.description}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-slate-950/60 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
                    {item.condition || item.category || "other"}
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-1.5 p-4">
                  <h3 className={`line-clamp-1 font-semibold ${isDark ? "text-white" : "text-slate-900"}`}>{item.title}</h3>
                  <div className="flex items-center gap-1 text-lg font-bold text-emerald-500">
                    <IndianRupee className="h-4 w-4" />
                    {item.price}
                  </div>
                  <div className={`mt-auto flex items-center gap-2 text-xs ${isDark ? "text-blue-200/70" : "text-slate-500"}`}>
                    <User className="h-3.5 w-3.5" />
                    {item.seller?.name || "Student"}
                  </div>
                </div>
              </motion.div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
};
