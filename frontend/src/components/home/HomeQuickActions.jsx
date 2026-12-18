import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { MapPin, Building2, Brain, Briefcase, ArrowRight, Sparkles } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

const ACTIONS = [
  {
    title: "Post Lost / Found",
    desc: "Lost something on campus, or found an item? Post it in seconds so its owner can find you.",
    icon: MapPin,
    link: "/lost-found/add",
    cta: "Post an item",
    cost: "Free",
  },
  {
    title: "Jobs & Internships",
    desc: "Live openings with 20+ LPA packages that refresh themselves — apply in one tap, then practice the interview free.",
    icon: Building2,
    link: "/jobs",
    cta: "Explore jobs",
    cost: "20+ LPA",
  },
  {
    title: "Generate AI Notes",
    desc: "Type any topic and get exam-ready notes with diagrams and charts — powered by AI.",
    icon: Brain,
    link: "/note",
    cta: "Generate notes",
    cost: "Free",
  },
  {
    title: "Practice AI Interview",
    desc: "Upload your resume, face role-based AI questions with a timer, and get a detailed score report.",
    icon: Briefcase,
    link: "/ai-interview/start",
    cta: "Start interview",
    cost: "Free",
  },
];

const HomeQuickActions = () => {
  const { isDark } = useTheme();
  const { userData } = useSelector((state) => state.user);

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6 }}
        className="mb-10 flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <h2 className={`text-2xl font-bold sm:text-3xl ${isDark ? "text-white" : "text-[#190730]"}`}>
            What do you want to do today?
          </h2>
          <p className={`mt-2 max-w-xl text-sm sm:text-base ${isDark ? "text-purple-200/80" : "text-[#4C1D95]"}`}>
            One tap to the tools students use every day on CampusLoop.
          </p>
        </div>
        {userData && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-4 py-2 text-sm font-semibold text-emerald-600 dark:text-emerald-300">
            <Sparkles size={16} /> Free forever · Unlimited AI
          </span>
        )}
      </motion.div>

      <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-4">
        {ACTIONS.map((a, i) => {
          const Icon = a.icon;
          return (
            <motion.div
              key={a.title}
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ delay: i * 0.08, duration: 0.5 }}
              whileHover={{ y: -6 }}
              className={`group flex flex-col rounded-2xl border p-6 shadow-sm transition ${
                isDark
                  ? "border-[#EC4899]/20 bg-white/5 hover:shadow-[#EC4899]/20"
                  : "border-fuchsia-200 bg-white hover:shadow-fuchsia-200/50"
              }`}
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-linear-to-br from-[#9333EA] to-[#EC4899] text-white shadow-lg shadow-[#EC4899]/30">
                  <Icon size={22} />
                </span>
                <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${a.cost === "Free" ? "bg-emerald-500/15 text-emerald-500" : "bg-amber-500/15 text-amber-600 dark:text-amber-300"}`}>
                  {a.cost}
                </span>
              </div>
              <h3 className={`mb-2 text-lg font-semibold ${isDark ? "text-white" : "text-[#190730]"}`}>{a.title}</h3>
              <p className={`mb-5 flex-1 text-sm leading-relaxed ${isDark ? "text-purple-200/80" : "text-[#4C1D95]"}`}>{a.desc}</p>
              <Link to={a.link} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#EC4899] transition group-hover:gap-2.5 hover:text-[#9333EA]">
                {a.cta} <ArrowRight size={16} />
              </Link>
            </motion.div>
          );
        })}
      </div>

      {!userData && (
        <p className={`mt-6 text-center text-sm ${isDark ? "text-purple-200/70" : "text-slate-500"}`}>
          New to CampusLoop?{" "}
          <Link to="/register" className="font-semibold text-[#EC4899] hover:text-[#9333EA]">
            Create a free account
          </Link>{" "}
          and start using every feature <span className="font-semibold text-emerald-600 dark:text-emerald-300">completely free — no charges, ever</span>.
        </p>
      )}
    </section>
  );
};

export default HomeQuickActions;
