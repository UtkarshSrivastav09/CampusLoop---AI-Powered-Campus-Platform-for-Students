import React from "react"
import { motion } from "framer-motion"
import { BsRobot, BsMic, BsClock } from "react-icons/bs"
import { useNavigate } from "react-router-dom"
import { useTheme } from "../../context/ThemeContext"

import image1 from "../../assets/ai-ans.png"
import image2 from "../../assets/resume.png"
import image3 from "../../assets/pdf.png"
import image4 from "../../assets/history.png"

const steps = [
  {
    icon: <BsRobot size={22} />,
    step: "STEP 1",
    title: "Role & Experience Selection",
    desc: "AI adjusts difficulty based on selected job role.",
  },
  {
    icon: <BsMic size={22} />,
    step: "STEP 2",
    title: "Smart Voice Interview",
    desc: "Dynamic follow-up questions based on your answers.",
  },
  {
    icon: <BsClock size={22} />,
    step: "STEP 3",
    title: "Timer Based Simulation",
    desc: "Real interview pressure with time tracking.",
  },
]

const features = [
  {
    img: image1,
    title: "AI Answer Evaluation",
    desc: "Scores communication, technical accuracy and confidence."
  },
  {
    img: image2,
    title: "Resume Based Interview",
    desc: "Project-specific questions based on uploaded resume."
  },
  {
    img: image3,
    title: "Downloadable PDF Report",
    desc: "Detailed strengths, weaknesses and improvement insights."
  },
  {
    img: image4,
    title: "History & Analytics",
    desc: "Track progress with performance graphs and topic analysis."
  }
]

