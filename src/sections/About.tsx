'use client'
import Reveal from '@/components/Reveal'
import Marquee from '@/components/Marquee'
import styles from './About.module.css'
import { useLanguage } from '@/i18n/LanguageProvider'

export default function About() {
  const { t } = useLanguage()
  return (
    <section id="about" className={styles.about} aria-labelledby="about-title">
      <div className={styles.inner}>
        <Reveal><p className="eyebrow">{t.about.eyebrow}</p></Reveal>
        <div data-parallax="-30"><Reveal index={1}><h2 id="about-title" className="sectionTitle">{t.about.title}</h2></Reveal></div>
        <div className={styles.text}>
          {t.about.paragraphs.map((p, i) => <Reveal key={i} index={i + 2}><p>{p}</p></Reveal>)}
        </div>
        <Reveal><h2 className={`sectionTitle ${styles.stackLabel}`}>{t.about.stack}</h2></Reveal>
      </div>
      <Marquee />
    </section>
  )
}
