'use client'
import { createContext, useContext, useEffect, useState } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { robotState } from '@/scene/robotState'

const LenisContext = createContext<Lenis | null>(null)
export const useLenis = () => useContext(LenisContext)

export default function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null)

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return // native scroll, static poses

    const l = new Lenis({ lerp: 0.08, smoothWheel: true })
    const onScroll = (e: { velocity: number }) => { robotState.speed = e.velocity }
    l.on('scroll', ScrollTrigger.update)
    l.on('scroll', onScroll)
    const tick = (t: number) => l.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    setLenis(l)

    return () => {
      gsap.ticker.remove(tick)
      l.off('scroll', ScrollTrigger.update)
      l.off('scroll', onScroll)
      l.destroy()
      setLenis(null)
    }
  }, [])

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>
}
