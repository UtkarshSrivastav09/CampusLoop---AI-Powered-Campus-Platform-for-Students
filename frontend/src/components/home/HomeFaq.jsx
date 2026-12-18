import React, { useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

const FAQS = [
  {
    q: "Is CampusLoop free to use?",
    a: "Yes — everything on CampusLoop is completely free. Creating an account, posting lost/found items, browsing live jobs & internships, chatting, generating AI notes and practicing AI interviews cost nothing. There are no charges, no subscriptions and nothing to buy.",
  },
  {
    q: "Are the AI features really unlimited?",
    a: "Yes. Signed-in students can generate as many AI study notes and mock interviews as they like, completely free. Just sign in and start — no balance to maintain and nothing to purchase.",
  },
  {
    q: "How does a Lost & Found claim work?",
    a: "When you find an item or lose one, post it with a photo and location. Another student can submit a claim with identifying details (and a photo of their own item). The post owner reviews the claim details, gives a score and approves or rejects it — nothing is handed over without the owner's approval.",
  },
  {
    q: "Are the jobs really live and up to date?",
    a: "Yes — new jobs are fetched automatically every hour and the page refreshes itself every minute, so you only see live openings (expired ones hide themselves). Use the 20+ LPA filter for high-package roles, apply on the official company page in one tap, then practice that interview free with voice AI.",
  },
  {
    q: "Who can join CampusLoop?",
    a: "Students can sign up with email/password or Google sign-in. Every account is tied to a real student profile (name, phone, photo) so the community stays accountable and safe.",
  },
  {
    q: "How does the AI interview practice work?",
    a: "Choose a role, experience level and interview mode, optionally upload your resume PDF, then answer timed AI questions by voice or text. At the end you get a report scoring confidence, communication and correctness.",
  },
];

const HomeFaq = () => {
  const { isDark } = useTheme();
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6 }}
        className="mb-10 text-center"
      >
        <h2 className={`text-2xl font-bold sm:text-3xl ${isDark ? "text-white" : "text-[#190730]"}`}>
          Frequently asked questions
        </h2>
        <p className={`mt-2 text-sm sm:text-base ${isDark ? "text-purple-200/80" : "text-[#4C1D95]"}`}>
          Everything students usually ask before joining.
        </p>
      </motion.div>

      <div className="space-y-3">
        {FAQS.map((item, i) => {
          const open = openIndex === i;
          return (
            <div
              key={item.q}
              className={`overflow-hidden rounded-2xl border transition ${
                open
                  ? "border-[#EC4899]/40 shadow-lg shadow-[#EC4899]/10"
                  : isDark
                    ? "border-white/10 bg-white/[0.03]"
                    : "border-fuchsia-200 bg-white"
              }`}
            >
              <button
                onClick={() => setOpenIndex(open ? -1 : i)}
                aria-expanded={open}
                className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
              >
                <span className={`font-semibold ${isDark ? "text-white" : "text-[#240B47]"}`}>{item.q}</span>
                <ChevronDown
                  size={18}
                  className={`shrink-0 text-[#EC4899] transition-transform duration-300 ${open ? "rotate-180" : ""}`}
                />
              </button>
              {open && (
                <p className={`px-5 pb-5 text-sm leading-relaxed ${isDark ? "text-purple-200/85" : "text-[#4C1D95]"}`}>
                  {item.a}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default HomeFaq;
