import React from "react"
import logo from "../../assets/Ailogo.png"
import { Sparkles } from "lucide-react"
import { useTheme } from "../../context/ThemeContext"
import { useNavigate } from "react-router-dom"

const AiInterviewNavbar = () => {

  const { isDark } = useTheme()
  const navigate = useNavigate()

  const titleMain = isDark ? "text-white" : "text-[#190730]"
  const freeText = isDark ? "text-emerald-300" : "text-emerald-700"

  return (

<header className="max-w-7xl mx-auto px-4 sm:px-6 pt-3 pb-1 flex items-center justify-between transition-all duration-300">

{/* LEFT SIDE */}
<div
className="flex items-center gap-2.5 cursor-pointer"
onClick={()=>navigate("/")}
>

<img loading="lazy" decoding="async"
src={logo}
alt="AI Interview"
className="w-7 h-7 object-contain"
/>

<h1 className="text-base md:text-lg font-semibold leading-none">

<span className={titleMain}>
AI
</span>

<span className="bg-linear-to-r from-[#9333EA] via-[#FF5A5F] to-[#EC4899] bg-clip-text text-transparent">
 Interview
</span>

</h1>

</div>



{/* RIGHT SIDE */}
<div className="flex items-center gap-3 relative">

<span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-emerald-500/40 ${freeText}`}>
<Sparkles className="w-3.5 h-3.5 text-emerald-500"/>
<span className="text-xs font-semibold">Free · Unlimited</span>
</span>

</div>

</header>

  )
}

export default AiInterviewNavbar
