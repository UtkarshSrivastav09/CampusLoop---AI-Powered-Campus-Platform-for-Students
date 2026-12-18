import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Briefcase, MapPin, ArrowRight, ExternalLink, IndianRupee } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { fetchJobs } from "../../servers/api";

const fmtNum = (n) => {
  const v = Number(n);
  return Number.isInteger(v) ? String(v) : String(Math.round(v * 10) / 10);
};

const LiveJobs = () => {
  const { isDark } = useTheme();
  const [jobs, setJobs] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchJobs({ limit: 3 }).then((data) => {
      if (!cancelled) setJobs(Array.isArray(data?.jobs) ? data.jobs : []);
    });
    return () => { cancelled = true; };
  }, []);

  if (!jobs || jobs.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.5 }}
        className="mb-6 flex flex-wrap items-end justify-between gap-3"
      >
        <div>
          <p className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-emerald-500">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            Live now · Auto-updated
          </p>
          <h2 className={`text-2xl font-bold sm:text-3xl ${isDark ? "text-white" : "text-[#190730]"}`}>
            Latest jobs &amp; internships
          </h2>
        </div>
        <Link to="/jobs" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#EC4899] transition hover:gap-2.5 hover:text-[#9333EA]">
          View all jobs <ArrowRight size={16} />
        </Link>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {jobs.map((job, i) => (
          <motion.div
            key={job._id}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ delay: i * 0.08, duration: 0.45 }}
          >
            <Link
              to="/jobs"
              className={`group flex h-full flex-col rounded-2xl border p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-[#EC4899]/10 ${
                isDark ? "border-[#EC4899]/20 bg-white/5" : "border-fuchsia-200 bg-white"
              }`}
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9333EA] dark:text-pink-300">
                  <Briefcase size={15} /> {job.company}
                </span>
                {job.salaryMaxLpa ? (
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                    <IndianRupee size={12} />{fmtNum(job.salaryMaxLpa)} LPA
                  </span>
                ) : job.salaryText ? (
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">{job.salaryText}</span>
                ) : null}
              </div>
              <h3 className={`mb-2 line-clamp-2 font-semibold ${isDark ? "text-white" : "text-[#190730]"}`}>{job.title}</h3>
              <p className={`mb-4 flex items-center gap-1 text-xs ${isDark ? "text-purple-200/70" : "text-slate-500"}`}>
                <MapPin size={13} /> {job.location || "India"}
                {job.type && <span className="ml-2 rounded-full bg-[#EC4899]/12 px-2 py-0.5 font-semibold text-[#9333EA] dark:bg-[#EC4899]/15 dark:text-pink-300">{job.type}</span>}
              </p>
              <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-[#EC4899] transition group-hover:gap-2.5">
                Apply now <ExternalLink size={14} />
              </span>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default LiveJobs;
