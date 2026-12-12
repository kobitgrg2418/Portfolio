'use client'
import { motion, type Variants } from 'framer-motion'
import { site } from '@/content'
import { useSceneStatus } from '@/scene/sceneStatus'
import { useLenis } from '@/scroll/SmoothScrollProvider'
import styles from './Hero.module.css'
import { useLanguage } from '@/i18n/LanguageProvider'

const container: Variants = { hide: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } } }
const item: Variants = {
  hide: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 1, ease: [0.22, 1, 0.36, 1] } },
}

export default function Hero() {
  const { t } = useLanguage()
  const { ready } = useSceneStatus()
  const lenis = useLenis()
  const toProjects = (e: React.MouseEvent) => {
    e.preventDefault()
    const el = document.getElementById('projects')
    if (el) (lenis ? lenis.scrollTo(el) : el.scrollIntoView())
  }

  return (
    <section id="hero" className={styles.hero} aria-labelledby="hero-title">
      <motion.div className={styles.inner} variants={container} initial="hide" animate={ready ? 'show' : 'hide'}>
        <div className={styles.left}>
          <motion.p variants={item} className="eyebrow">{site.eyebrow}</motion.p>
          <h1 id="hero-title" className={styles.name}>
            <span className="sr">{site.name}</span>
            <span aria-hidden="true" data-parallax="-40" className={styles.line}><motion.span variants={item} style={{ display: 'block' }}>{site.first}</motion.span></span>
            <span aria-hidden="true" data-parallax="-80" className={styles.line}><motion.span variants={item} style={{ display: 'block' }}>{site.last}</motion.span></span>
          </h1>
        </div>
        <div className={styles.right}>
          <motion.div variants={item} className={styles.blockTop}>
            <span className={styles.dot} aria-hidden="true" />
            {site.tagline && <p>{site.tagline}</p>}
          </motion.div>
          <motion.div variants={item} className={styles.blockBottom}>
            <p className={styles.line2}>{t.hero.roleLine}</p>
            <a href="#projects" onClick={toProjects} className={styles.pill}>{t.hero.projects}</a>
          </motion.div>
        </div>
      </motion.div>
      <div className={styles.roles}>
        <span>{t.hero.roles[0]}</span>
        <span>{t.hero.roles[1]}</span>
      </div>
      <div className={styles.cue}>
        <span className="eyebrow">{t.hero.scroll}</span>
        <div className={styles.cueLine}><div className={styles.cueFill} data-hero-progress /></div>
      </div>
    </section>
  )
}
