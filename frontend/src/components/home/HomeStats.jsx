import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { Users, Package, BadgeCheck, Briefcase, ShieldCheck, MapPin, MessageCircle, Sparkles } from "lucide-react";
import { serverUrl } from "../../main";
import { useTheme } from "../../context/ThemeContext";

/* Animated number that counts up when it scrolls into view. */
const Counter = ({ value }) => {
  const ref = useRef(null);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        observer.disconnect();
        const duration = 1200;
        const start = performance.now();
        const tick = (now) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          setDisplay(Math.round(value * eased));
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [value]);

  return <span ref={ref}>{display.toLocaleString("en-IN")}</span>;
};

const HomeStats = () => {
  const { isDark } = useTheme();
  const [stats, setStats] = useState({ students: 0, totalPosts: 0, resolved: 0, jobs: 0 });

  useEffect(() => {
    let cancelled = false;
    axios
      .get(`${serverUrl}/api/user/stats`, { withCredentials: true })
      .then((res) => {
        if (!cancelled) setStats((prev) => res.data || prev);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const cards = [
    { icon: Users, value: stats.students, label: "Registered students" },
    { icon: Package, value: stats.totalPosts, label: "Lost & found posts" },
    { icon: BadgeCheck, value: stats.resolved, label: "Items claimed / resolved" },
    { icon: Briefcase, value: stats.jobs, label: "Live jobs & internships" },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((c, i) => {
          const Icon = c.icon;
          return (
            <motion.div
              key={c.label}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: i * 0.07, duration: 0.45 }}
              className={`rounded-2xl border p-6 text-center shadow-sm ${
                isDark ? "border-[#EC4899]/20 bg-white/5" : "border-fuchsia-200 bg-white"
              }`}
            >
              <span className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-linear-to-br from-[#9333EA] to-[#EC4899] text-white shadow-lg shadow-[#EC4899]/30">
                <Icon size={20} />
              </span>
              <div className={`text-3xl font-extrabold ${isDark ? "text-white" : "text-[#190730]"}`}>
                <Counter value={c.value || 0} />
              </div>
              <p className={`mt-1 text-xs sm:text-sm ${isDark ? "text-purple-200/80" : "text-[#4C1D95]"}`}>{c.label}</p>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};

export const HomeTrustStrip = () => {
  const { isDark } = useTheme();
  const items = [
    { icon: ShieldCheck, label: "Owner-approved claims", desc: "Nothing is handed over without the owner's OK" },
    { icon: MapPin, label: "Meet safely on campus", desc: "Public, familiar pickup points" },
    { icon: MessageCircle, label: "Chat inside the app", desc: "No need to share your personal number" },
    { icon: Sparkles, label: "100% free forever", desc: "No charges, no subscriptions, nothing to buy" },
  ];
  return (
    <section className={`border-y ${isDark ? "border-[#EC4899]/15 bg-white/[0.02]" : "border-fuchsia-200 bg-[#FAF5FF]"}`}>
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        {items.map((it) => {
          const Icon = it.icon;
          return (
            <div key={it.label} className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EC4899]/15 text-[#EC4899]">
                <Icon size={19} />
              </span>
              <div>
                <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-[#240B47]"}`}>{it.label}</p>
                <p className={`text-xs ${isDark ? "text-purple-200/70" : "text-slate-500"}`}>{it.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default HomeStats;
