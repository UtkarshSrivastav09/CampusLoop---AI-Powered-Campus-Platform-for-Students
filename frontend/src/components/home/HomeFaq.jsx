import React, { useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

const FAQS = [
  {
    q: "Is CampusLoop free to use?",
    a: "Yes — creating an account, posting lost/found items, selling in the marketplace and chatting are completely free. New accounts also get 150 free credits to try the AI features.",
  },
  {
    q: "What are credits used for?",
    a: "Credits power the AI features: generating a set of smart study notes costs 10 credits, and one AI mock interview round costs 50 credits. You can top up anytime from the Pricing page via secure Stripe checkout.",
  },
  {
    q: "How does a Lost & Found claim work?",
    a: "When you find an item or lose one, post it with a photo and location. Another student can submit a claim with identifying details (and a photo of their own item). The post owner reviews the claim details, gives a score and approves or rejects it — nothing is handed over without the owner's approval.",
  },
  {
    q: "How do I sell safely in the Marketplace?",
    a: "Chat with the buyer/seller inside CampusLoop, agree on a public on-campus meeting point, inspect the item before paying, and mark the listing as sold/reserved once done. If anything looks wrong, report the listing from its page.",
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
        <h2 className={`text-2xl font-bold sm:text-3xl ${isDark ? "text-white" : "text-slate-900"}`}>
          Frequently asked questions
        </h2>
        <p className={`mt-2 text-sm sm:text-base ${isDark ? "text-blue-200/80" : "text-slate-600"}`}>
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
                  ? "border-blue-500/40 shadow-lg shadow-blue-500/10"
                  : isDark
                    ? "border-white/10 bg-white/[0.03]"
                    : "border-slate-200 bg-white"
              }`}
            >
              <button
                onClick={() => setOpenIndex(open ? -1 : i)}
                aria-expanded={open}
                className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
              >
                <span className={`font-semibold ${isDark ? "text-white" : "text-slate-800"}`}>{item.q}</span>
                <ChevronDown
                  size={18}
                  className={`shrink-0 text-blue-500 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
                />
              </button>
              {open && (
                <p className={`px-5 pb-5 text-sm leading-relaxed ${isDark ? "text-blue-200/85" : "text-slate-600"}`}>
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
