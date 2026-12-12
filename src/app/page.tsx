import Navbar from '@/components/Navbar'
import Preloader from '@/components/Preloader'
import RobotCanvasLoader from '@/scene/RobotCanvasLoader'
import Choreography from '@/scroll/Choreography'
import Hero from '@/sections/Hero'
import About from '@/sections/About'
import Projects from '@/sections/Projects'
import Timeline from '@/sections/Timeline'
import Contact from '@/sections/Contact'
import Footer from '@/sections/Footer'

export default function Page() {
  return (
    <>
      <Preloader />
      <RobotCanvasLoader />
      <Navbar />
      <main>
        <Hero />
        <About />
        <Projects />
        <Timeline />
        <Contact />
      </main>
      <Footer />
      <Choreography />
    </>
  )
}
