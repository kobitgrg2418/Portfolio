'use client'
import { about } from '@/content'
import Reveal from '@/components/Reveal'
import Marquee from '@/components/Marquee'
import styles from './About.module.css'

export default function About() {
  return (
    <section id="about" className={styles.about} aria-labelledby="about-title">
      <div className={styles.inner}>
        <Reveal><p className="eyebrow">01 — About</p></Reveal>
        <div data-parallax="-30"><Reveal index={1}><h2 id="about-title" className="sectionTitle">{about.title}</h2></Reveal></div>
        <div className={styles.text}>
          {about.paragraphs.map((p, i) => <Reveal key={i} index={i + 2}><p>{p}</p></Reveal>)}
        </div>
        <Reveal><h2 className={`sectionTitle ${styles.stackLabel}`}>Tech Stack</h2></Reveal>
      </div>
      <Marquee />
    </section>
  )
}
