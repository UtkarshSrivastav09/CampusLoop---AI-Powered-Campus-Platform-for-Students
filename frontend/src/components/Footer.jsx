import React from "react"
import { Link } from "react-router-dom"
import { Mail, MapPin, Phone, Linkedin, Github } from "lucide-react"
import { useTheme } from "../context/ThemeContext"
import Logo from "./Logo"

const Footer = () => {
  const { isDark } = useTheme()

  return (
    <footer
      className={`relative overflow-hidden transition-colors duration-300 ${
        isDark
          ? "border-t border-fuchsia-500/20 bg-linear-to-br from-[#0E021D] via-[#190730] to-[#0E021D] text-white"
          : "border-t border-fuchsia-200 bg-linear-to-br from-white via-[#FAF5FF] to-white text-[#1E0B36]"
      }`}
    >
      {/* GLOW */}
      <div className="pointer-events-none absolute inset-0 flex justify-center">
        <div
          className={`w-72 h-72 sm:w-125 sm:h-125 blur-[160px] rounded-full ${
            isDark ? "bg-pink-600/20" : "bg-fuchsia-400/15"
          }`}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        {/* GRID */}
        <div className="grid gap-8 sm:gap-10 md:gap-12 grid-cols-1 sm:grid-cols-2 md:grid-cols-4">

          {/* BRAND */}
          <div>
            <div className="mb-4">
              <Logo markSize={44} textClassName="text-xl" showTagline />
            </div>

            <p
              className={`text-sm leading-relaxed ${
                isDark ? "text-gray-300" : "text-slate-600"
              }`}
            >
              CampusLoop helps students recover lost items, find jobs
              &amp; internships, and grow with AI-powered campus tools.
            </p>
          </div>

          {/* NAV */}
          <FooterCol
            title="Navigation"
            isDark={isDark}
            links={[
              { to: "/", label: "Home" },
              { to: "/lost-found", label: "Lost & Found" },
              { to: "/jobs", label: "Jobs & Internships" },
              { to: "/ai-interview", label: "AI Interview" },
              { to: "/ai-interview/history", label: "Interview History" },
              { to: "/chat", label: "Chat" },
            ]}
          />

          {/* FEATURES */}
          <FooterCol
            title="Features"
            isDark={isDark}
            links={[
              { label: "Smart Matching" },
              { label: "Jobs & Internships" },
              { label: "AI Notes" },
              { label: "AI Interview Practice" },
              { label: "Real-time Chat" },
            ]}
          />

          {/* CONTACT */}
          <div>
            <h4
              className={`font-semibold mb-4 ${
                isDark ? "text-white" : "text-slate-900"
              }`}
            >
              Contact
            </h4>

            <ul
              className={`space-y-3 text-sm ${
                isDark ? "text-gray-300" : "text-slate-600"
              }`}
            >
              <li className="flex items-center gap-2">
                <Mail size={16} className="text-[#EC4899]" />
                support@campusloop.com
              </li>
              <li className="flex items-center gap-2">
                <MapPin size={16} className="text-[#EC4899]" />
                Your University Campus
              </li>
              <li className="flex items-center gap-2">
                <Phone size={16} className="text-[#EC4899]" />
                +91 00000 00000
              </li>
            </ul>

            {/* SOCIAL */}
            <div className="flex gap-3 mt-5">
              <Social
                icon={<Mail size={16} />}
                isDark={isDark}
                to="mailto:shubhsrivastav9369@gmail.com"
              />
              <Social
                icon={<Linkedin size={16} />}
                isDark={isDark}
                to="https://www.linkedin.com/in/utkarsh-srivastav-b433bb33a/"
              />
              <Social
                icon={<Github size={16} />}
                isDark={isDark}
                to="https://github.com/UtkarshSrivastav09"
              />
            </div>
          </div>
        </div>

        {/* DIVIDER */}
        <div
          className={`mt-12 h-px ${
            isDark
              ? "bg-linear-to-r from-transparent via-pink-500/35 to-transparent"
              : "bg-linear-to-r from-transparent via-fuchsia-200 to-transparent"
          }`}
        />

        {/* BOTTOM */}
        <div
          className={`mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm ${
            isDark ? "text-gray-400" : "text-slate-500"
          }`}
        >
          <div>© {new Date().getFullYear()} CampusLoop. All rights reserved.</div>

          <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
            <FooterLink to="/about" label="About" isDark={isDark} />
            <FooterLink to="/privacy" label="Privacy" isDark={isDark} />
            <FooterLink to="/terms" label="Terms" isDark={isDark} />
            <FooterLink to="/contact" label="Contact" isDark={isDark} />
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer

/* ---------- COLUMN ---------- */
const FooterCol = ({ title, links, isDark }) => (
  <div>
    <h4 className={`font-semibold mb-4 ${isDark ? "text-white" : "text-slate-900"}`}>
      {title}
    </h4>

    <ul className="space-y-3 text-sm">
      {links.map((l, i) => (
        <li key={i}>
          {l.to ? (
            <Link
              to={l.to}
              className={`transition ${
                isDark
                  ? "text-purple-100/80 hover:text-pink-300"
                  : "text-[#4C1D95]/80 hover:text-[#EC4899]"
              }`}
            >
              {l.label}
            </Link>
          ) : (
            <span className={isDark ? "text-gray-300" : "text-slate-600"}>
              {l.label}
            </span>
          )}
        </li>
      ))}
    </ul>
  </div>
)

/* ---------- LINK ---------- */
const FooterLink = ({ to, label, isDark }) => (
  <Link
    to={to}
    className={`transition ${
      isDark
        ? "hover:text-pink-300"
        : "hover:text-[#EC4899]"
    }`}
  >
    {label}
  </Link>
)

/* ---------- SOCIAL ---------- */
const Social = ({ icon, isDark, to }) => {
  const isExternal = typeof to === "string" && to.startsWith("http")

  return (
    <a
      href={to}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      className={`w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer border ${
        isDark
          ? "bg-pink-500/10 border-pink-500/30 text-pink-300 hover:bg-pink-500/20"
          : "bg-white border-fuchsia-200 text-[#BE185D] hover:bg-fuchsia-50"
      }`}
    >
      {icon}
    </a>
  )
}