import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { MapPin, ShoppingBag, Brain, Briefcase, ArrowRight, Coins } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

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
    title: "Sell an Item",
    desc: "Sell old books, gadgets and daily-use items to verified students in your campus marketplace.",
    icon: ShoppingBag,
    link: "/sell/add",
    cta: "Start selling",
    cost: "Free",
  },
  {
    title: "Generate AI Notes",
    desc: "Type any topic and get exam-ready notes with diagrams and charts — powered by AI.",
    icon: Brain,
    link: "/note",
    cta: "Generate notes",
    cost: "10 credits",
  },
  {
    title: "Practice AI Interview",
    desc: "Upload your resume, face role-based AI questions with a timer, and get a detailed score report.",
    icon: Briefcase,
    link: "/ai-interview/start",
    cta: "Start interview",
    cost: "50 credits",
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
          <h2 className={`text-2xl font-bold sm:text-3xl ${isDark ? "text-white" : "text-slate-900"}`}>
            What do you want to do today?
          </h2>
          <p className={`mt-2 max-w-xl text-sm sm:text-base ${isDark ? "text-blue-200/80" : "text-slate-600"}`}>
            One tap to the tools students use every day on CampusLoop.
          </p>
        </div>
        {userData && (
          <Link
            to="/pricing"
            className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-4 py-2 text-sm font-semibold text-amber-600 transition hover:bg-amber-400/25 dark:text-amber-300"
          >
            <Coins size={16} /> {userData.credits ?? 0} credits
          </Link>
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
                  ? "border-blue-500/20 bg-white/5 hover:shadow-blue-500/20"
                  : "border-slate-200 bg-white hover:shadow-slate-300/50"
              }`}
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-linear-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/30">
                  <Icon size={22} />
                </span>
                <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${a.cost === "Free" ? "bg-emerald-500/15 text-emerald-500" : "bg-amber-500/15 text-amber-600 dark:text-amber-300"}`}>
                  {a.cost}
                </span>
              </div>
              <h3 className={`mb-2 text-lg font-semibold ${isDark ? "text-white" : "text-slate-900"}`}>{a.title}</h3>
              <p className={`mb-5 flex-1 text-sm leading-relaxed ${isDark ? "text-blue-200/80" : "text-slate-600"}`}>{a.desc}</p>
              <Link to={a.link} className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-500 transition group-hover:gap-2.5 hover:text-blue-600">
                {a.cta} <ArrowRight size={16} />
              </Link>
            </motion.div>
          );
        })}
      </div>

      {!userData && (
        <p className={`mt-6 text-center text-sm ${isDark ? "text-blue-200/70" : "text-slate-500"}`}>
          New to CampusLoop?{" "}
          <Link to="/register" className="font-semibold text-blue-500 hover:text-blue-600">
            Create a free account
          </Link>{" "}
          and get <span className="font-semibold text-amber-600 dark:text-amber-300">150 free credits</span>.
        </p>
      )}
    </section>
  );
};

export default HomeQuickActions;
