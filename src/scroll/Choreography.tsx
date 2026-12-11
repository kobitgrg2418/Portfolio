'use client'
import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { robotState, getPoses, type Pose } from '@/scene/robotState'
import { useSceneStatus } from '@/scene/sceneStatus'

const $ = <T extends Element>(sel: string) => gsap.utils.toArray<T>(sel)
const pose = (p: Pose) => ({ x: p.x, y: p.y, scale: p.scale, yaw: p.yaw })
const P = () => getPoses()
const ndcY = (el: Element, section: Element) => {
  const r = el.getBoundingClientRect(), s = section.getBoundingClientRect()
  return 1 - 2 * ((r.top - s.top + r.height / 2) / window.innerHeight)
}
const ndcX = (el: Element) => {
  const r = el.getBoundingClientRect()
  return ((r.left + r.width / 2) / window.innerWidth) * 2 - 1
}

const THEMES: [string, 'light' | 'dark'][] = [
  ['#hero', 'light'], ['#about', 'light'], ['#projects', 'dark'], ['#timeline', 'light'], ['#contact', 'dark'],
]

export default function Choreography() {
  const { ready } = useSceneStatus()

  useEffect(() => {
    if (ready) ScrollTrigger.refresh()
  }, [ready])

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const cleanup: (() => void)[] = []
    const ctx = gsap.context(() => {
      gsap.set(robotState, pose(P().hero))

      // Nav theme follows the section underneath
      THEMES.forEach(([sel, th]) =>
        ScrollTrigger.create({
          trigger: sel, start: 'top 50%', end: 'bottom 50%',
          onToggle: (s) => { if (s.isActive) document.documentElement.dataset.theme = th },
        })
      )

      if (reduce) {
        // Static poses per section, no scrubbing
        const stat: [string, () => Pose, number, string][] = [
          ['#hero', () => P().hero, 0, '#ffffff'],
          ['#about', () => P().about, 0, '#ffffff'],
          ['#projects', () => P().projects, 1, '#000000'],
          ['#timeline', () => ({ ...P().timeline, y: 0 }), 0, '#ffffff'],
          ['#contact', () => P().footer, 1, '#000000'],
        ]
        stat.forEach(([sel, p, tone, bg]) =>
          ScrollTrigger.create({
            trigger: sel, start: 'top 55%', end: 'bottom 55%',
            onToggle: (s) => { if (s.isActive) { gsap.set(robotState, { ...pose(p()), tone }); gsap.set(document.body, { backgroundColor: bg }) } },
          })
        )
        return
      }

      const scrub = { scrub: 1, invalidateOnRefresh: true }

      // Each transition tweens its OWN proxy. A ticker then copies the proxy of the last
      // active segment into robotState, so scrubbed timelines never fight over the same values.
      type Seg = { x: number; y: number; scale: number; yaw: number; tone: number }
      const mk = (): Seg => ({ x: 0, y: 0, scale: 1, yaw: 0, tone: 0 })
      const segs: { proxy: Seg; tl: gsap.core.Timeline }[] = []
      const reg = (proxy: Seg, tl: gsap.core.Timeline) => { segs.push({ proxy, tl }); return tl }
      const NR = { immediateRender: false }

      // 1) Hero -> About: shrink and travel along a curved path to bottom-right
      const s1 = mk()
      reg(s1, gsap.timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', ...scrub } }))
        .fromTo(s1, { x: () => P().hero.x }, { x: () => P().about.x, ease: 'power1.inOut', ...NR }, 0)
        .fromTo(s1, { y: () => P().hero.y }, { y: () => P().about.y, ease: 'power3.out', ...NR }, 0)
        .fromTo(s1, { scale: () => P().hero.scale, yaw: () => P().hero.yaw, tone: 0 }, { scale: () => P().about.scale, yaw: () => P().about.yaw, ease: 'power2.inOut', ...NR }, 0)

      // 2) About: walk back and forth along the logo row, flipping yaw at each end
      const s2 = mk()
      reg(s2, gsap.timeline({ scrollTrigger: { trigger: '#about', start: 'top top', end: 'bottom bottom', ...scrub } }))
        .set(s2, { scale: () => P().about.scale, tone: 0, y: () => P().about.y }, 0)
        .fromTo(s2, { x: () => P().about.x, yaw: () => P().about.yaw }, { x: 0.3, yaw: -80, ease: 'none', duration: 1, ...NR }, 0)
        .fromTo(s2, { x: 0.3, yaw: -80 }, { x: () => P().about.x, yaw: 80, ease: 'none', duration: 1, ...NR })
        .fromTo(s2, { x: () => P().about.x, yaw: 80 }, { x: () => P().aboutEnd.x, yaw: () => P().aboutEnd.yaw, ease: 'none', duration: 0.6, ...NR })

      // 3) About -> Projects: bottom-left, small, turn toward the cards; robot turns white
      const s3 = mk()
      reg(s3, gsap.timeline({ scrollTrigger: { trigger: '#projects', start: 'top bottom', end: 'top 35%', ...scrub } }))
        .set(s3, { scale: () => P().projects.scale }, 0)
        .fromTo(s3, { x: () => P().aboutEnd.x, y: () => P().aboutEnd.y, yaw: () => P().aboutEnd.yaw, tone: 0 }, { x: () => P().projects.x, y: () => P().projects.y, yaw: () => P().projects.yaw, ease: 'power2.inOut', ...NR }, 0)
        .fromTo(s3, { tone: 0 }, { tone: 1, ease: 'none', duration: 0.5, ...NR }, 0)
      // Page background turns black as the Projects section enters (body is the only target)
      gsap.fromTo(document.body, { backgroundColor: '#ffffff' }, { backgroundColor: '#000000', ease: 'none', immediateRender: false, scrollTrigger: { trigger: '#projects', start: 'top 85%', end: 'top 45%', scrub: true } })

      // 4) Projects -> Timeline approach (robot back to graphite on the light section)
      const section = document.querySelector('#timeline')!
      const nodes = $<HTMLElement>('[data-node]')
      const cards = $<HTMLElement>('[data-card]')
      const spine = document.querySelector('[data-spine]')!
      const fill = document.querySelector('[data-spine-fill]')!
      const spineX = () => ndcX(spine)
      const nodeY = (i: number) => ndcY(nodes[i], section) + P().timeline.scale * 0.65 // robot stands on the node
      const frac = (i: number) => {
        const sr = spine.getBoundingClientRect(), nr = nodes[i].getBoundingClientRect()
        return gsap.utils.clamp(0, 1, (nr.top + nr.height / 2 - sr.top) / sr.height)
      }
      const approachY = () => Math.min(P().timeline.y, nodeY(0) + 0.3)

      const s4 = mk()
      reg(s4, gsap.timeline({ scrollTrigger: { trigger: '#timeline', start: 'top bottom', end: 'top top', ...scrub } }))
        .fromTo(s4, { x: () => P().projects.x, y: () => P().projects.y, scale: () => P().projects.scale, yaw: () => P().projects.yaw },
          { x: spineX, y: approachY, scale: () => P().timeline.scale, yaw: 0, ease: 'power2.inOut', ...NR }, 0)
        .fromTo(s4, { tone: 1 }, { tone: 0, ease: 'none', duration: 0.6, ...NR }, 0)

      // Pinned timeline: robot descends the spine and pauses at each node
      gsap.set(cards, { opacity: 0, y: 32 })
      const sp = mk()
      const tl = reg(sp, gsap.timeline({
        scrollTrigger: {
          trigger: '#timeline', start: 'top top', end: '+=320%', pin: true, ...scrub,
          snap: { snapTo: 'labels', duration: { min: 0.2, max: 0.7 }, delay: 0.05, ease: 'power2.inOut' },
        },
      }))
      tl.set(sp, { x: spineX, scale: () => P().timeline.scale, yaw: 0, tone: 0 }, 0).addLabel('start')
      nodes.forEach((n, i) => {
        const fromY = i === 0 ? approachY : () => nodeY(i - 1)
        tl.fromTo(sp, { y: fromY }, { y: () => nodeY(i), duration: 1, ease: 'power2.inOut', ...NR })
          .fromTo(fill, { scaleY: () => (i === 0 ? 0 : frac(i - 1)) }, { scaleY: () => frac(i), duration: 1, ease: 'power2.inOut', ...NR }, '<')
          .addLabel(`n${i}`)
          .to(n, { backgroundColor: '#9b0f2a', scale: 1.25, duration: 0.3 }, `n${i}`)
          .to(cards[i], { opacity: 1, y: 0, duration: 0.5, ease: 'expo.out' }, `n${i}`)
          .to({}, { duration: 0.5 })
      })

      // 5) Timeline -> Footer
      const s5 = mk()
      reg(s5, gsap.timeline({ scrollTrigger: { trigger: '#contact', start: 'top bottom', end: 'top 30%', ...scrub } }))
        .fromTo(s5, { x: spineX, y: () => nodeY(nodes.length - 1), scale: () => P().timeline.scale, yaw: 0 },
          { x: () => P().footer.x, y: () => P().footer.y, scale: () => P().footer.scale, yaw: 0, ease: 'power2.inOut', ...NR }, 0)
        .fromTo(s5, { tone: 0 }, { tone: 1, ease: 'none', duration: 0.6, ...NR }, 0)

      // Pick the proxy of the last segment that has started; default to the hero pose.
      const sync = () => {
        let src: Seg | null = null
        for (const sg of segs) if ((sg.tl.scrollTrigger?.progress ?? 0) > 0) src = sg.proxy
        if (src) { robotState.x = src.x; robotState.y = src.y; robotState.scale = src.scale; robotState.yaw = src.yaw; robotState.tone = src.tone }
        else Object.assign(robotState, pose(P().hero), { tone: 0 })
      }
      gsap.ticker.add(sync)
      cleanup.push(() => gsap.ticker.remove(sync))

      // Parallax: headline lines and cards drift at slightly different rates
      $<HTMLElement>('[data-parallax]').forEach((el) => {
        gsap.to(el, {
          y: Number(el.dataset.parallax), ease: 'none',
          scrollTrigger: el.closest('#hero')
            ? { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true }
            : { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
        })
      })

      // Progress lines
      gsap.to('[data-progress]', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'max', scrub: true } })
      gsap.to('[data-hero-progress]', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } })
    })

    const onLoad = () => ScrollTrigger.refresh()
    window.addEventListener('load', onLoad)
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 800)
    return () => {
      window.removeEventListener('load', onLoad)
      window.clearTimeout(t)
      cleanup.forEach((f) => f())
      ctx.revert()
      gsap.set(document.body, { clearProps: 'backgroundColor' })
    }
  }, [])

  return null
}
