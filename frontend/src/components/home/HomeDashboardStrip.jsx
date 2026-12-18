import React, { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { Package, ClipboardList, BellRing, FileText, Briefcase, BadgeCheck } from "lucide-react";
import { serverUrl } from "../../main";
import { useTheme } from "../../context/ThemeContext";

const get = (url) => axios.get(`${serverUrl}${url}`, { withCredentials: true }).then((r) => r.data);

/**
 * Personal dashboard strip shown on Home only for signed-in users:
 * profile completeness, activity counts, and continue-links.
 */
const HomeDashboardStrip = () => {
  const { isDark } = useTheme();
  const { userData } = useSelector((state) => state.user);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (!userData?._id) return;
    let cancelled = false;
    const load = async () => {
      const [myPosts, liveJobs, myClaims, claimRequests, notes, interviews] =
        await Promise.allSettled([
          get("/api/item/mine"),
          get("/api/jobs?limit=1"),
          get("/api/item/claim/my"),
          get("/api/item/claimed-request"),
          get("/api/notes/getnotes"),
          get("/api/interview/my-interviews"),
        ]);
      if (cancelled) return;
      const val = (r) => (r.status === "fulfilled" ? r.value : null);
      const notesData = val(notes);
      const interviewsData = val(interviews);
      const requestsData = val(claimRequests);
      setStats({
        myPosts: val(myPosts)?.count ?? val(myPosts)?.items?.length ?? null,
        liveJobs: val(liveJobs)?.total ?? val(liveJobs)?.jobs?.length ?? null,
        myClaims: val(myClaims)?.claims?.length ?? null,
        pendingClaims:
          requestsData?.claims?.filter((c) => c.status === "pending").length ?? null,
        notesCount: notesData?.notes?.length ?? null,
        latestNote: notesData?.notes?.[0] || null,
        interviewsCount: interviewsData?.interviews?.length ?? null,
        latestInterview: interviewsData?.interviews?.[0] || null,
      });
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [userData?._id]);

  if (!userData) return null;

  const completeness =
    [userData.name, userData.email, userData.phone, userData.ProfileImage, userData.CoverImage].filter(Boolean)
      .length * 20;

  const tiles = [
    { icon: Briefcase, label: "Live jobs", value: stats?.liveJobs, link: "/jobs", accent: "text-[#EC4899]" },
    { icon: Package, label: "My lost/found posts", value: stats?.myPosts, link: "/all-lost-found-items", accent: "text-emerald-500" },
    { icon: ClipboardList, label: "My claims", value: stats?.myClaims, link: "/item/myclaim", accent: "text-[#FF5A5F]" },
    {
      icon: BellRing,
      label: "Pending claim requests",
      value: stats?.pendingClaims,
      link: "/item/claim-request",
      accent: "text-rose-500",
      highlight: (stats?.pendingClaims || 0) > 0,
    },
    { icon: FileText, label: "AI notes generated", value: stats?.notesCount, link: "/notes/history", accent: "text-[#EC4899]" },
    { icon: Briefcase, label: "Mock interviews", value: stats?.interviewsCount, link: "/ai-interview/history", accent: "text-violet-500" },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className={`overflow-hidden rounded-3xl border shadow-lg ${
          isDark ? "border-[#EC4899]/25 bg-white/5" : "border-fuchsia-200 bg-white"
        }`}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-linear-to-r from-[#9333EA] via-[#EC4899] to-[#FF5A5F] px-6 py-5 text-white">
          <div>
            <p className="flex items-center gap-1.5 text-lg font-bold sm:text-xl">
              Welcome back, {(userData.name || "Student").split(" ")[0]}
              <BadgeCheck size={18} className="text-pink-300" />
            </p>
            <p className="text-sm text-purple-100/85">{userData.email}</p>
          </div>
          <Link
            to="/profile"
            className="w-full min-w-52 max-w-xs rounded-xl bg-white/15 px-4 py-3 backdrop-blur transition hover:bg-white/25 sm:w-auto"
          >
            <div className="mb-1.5 flex items-center justify-between text-xs font-medium">
              <span>Profile {completeness}% complete</span>
              <span>{completeness === 100 ? "All set 🎉" : "Complete it →"}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-linear-to-r from-pink-300 to-emerald-300 transition-all duration-700"
                style={{ width: `${completeness}%` }}
              />
            </div>
          </Link>
        </div>

        {/* Stat tiles */}
        <div className="grid grid-cols-2 gap-3 p-4 sm:p-6 lg:grid-cols-6">
          {tiles.map((t) => {
            const Icon = t.icon;
            return (
              <Link
                key={t.label}
                to={t.link}
                className={`group rounded-2xl border p-4 text-center transition hover:-translate-y-0.5 ${
                  t.highlight
                    ? "border-rose-500/40 bg-rose-500/10"
                    : isDark
                      ? "border-white/10 bg-white/[0.03] hover:bg-white/10"
                      : "border-fuchsia-200 bg-[#FAF5FF] hover:bg-fuchsia-50"
                }`}
              >
                <Icon size={20} className={`mx-auto mb-2 ${t.accent} transition group-hover:scale-110`} />
                <div className={`text-xl font-extrabold ${isDark ? "text-white" : "text-[#190730]"}`}>
                  {t.value === null || t.value === undefined ? "–" : t.value}
                </div>
                <div className={`mt-0.5 text-[11px] leading-tight ${isDark ? "text-purple-200/70" : "text-slate-500"}`}>
                  {t.label}
                </div>
              </Link>
            );
          })}
        </div>

        {/* Continue where you left off */}
        {(stats?.latestNote || stats?.latestInterview) && (
          <div className={`flex flex-wrap gap-3 border-t px-6 py-4 text-sm ${isDark ? "border-white/10" : "border-fuchsia-50"}`}>
            {stats.latestNote && (
              <span className={isDark ? "text-purple-200/85" : "text-[#4C1D95]"}>
                📝 Latest note: <span className="font-semibold">{stats.latestNote.topic}</span>{" "}
                <Link to="/notes/history" className="font-medium text-[#EC4899] hover:underline">Continue →</Link>
              </span>
            )}
            {stats.latestInterview && (
              <span className={isDark ? "text-purple-200/85" : "text-[#4C1D95]"}>
                🎙️ Last interview: <span className="font-semibold">{stats.latestInterview.role}</span>
                {typeof stats.latestInterview.finalScore === "number" && (
                  <> · Score <span className="font-semibold">{stats.latestInterview.finalScore}</span></>
                )}{" "}
                <Link to="/ai-interview/history" className="font-medium text-[#EC4899] hover:underline">View report →</Link>
              </span>
            )}
          </div>
        )}
      </motion.div>
    </section>
  );
};

export default HomeDashboardStrip;
