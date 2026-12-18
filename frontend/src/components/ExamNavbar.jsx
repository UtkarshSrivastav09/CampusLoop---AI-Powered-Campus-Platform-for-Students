import React from "react";
import logo from "../assets/Ailogo.png";
import { Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

const ExamNavbar = () => {
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const titleMain = isDark ? "text-white" : "text-[#190730]";
  const freeText = isDark ? "text-emerald-300" : "text-emerald-700";

  return (
    <header className="w-full h-16 px-4 md:px-8 flex items-center justify-between">
      {/* LEFT SIDE */}
      <div
        className="flex items-center gap-3 cursor-pointer"
        onClick={() => navigate("/")}
      >
        <img loading="lazy" decoding="async" src={logo} alt="AI Interview" className="w-9 h-9 object-contain" />

        <h1 className="text-lg md:text-xl font-semibold leading-none">
          <span className={titleMain}>AI</span>

          <span className="bg-gradient-to-r from-[#9333EA] via-[#FF5A5F] to-[#EC4899] bg-clip-text text-transparent">
            Notes
          </span>
        </h1>
      </div>

      {/* RIGHT SIDE */}
      <div className="flex items-center gap-4 relative">
        <span className={`flex items-center gap-2 px-3 py-2 rounded-xl border border-emerald-500/40 ${freeText}`}>
          <Sparkles className="w-5 h-5 text-emerald-500" />
          <span className="text-sm font-semibold">Free · Unlimited</span>
        </span>
      </div>
    </header>
  );
};

export default ExamNavbar;
