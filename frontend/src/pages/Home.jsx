import React from 'react'
import { useTheme } from '../context/ThemeContext'
import HeroSlider from '../components/HeroSlider'
import HomeDashboardStrip from '../components/home/HomeDashboardStrip'
import HomeQuickActions from '../components/home/HomeQuickActions'
import { LiveLostFound } from '../components/home/LiveItems'
import LiveJobs from '../components/home/LiveJobs'
import HomeStats, { HomeTrustStrip } from '../components/home/HomeStats'
import HowItWorks from '../components/HowItWorks'
import HomeDemoVideo from '../components/home/HomeDemoVideo'
import HomeFaq from '../components/home/HomeFaq'
import Testimonials from '../components/Testimonials'
import HomeFreeStrip from '../components/home/HomeFreeStrip'
import JoinCTA from '../components/JoinCTA'

const Home = () => {
  const { isDark } = useTheme()
  return (
    <div className={`min-h-screen ${isDark ? 'bg-[radial-gradient(ellipse_at_top_left,_rgba(168,85,247,0.22),_transparent_45%),radial-gradient(ellipse_at_bottom_right,_rgba(236,72,153,0.18),_transparent_45%),linear-gradient(180deg,#0E021D_0%,#16062E_55%,#0E021D_100%)] text-white' : 'bg-[radial-gradient(ellipse_at_top_left,_rgba(236,72,153,0.08),_transparent_45%),linear-gradient(180deg,#FDF7FF_0%,#FAF5FF_100%)] text-[#1E0B36]'}`}>

      {/* Hero with search + (signed-in) welcome */}
      <HeroSlider />

      {/* Personal dashboard — signed-in users only */}
      <HomeDashboardStrip />

      {/* What do you want to do today? */}
      <HomeQuickActions />

      {/* Watch it work — demo video */}
      <HomeDemoVideo />

      {/* Live data from the APIs */}
      <LiveLostFound />
      <LiveJobs />

      {/* Real counters + trust strip */}
      <HomeStats />
      <HomeTrustStrip />

      <HowItWorks />
      <HomeFaq />
      <Testimonials />
      <HomeFreeStrip />
      <JoinCTA />

    </div>
  )
}

export default Home
