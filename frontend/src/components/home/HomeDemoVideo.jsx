import React from "react";
import { motion } from "framer-motion";
import { PlayCircle } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import demoVideo from "../../assets/aiVideo.mp4";
import posterImage from "../../assets/aiImage.jpg";

const HomeDemoVideo = () => {
  const { isDark } = useTheme();

  return (
    <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6 }}
        className="mb-8 text-center"
      >
        <p className="mb-1 flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-widest text-blue-500">
          <PlayCircle size={16} /> Watch it work
        </p>
        <h2 className={`text-2xl font-bold sm:text-3xl ${isDark ? "text-white" : "text-slate-900"}`}>
          See CampusLoop in action
        </h2>
        <p className={`mx-auto mt-2 max-w-xl text-sm sm:text-base ${isDark ? "text-blue-200/80" : "text-slate-600"}`}>
          Lost & Found, Marketplace, AI notes and mock interviews — in one quick tour.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6 }}
        className="overflow-hidden rounded-3xl border border-blue-500/20 shadow-2xl shadow-blue-950/20"
      >
        {/* preload="none" + poster: the ~2.6 MB video downloads only on play */}
        <video
          src={demoVideo}
          poster={posterImage}
          controls
          preload="none"
          playsInline
          className="aspect-video w-full bg-black object-cover"
        >
          Your browser does not support the video tag.
        </video>
      </motion.div>
    </section>
  );
};

export default HomeDemoVideo;
