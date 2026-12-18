import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { FileText, Briefcase, Sparkles, Infinity as InfinityIcon } from "lucide-react";

const HomeFreeStrip = () => {
  const { userData } = useSelector((state) => state.user);

  return (
    <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 sm:pb-20">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6 }}
        className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#9333EA] via-[#EC4899] to-[#FF5A5F] px-6 py-10 text-center text-white shadow-2xl shadow-[#190730]/30 sm:px-10"
      >
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full border border-white/20" />
        <div className="pointer-events-none absolute -bottom-14 -left-8 h-48 w-48 rounded-full border border-white/15" />

        <div className="relative">
          <p className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
            <Sparkles size={14} /> 100% FREE — NO CHARGES, EVER
          </p>
          <h2 className="text-2xl font-bold sm:text-3xl">
            {userData ? "All AI features are free for you" : "Everything is free on CampusLoop"}
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-purple-100/90 sm:text-base">
            Generate unlimited AI notes and practice unlimited AI interviews — no charges, no balance, nothing to buy.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-sm font-medium">
              <FileText size={15} /> AI Notes · Free
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-sm font-medium">
              <Briefcase size={15} /> AI Interview · Free
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-sm font-medium">
              <InfinityIcon size={15} /> Unlimited use
            </span>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/note"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-[#BE185D] shadow-lg transition hover:scale-105"
            >
              <FileText size={18} /> Generate free AI notes
            </Link>
            <Link
              to="/ai-interview/start"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3 font-semibold text-amber-950 shadow-lg transition hover:scale-105 hover:bg-amber-300"
            >
              <Briefcase size={18} /> Start free AI interview
            </Link>
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default HomeFreeStrip;
