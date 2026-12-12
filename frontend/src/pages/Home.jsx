import React from 'react'
import { useTheme } from '../context/ThemeContext'
import HeroSlider from '../components/HeroSlider'
import HomeDashboardStrip from '../components/home/HomeDashboardStrip'
import HomeQuickActions from '../components/home/HomeQuickActions'
import { LiveLostFound, LiveMarketplace } from '../components/home/LiveItems'
import HomeStats, { HomeTrustStrip } from '../components/home/HomeStats'
import HowItWorks from '../components/HowItWorks'
import HomeDemoVideo from '../components/home/HomeDemoVideo'
import HomeFaq from '../components/home/HomeFaq'
import Testimonials from '../components/Testimonials'
import HomeCreditsStrip from '../components/home/HomeCreditsStrip'
import JoinCTA from '../components/JoinCTA'

const Home = () => {
  const { isDark } = useTheme()
  return (
    <div className={`min-h-screen ${isDark ? 'bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900' : 'bg-gradient-to-br from-white via-blue-50 to-white'}`}>

      {/* Hero with search + (signed-in) welcome/credits */}
      <HeroSlider />

      {/* Personal dashboard — signed-in users only */}
      <HomeDashboardStrip />

      {/* What do you want to do today? */}
      <HomeQuickActions />

      {/* Live data from the APIs */}
      <LiveLostFound />
      <LiveMarketplace />

      {/* Real counters + trust strip */}
      <HomeStats />
      <HomeTrustStrip />

      <HowItWorks />
      <HomeDemoVideo />
      <HomeFaq />
      <Testimonials />
      <HomeCreditsStrip />
      <JoinCTA />

    </div>
  )
}

export default Home