const AiInterviewSteps = () => {

  const { isDark } = useTheme()
  const navigate = useNavigate()

  const cardStyle = isDark
    ? "bg-white/5 border-[#EC4899]/20 text-white"
    : "bg-white border-fuchsia-200 text-[#240B47] shadow-sm"

  return (
    <section className="max-w-7xl mx-auto px-4 py-10 sm:py-14 transition-all duration-300">

      {/* ---------------- TIMELINE SECTION ---------------- */}

      <h2 className={`text-center text-3xl md:text-4xl font-bold mb-10 ${isDark ? "text-white" : "text-[#190730]"}`}>
        How AI Interview Works
      </h2>

      <div className="flex flex-col items-center gap-8 md:hidden">
        {steps.map((item, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: index * 0.15 }}
            className={`w-full max-w-sm rounded-xl p-6 border text-center ${cardStyle}`}
          >
            <div className="flex justify-center mb-3">
              <div className={`rounded-lg p-3 shadow inline-flex ${isDark ? "bg-[#EC4899]/20 border border-pink-400/50 text-pink-300" : "bg-purple-100 border border-pink-400 text-[#9333EA]"}`}>
                {item.icon}
              </div>
            </div>

            <span className={`text-xs font-semibold ${isDark ? "text-pink-400" : "text-[#9333EA]"}`}>
              {item.step}
            </span>

            <h3 className="text-lg font-semibold mt-1">
              {item.title}
            </h3>

            <p className={`text-sm mt-2 ${isDark ? "text-purple-200/80" : "text-[#4C1D95]"}`}>
              {item.desc}
            </p>
          </motion.div>
        ))}
      </div>

      {/* DESKTOP TIMELINE */}
      <div className="hidden md:block space-y-20 relative">

        <div className="absolute left-1/2 top-0 h-full w-0.5 bg-[#EC4899]/30 transform -translate-x-1/2" />

        {steps.map((item, index) => {

          const isLeft = index % 2 === 0

          return (
            <div key={index} className="relative flex items-center">

              <motion.div
                initial={{ opacity: 0, x: isLeft ? -80 : 80 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className={`w-[45%] rounded-xl p-6 border ${cardStyle} ${
                  isLeft ? "mr-auto" : "ml-auto"
                }`}
              >
                <span className={`text-xs font-semibold ${isDark ? "text-pink-400" : "text-[#9333EA]"}`}>
                  {item.step}
                </span>

                <h3 className="text-lg font-semibold mt-1">
                  {item.title}
                </h3>

                <p className={`text-sm mt-2 ${isDark ? "text-purple-200/80" : "text-[#4C1D95]"}`}>
                  {item.desc}
                </p>
              </motion.div>

              <div className={`absolute left-1/2 transform -translate-x-1/2 rounded-lg p-3 shadow ${isDark ? "bg-[#EC4899]/20 border border-pink-400/50 text-pink-300" : "bg-purple-100 border border-pink-400 text-[#9333EA]"}`}>
                {item.icon}
              </div>

            </div>
          )
        })}

      </div>

      {/* ---------------- FEATURES SECTION ---------------- */}

      <h2 className={`text-center text-3xl md:text-4xl font-bold mt-20 mb-10 ${isDark ? "text-white" : "text-[#190730]"}`}>
        Advanced AI <span className="text-[#EC4899]">Capabilities</span>
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

        {features.map((item,index)=>(
          <motion.div
            key={index}
            initial={{opacity:0,y:40}}
            whileInView={{opacity:1,y:0}}
            viewport={{once:true}}
            transition={{duration:0.5,delay:index*0.1}}
            whileHover={{y:-6}}
            className={`rounded-xl p-6 border ${cardStyle}`}
          >

            <img loading="lazy" decoding="async"
              src={item.img}
              alt=""
              className="w-full h-32 object-contain mb-4"
            />

            <h3 className="font-semibold text-lg mb-1">
              {item.title}
            </h3>

            <p className={`${isDark ? "text-purple-200/80" : "text-[#4C1D95]"} text-sm`}>
              {item.desc}
            </p>

          </motion.div>
        ))}


      </div>
      
      {/* ---------------- INTERVIEW MODES ---------------- */}

<h2
  className={`text-center text-3xl md:text-4xl font-bold mt-20 mb-12 ${
    isDark ? "text-white" : "text-[#190730]"
  }`}
>
  Multiple Interview <span className="text-[#EC4899]">Modes</span>
</h2>

<div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">

  {/* LEFT SIDE */}
  <div className="flex flex-col gap-6">

    <motion.div
      whileHover={{ y: -6 }}
      initial={{ opacity: 0, x: -60 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      className={`rounded-xl p-6 border ${cardStyle}`}
    >
      <img loading="lazy" decoding="async" src={image1} className="h-20 mb-4 object-contain" />
      <h3 className="font-semibold text-lg">Confidence Detection</h3>
      <p className={`text-sm ${isDark ? "text-purple-200/80" : "text-[#4C1D95]"}`}>
        Body tone and voice analysis insights.
      </p>
    </motion.div>

    <motion.div
      whileHover={{ y: -6 }}
      initial={{ opacity: 0, x: -60 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      className={`rounded-xl p-6 border ${cardStyle}`}
    >
      <img loading="lazy" decoding="async" src={image2} className="h-20 mb-4 object-contain" />
      <h3 className="font-semibold text-lg">Free Forever</h3>
      <p className={`text-sm ${isDark ? "text-purple-200/80" : "text-[#4C1D95]"}`}>
        Unlimited interview sessions — no charges, nothing to buy.
      </p>
    </motion.div>

  </div>


  {/* CENTER FEATURE HIGHLIGHT */}
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#9333EA] via-[#EC4899] to-[#FF5A5F] p-8 text-center text-white shadow-xl"
  >
    <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full border border-white/20" />
    <div className="pointer-events-none absolute -bottom-12 -left-8 h-36 w-36 rounded-full border border-white/15" />

    <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider mb-3">
      Real-Time AI Coach
    </span>
    <h3 className="text-2xl font-bold leading-snug mb-2">
      Practice Like the Real Day
    </h3>
    <p className="text-sm text-purple-100/90 leading-relaxed mb-5">
      Switch effortlessly between Behavioral HR, Deep Technical, and Resume-Based mock interviews with instant scoring on confidence, clarity &amp; accuracy.
    </p>
    <button
      type="button"
      onClick={() => navigate("/ai-interview/start")}
      className="px-5 py-2.5 rounded-xl bg-white text-[#9333EA] font-semibold text-sm shadow-md hover:bg-purple-50 transition cursor-pointer"
    >
      Start Practice →
    </button>
  </motion.div>


  {/* RIGHT SIDE */}
  <div className="flex flex-col gap-6">

    <motion.div
      whileHover={{ y: -6 }}
      initial={{ opacity: 0, x: 60 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      className={`rounded-xl p-6 border ${cardStyle}`}
    >
      <img loading="lazy" decoding="async" src={image3} className="h-20 mb-4 object-contain" />
      <h3 className="font-semibold text-lg">HR Interview Mode</h3>
      <p className={`text-sm ${isDark ? "text-purple-200/80" : "text-[#4C1D95]"}`}>
        Behavioral and communication based evaluation.
      </p>
    </motion.div>

    <motion.div
      whileHover={{ y: -6 }}
      initial={{ opacity: 0, x: 60 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      className={`rounded-xl p-6 border ${cardStyle}`}
    >
      <img loading="lazy" decoding="async" src={image4} className="h-20 mb-4 object-contain" />
      <h3 className="font-semibold text-lg">Technical Mode</h3>
      <p className={`text-sm ${isDark ? "text-purple-200/80" : "text-[#4C1D95]"}`}>
        Deep technical questioning based on selected role.
      </p>
    </motion.div>

  </div>

</div>

    </section>
  )
}

export default AiInterviewSteps