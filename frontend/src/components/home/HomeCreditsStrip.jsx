import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { Coins, FileText, Briefcase, Sparkles } from "lucide-react";

const HomeCreditsStrip = () => {
  const { userData } = useSelector((state) => state.user);

  return (
    <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 sm:pb-20">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6 }}
        className="relative overflow-hidden rounded-3xl bg-linear-to-br from-blue-600 via-indigo-600 to-violet-600 px-6 py-10 text-center text-white shadow-2xl shadow-blue-950/30 sm:px-10"
      >
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full border border-white/20" />
        <div className="pointer-events-none absolute -bottom-14 -left-8 h-48 w-48 rounded-full border border-white/15" />

        <div className="relative">
          <p className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
            <Sparkles size={14} /> AI CREDITS
          </p>
          {userData ? (
            <>
              <h2 className="text-2xl font-bold sm:text-3xl">You have {userData.credits ?? 0} credits</h2>
              <p className="mx-auto mt-2 max-w-lg text-sm text-blue-100/90 sm:text-base">
                Enough for smart notes and AI interview practice. Top up securely with Stripe whenever you need more.
              </p>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-bold sm:text-3xl">Get 150 free credits on signup</h2>
              <p className="mx-auto mt-2 max-w-lg text-sm text-blue-100/90 sm:text-base">
                Every new account starts with 150 credits — enough to generate notes and try a full AI interview, on us.
              </p>
            </>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-sm font-medium">
              <FileText size={15} /> AI Notes · 10 credits
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-sm font-medium">
              <Briefcase size={15} /> AI Interview · 50 credits
            </span>
          </div>

          <div className="mt-7">
            {userData ? (
              <Link
                to="/pricing"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3 font-semibold text-amber-950 shadow-lg transition hover:scale-105 hover:bg-amber-300"
              >
                <Coins size={18} /> Buy more credits
              </Link>
            ) : (
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3 font-semibold text-amber-950 shadow-lg transition hover:scale-105 hover:bg-amber-300"
              >
                <Coins size={18} /> Claim 150 free credits
              </Link>
            )}
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default HomeCreditsStrip;
