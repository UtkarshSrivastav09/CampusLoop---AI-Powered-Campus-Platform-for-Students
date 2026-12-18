import React from 'react'
import AiInterviewNavbar from '../../components/AiInterview/AiInterviewNavbar'
import AiInterviewHeroSection from '../../components/AiInterview/AiInterviewHeroSection'
import AiInterviewSteps from '../../components/AiInterview/AiInterviewSteps'
import { useTheme } from '../../context/ThemeContext'

const AiInterviewHome = () => {
  const { isDark } = useTheme()

  return (
    <div className={`${
      isDark
        ? 'bg-linear-to-br from-[#0E021D] via-[#190730] to-[#0E021D] text-white'
        : 'bg-linear-to-br from-[#FAF5FF] via-white to-[#FAF5FF] text-black'
    } transition-all duration-300`}>

        <AiInterviewNavbar/>
        <AiInterviewHeroSection/>
        <AiInterviewSteps/>
      
    </div>
  ) 
}

export default AiInterviewHome
