import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, MapPin, Briefcase, Building2, ExternalLink, Bookmark,
  RefreshCw, Clock, BadgeCheck, X, Sparkles, IndianRupee, Plus,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { fetchJobs } from "../servers/api";

const SAVED_KEY = "campusloop-saved-jobs";

const fmtNum = (n) => {
  const v = Number(n);
  return Number.isInteger(v) ? String(v) : String(Math.round(v * 10) / 10);
};

const formatPackage = (job) => {
  if (job.salaryMaxLpa) {
    return job.salaryMinLpa && job.salaryMinLpa !== job.salaryMaxLpa
      ? `₹${fmtNum(job.salaryMinLpa)}–${fmtNum(job.salaryMaxLpa)} LPA`
      : `₹${fmtNum(job.salaryMaxLpa)} LPA`;
  }
  return job.salaryText || "Package undisclosed";
};

const timeAgo = (dateStr) => {
  if (!dateStr) return "";
  const mins = Math.floor((Date.now() - new Date(dateStr).getTime()) / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
};

const GRADIENTS = [
  "from-[#9333EA] to-[#EC4899]", "from-[#FF5A5F] to-[#EC4899]", "from-violet-500 to-[#FF5A5F]",
  "from-emerald-500 to-teal-600", "from-amber-500 to-orange-600", "from-rose-500 to-pink-600",
];
const gradientFor = (name = "") => {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return GRADIENTS[h % GRADIENTS.length];
};
const initials = (name = "") =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "?";

const SOURCE_LABEL = { admin: "Verified Drive", adzuna: "Adzuna · India", remoteok: "RemoteOK" };

const selectCls = (isDark) =>
  `w-full rounded-xl border px-3 py-2.5 text-sm outline-none transition focus:border-[#EC4899] ${
    isDark ? "border-[#EC4899]/25 bg-[#190730]/70 text-purple-100" : "border-fuchsia-200 bg-white text-[#240B47]"
  }`;

const Jobs = () => {
  const { isDark } = useTheme();
  const { userData } = useSelector((state) => state.user);
  const [searchParams] = useSearchParams();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastFetchedAt, setLastFetchedAt] = useState(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [selected, setSelected] = useState(null);
  const [savedOnly, setSavedOnly] = useState(false);
  const [savedIds, setSavedIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem(SAVED_KEY) || "[]"); } catch { return []; }
  });
  const [filters, setFilters] = useState({
    q: searchParams.get("q") || "",
    type: "all",
    workplace: "all",
    minLpa: "20", // 20+ LPA first — the whole point of this page
    sort: "newest",
  });

  const load = useCallback(async (silent = false) => {
    if (!silent) setRefreshing(true);
    const data = await fetchJobs({ ...filters, limit: 100 });
    setJobs(Array.isArray(data?.jobs) ? data.jobs : []);
    if (data?.lastFetchedAt) setLastFetchedAt(data.lastFetchedAt);
    setNowMs(data?.serverTime ? new Date(data.serverTime).getTime() : Date.now());
    setLoading(false);
    setRefreshing(false);
  }, [filters]);

  // reload (debounced) whenever filters change
  useEffect(() => {
    const t = setTimeout(() => load(false), 350);
    return () => clearTimeout(t);
  }, [load]);

  // auto-refresh every minute so the page stays live on its own
  useEffect(() => {
    const id = setInterval(() => load(true), 60000);
    return () => clearInterval(id);
  }, [load]);

  const toggleSave = (e, id) => {
    e.stopPropagation();
    setSavedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try { localStorage.setItem(SAVED_KEY, JSON.stringify(next)); } catch { /* private mode */ }
      return next;
    });
  };

  const companiesCount = useMemo(() => new Set(jobs.map((j) => j.company)).size, [jobs]);
  const visibleJobs = savedOnly ? jobs.filter((j) => savedIds.includes(j._id)) : jobs;

  const cardCls = isDark ? "border-[#EC4899]/20 bg-white/5" : "border-fuchsia-200 bg-white shadow-sm";
  const muted = isDark ? "text-purple-200/80" : "text-[#4C1D95]";

  const deadlinePill = (job) => {
    if (!job.deadline) return null;
    const days = Math.ceil((new Date(job.deadline).getTime() - nowMs) / 86400000);
    if (days < 0) return null;
    return (
      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${days <= 3 ? "bg-red-500/15 text-red-500" : "bg-amber-500/15 text-amber-600 dark:text-amber-300"}`}>
        <Clock size={12} /> {days === 0 ? "Last day!" : `${days}d left`}
      </span>
    );
  };

  return (
    <div className={`min-h-screen ${isDark ? "bg-gradient-to-br from-[#0E021D] via-[#190730] to-[#0E021D]" : "bg-gradient-to-br from-white via-[#FAF5FF] to-white"}`}>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">

        {/* ── HERO ─────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="relative mb-8 overflow-hidden rounded-3xl bg-linear-to-br from-[#9333EA] via-[#EC4899] to-[#FF5A5F] px-6 py-9 text-white shadow-2xl shadow-[#190730]/25 sm:px-10"
        >
          <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full border border-white/20" />
          <div className="pointer-events-none absolute -bottom-16 -left-8 h-52 w-52 rounded-full border border-white/15" />
          <div className="relative flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-300" />
                </span>
                LIVE · Auto-refreshes every minute
              </p>
              <h1 className="text-3xl font-bold sm:text-4xl">
                Jobs &amp; Internships{" "}
                <span className="bg-linear-to-r from-amber-200 to-amber-400 bg-clip-text text-transparent">20+ LPA</span>
              </h1>
              <p className="mt-2 text-sm text-purple-100/90 sm:text-base">
                Fresh openings, applied in one tap — then rehearse the exact interview free with voice AI.
              </p>
              <p className="mt-4 text-xs font-medium text-purple-100/80 sm:text-sm">
                {loading ? "Loading live jobs…" : `${jobs.length} live jobs · ${companiesCount} companies${lastFetchedAt ? ` · Updated ${timeAgo(lastFetchedAt)}` : ""}`}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                onClick={() => load(false)}
                className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold backdrop-blur transition hover:bg-white/25"
              >
                <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} /> Refresh now
              </button>
              {userData && (
                <Link to="/jobs/add" className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-amber-950 shadow-lg transition hover:scale-105 hover:bg-amber-300">
                  <Plus size={16} /> Post a job
                </Link>
              )}
            </div>
          </div>
        </motion.div>

        {/* ── FILTERS ──────────────────────────────────────────── */}
        <div className={`sticky top-20 z-30 mb-6 rounded-2xl border p-4 backdrop-blur-xl ${cardCls}`}>
          <div className="grid gap-3 md:grid-cols-[1.6fr_1fr_1fr_1fr_1fr]">
            <label className="relative">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-purple-300" />
              <input
                value={filters.q}
                onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
                placeholder="Search role, company, place…"
                aria-label="Search jobs"
                className={`w-full rounded-xl border py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-[#EC4899] ${isDark ? "border-[#EC4899]/25 bg-[#190730]/70 text-purple-100 placeholder:text-slate-500" : "border-fuchsia-200 bg-white text-[#240B47]"}`}
              />
            </label>
            <select aria-label="Job type" className={selectCls(isDark)} value={filters.type} onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value }))}>
              <option value="all">All types</option>
              <option value="Internship">Internship</option>
              <option value="Full-time">Full-time</option>
              <option value="Contract">Contract</option>
            </select>
            <select aria-label="Workplace" className={selectCls(isDark)} value={filters.workplace} onChange={(e) => setFilters((f) => ({ ...f, workplace: e.target.value }))}>
              <option value="all">Any workplace</option>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Onsite">Onsite</option>
            </select>
            <select aria-label="Minimum package" className={selectCls(isDark)} value={filters.minLpa} onChange={(e) => setFilters((f) => ({ ...f, minLpa: e.target.value }))}>
              <option value="">Any package</option>
              <option value="10">10+ LPA</option>
              <option value="20">20+ LPA</option>
              <option value="30">30+ LPA</option>
            </select>
            <select aria-label="Sort jobs" className={selectCls(isDark)} value={filters.sort} onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value }))}>
              <option value="newest">Newest first</option>
              <option value="package">Highest package</option>
            </select>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <p className={`text-xs ${muted}`}>{visibleJobs.length} opening{visibleJobs.length === 1 ? "" : "s"} right now</p>
            <button
              onClick={() => setSavedOnly((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${savedOnly ? "bg-[#EC4899] text-white" : isDark ? "bg-white/10 text-purple-200 hover:bg-white/15" : "bg-fuchsia-50 text-[#3B0764] hover:bg-fuchsia-200"}`}
            >
              <Bookmark size={13} fill={savedOnly ? "currentColor" : "none"} /> Saved only ({savedIds.length})
            </button>
          </div>
        </div>

        {/* ── RESULTS ──────────────────────────────────────────── */}
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className={`h-56 animate-pulse rounded-2xl border ${cardCls}`} />
            ))}
          </div>
        ) : visibleJobs.length === 0 ? (
          <div className={`rounded-3xl border p-10 text-center ${cardCls}`}>
            <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EC4899]/15 text-[#EC4899]"><Briefcase size={26} /></span>
            <h3 className={`text-lg font-semibold ${isDark ? "text-white" : "text-[#190730]"}`}>No live jobs match right now</h3>
            <p className={`mx-auto mt-2 max-w-md text-sm ${muted}`}>
              New jobs arrive automatically every hour. Try a wider package filter, or post a verified campus drive yourself.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              <button onClick={() => setFilters((f) => ({ ...f, minLpa: "", q: "" }))} className="rounded-xl bg-linear-to-r from-[#9333EA] to-[#EC4899] px-5 py-2.5 text-sm font-semibold text-white transition hover:scale-105">
                Show all packages
              </button>
              {userData && (
                <Link to="/jobs/add" className={`inline-flex items-center gap-1.5 rounded-xl border px-5 py-2.5 text-sm font-semibold ${isDark ? "border-[#EC4899]/40 text-purple-200" : "border-purple-200 text-[#BE185D]"}`}>
                  <Plus size={15} /> Post a job
                </Link>
              )}
            </div>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleJobs.map((job, i) => (
              <motion.article
                key={job._id}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i, 8) * 0.05, duration: 0.4 }}
                whileHover={{ y: -5 }}
                onClick={() => setSelected(job)}
                className={`group flex cursor-pointer flex-col rounded-2xl border p-5 transition-shadow hover:shadow-xl hover:shadow-[#EC4899]/10 ${cardCls}`}
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-linear-to-br text-sm font-bold text-white shadow-lg ${gradientFor(job.company)}`}>
                      {initials(job.company)}
                    </span>
                    <div className="min-w-0">
                      <p className={`flex items-center gap-1 truncate text-sm font-semibold ${isDark ? "text-white" : "text-[#190730]"}`}>
                        <span className="truncate">{job.company}</span>
                        {job.source === "admin" && <BadgeCheck size={15} className="shrink-0 text-[#EC4899]" />}
                      </p>
                      <p className={`truncate text-xs ${muted}`}>{SOURCE_LABEL[job.source] || "CampusLoop"}</p>
                    </div>
                  </div>
                  <button
                    onClick={(e) => toggleSave(e, job._id)}
                    aria-label={savedIds.includes(job._id) ? "Remove from saved jobs" : "Save this job"}
                    className={`shrink-0 rounded-lg p-2 transition hover:scale-110 ${savedIds.includes(job._id) ? "bg-[#EC4899]/15 text-[#EC4899]" : isDark ? "text-purple-300 hover:bg-white/10" : "text-purple-300 hover:bg-fuchsia-50"}`}
                  >
                    <Bookmark size={17} fill={savedIds.includes(job._id) ? "currentColor" : "none"} />
                  </button>
                </div>

                <h3 className={`mb-2 line-clamp-2 min-h-10 font-semibold ${isDark ? "text-white" : "text-[#190730]"}`}>{job.title}</h3>

                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    <IndianRupee size={14} />{formatPackage(job).replace("₹", "")}
                  </span>
                  {deadlinePill(job)}
                </div>

                <div className={`mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs ${muted}`}>
                  {job.location && <span className="inline-flex items-center gap-1"><MapPin size={13} /> {job.location}</span>}
                  <span className="inline-flex items-center gap-1"><Clock size={13} /> {timeAgo(job.postedAt)}</span>
                </div>

                <div className="mb-4 flex flex-wrap gap-1.5">
                  {job.type && <span className="rounded-full bg-[#EC4899]/12 px-2.5 py-1 text-[11px] font-semibold text-[#9333EA] dark:bg-[#EC4899]/15 dark:text-pink-300">{job.type}</span>}
                  {job.workplace && <span className="rounded-full bg-violet-500/12 px-2.5 py-1 text-[11px] font-semibold text-violet-600 dark:bg-violet-500/15 dark:text-violet-300">{job.workplace}</span>}
                  {(job.tags || []).slice(0, 2).map((t) => (
                    <span key={t} className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${isDark ? "bg-white/8 text-fuchsia-200" : "bg-fuchsia-50 text-[#4C1D95]"}`}>{t}</span>
                  ))}
                </div>

                <div className="mt-auto flex gap-2">
                  <a
                    href={job.applyUrl}
                    target="_blank" rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-linear-to-r from-[#9333EA] to-[#EC4899] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#EC4899]/25 transition hover:scale-[1.02]"
                  >
                    Apply Now <ExternalLink size={14} />
                  </a>
                  <Link
                    to="/ai-interview/start"
                    onClick={(e) => e.stopPropagation()}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition hover:scale-[1.02] ${isDark ? "border-[#EC4899]/40 text-purple-200 hover:bg-white/5" : "border-purple-200 text-[#BE185D] hover:bg-[#FAF5FF]"}`}
                  >
                    <Briefcase size={15} /> AI Practice
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        )}

        {/* ── BOTTOM CTA ───────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5 }}
          className="relative mt-10 overflow-hidden rounded-3xl bg-linear-to-br from-[#9333EA] via-[#EC4899] to-[#FF5A5F] px-6 py-9 text-center text-white shadow-2xl shadow-[#190730]/25 sm:px-10"
        >
          <div className="pointer-events-none absolute -left-8 -top-10 h-40 w-40 rounded-full border border-white/20" />
          <div className="relative">
            <p className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              <Sparkles size={13} /> Always free · Unlimited
            </p>
            <h2 className="text-2xl font-bold sm:text-3xl">Found a dream job? Rehearse it first 🎙️</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-purple-100/90">
              Practice role-based voice interviews, upload your resume, and get an instant score report — free forever.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link to="/ai-interview/start" className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-[#BE185D] shadow-lg transition hover:scale-105">
                <Briefcase size={17} /> Start free AI interview
              </Link>
              <Link to="/note" className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3 font-semibold text-amber-950 shadow-lg transition hover:scale-105 hover:bg-amber-300">
                <Building2 size={17} /> Generate free AI notes
              </Link>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ── JOB DETAIL MODAL ───────────────────────────────────── */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-[70] flex items-end justify-center bg-black/60 p-4 backdrop-blur-sm sm:items-center"
          >
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.98 }}
              transition={{ duration: 0.3 }}
              onClick={(e) => e.stopPropagation()}
              className={`relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl border p-6 shadow-2xl sm:p-8 ${isDark ? "border-[#EC4899]/25 bg-[#190730] text-white" : "border-fuchsia-200 bg-white text-[#190730]"}`}
            >
              <button onClick={() => setSelected(null)} aria-label="Close job details" className={`absolute right-4 top-4 rounded-lg p-2 transition hover:scale-110 ${isDark ? "hover:bg-white/10" : "hover:bg-fuchsia-50"}`}>
                <X size={19} />
              </button>

              <div className="mb-5 flex items-center gap-3.5 pr-10">
                <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br text-base font-bold text-white shadow-lg ${gradientFor(selected.company)}`}>
                  {initials(selected.company)}
                </span>
                <div className="min-w-0">
                  <h3 className="truncate text-xl font-bold">{selected.title}</h3>
                  <p className={`flex items-center gap-1 truncate text-sm ${muted}`}>
                    {selected.company}
                    {selected.source === "admin" && <BadgeCheck size={15} className="shrink-0 text-[#EC4899]" />}
                    <span>· {SOURCE_LABEL[selected.source] || "CampusLoop"}</span>
                  </p>
                </div>
              </div>

              <div className={`mb-5 grid grid-cols-2 gap-3 rounded-2xl border p-4 text-sm sm:grid-cols-4 ${isDark ? "border-white/10 bg-white/[0.04]" : "border-fuchsia-200 bg-[#FAF5FF]"}`}>
                <div><p className={`text-[11px] font-semibold uppercase tracking-wide ${muted}`}>Package</p><p className="mt-0.5 font-bold text-emerald-600 dark:text-emerald-400">{formatPackage(selected)}</p></div>
                <div><p className={`text-[11px] font-semibold uppercase tracking-wide ${muted}`}>Location</p><p className="mt-0.5 font-semibold">{selected.location || "—"}</p></div>
                <div><p className={`text-[11px] font-semibold uppercase tracking-wide ${muted}`}>Type</p><p className="mt-0.5 font-semibold">{[selected.type, selected.workplace].filter(Boolean).join(" · ") || "—"}</p></div>
                <div><p className={`text-[11px] font-semibold uppercase tracking-wide ${muted}`}>{selected.deadline ? "Deadline" : "Posted"}</p><p className="mt-0.5 font-semibold">{selected.deadline ? `${new Date(selected.deadline).toLocaleDateString("en-IN")} ${deadlinePill(selected) ? "" : ""}` : timeAgo(selected.postedAt)}</p></div>
              </div>

              {selected.description ? (
                <p className={`whitespace-pre-line text-sm leading-relaxed ${isDark ? "text-purple-100/90" : "text-[#4C1D95]"}`}>{selected.description}</p>
              ) : (
                <p className={`text-sm ${muted}`}>Open the official posting for the full job description, skills and hiring process.</p>
              )}

              {(selected.tags || []).length > 0 && (
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {selected.tags.map((t) => (
                    <span key={t} className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${isDark ? "bg-white/10 text-fuchsia-200" : "bg-fuchsia-50 text-[#4C1D95]"}`}>{t}</span>
                  ))}
                </div>
              )}

              <div className="mt-7 flex flex-wrap gap-2.5">
                <a href={selected.applyUrl} target="_blank" rel="noopener noreferrer" className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-linear-to-r from-[#9333EA] to-[#EC4899] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#EC4899]/25 transition hover:scale-[1.02]">
                  Apply Now <ExternalLink size={15} />
                </a>
                <Link to="/ai-interview/start" className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-5 py-3 text-sm font-semibold ${isDark ? "border-[#EC4899]/40 text-purple-200 hover:bg-white/5" : "border-purple-200 text-[#BE185D] hover:bg-[#FAF5FF]"}`}>
                  <Briefcase size={15} /> Practice AI Interview
                </Link>
                <button onClick={(e) => toggleSave(e, selected._id)} aria-label="Save this job" className={`inline-flex items-center justify-center rounded-xl border px-3.5 py-3 transition hover:scale-105 ${savedIds.includes(selected._id) ? "border-[#EC4899]/50 bg-[#EC4899]/15 text-[#EC4899]" : isDark ? "border-white/15 text-fuchsia-200" : "border-fuchsia-200 text-[#4C1D95]"}`}>
                  <Bookmark size={17} fill={savedIds.includes(selected._id) ? "currentColor" : "none"} />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Jobs;
