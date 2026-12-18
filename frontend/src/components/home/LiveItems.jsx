import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { fetchItems } from "../../servers/api";
import { useTheme } from "../../context/ThemeContext";
import LostItemCard from "../LostItemCard";

const SectionHeader = ({ eyebrow, title, desc, viewAllTo, viewAllLabel }) => {
  const { isDark } = useTheme();
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="mb-1 text-xs font-bold uppercase tracking-widest text-[#EC4899]">{eyebrow}</p>
        <h2 className={`text-2xl font-bold sm:text-3xl ${isDark ? "text-white" : "text-[#190730]"}`}>{title}</h2>
        {desc && (
          <p className={`mt-2 max-w-xl text-sm sm:text-base ${isDark ? "text-purple-200/80" : "text-[#4C1D95]"}`}>{desc}</p>
        )}
      </div>
      <Link
        to={viewAllTo}
        className="inline-flex items-center gap-1.5 rounded-lg border border-[#EC4899]/30 px-4 py-2 text-sm font-semibold text-[#EC4899] transition hover:bg-[#EC4899]/10"
      >
        {viewAllLabel} <ArrowRight size={16} />
      </Link>
    </div>
  );
};

const Skeletons = ({ count = 6 }) => (
  <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="h-80 animate-pulse rounded-2xl bg-[#EC4899]/10" />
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
        <div className={`rounded-2xl border border-dashed p-10 text-center ${isDark ? "border-[#EC4899]/30 text-purple-200/80" : "border-fuchsia-200 text-slate-500"}`}>
          <p className="font-medium">No active lost & found posts yet.</p>
          <Link to="/lost-found/add" className="mt-3 inline-block rounded-lg bg-linear-to-r from-[#9333EA] to-[#EC4899] px-5 py-2.5 text-sm font-semibold text-white transition hover:scale-105">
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
