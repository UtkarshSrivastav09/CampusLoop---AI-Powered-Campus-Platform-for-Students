import React from 'react'
import ExamNavbar from '../components/ExamNavbar'
import HeroExam from '../components/HeroExam'
import { useTheme } from "../context/ThemeContext"

const StudyHome = () => {
  
  const { isDark } = useTheme()
  return (
    <div className={isDark ? "min-h-screen bg-[#0E021D] text-white" : "min-h-screen bg-[#FAF5FF] text-[#1E0B36]"}>
        <ExamNavbar/>
        <HeroExam/>
    </div>
  )
}

export default StudyHome

