'use client'
import { timeline } from '@/content'
import styles from './Timeline.module.css'
import { useLanguage } from '@/i18n/LanguageProvider'

export default function Timeline() {
  const { t, language } = useLanguage()
  return (
    <section id="timeline" className={styles.section} aria-labelledby="timeline-title">
      <div className={styles.inner}>
        <header className={styles.heading}>
          <p className={styles.eyebrow}>{t.timeline.eyebrow}</p>
          <h2 id="timeline-title">{t.timeline.title}</h2>
          <p className={styles.intro}>{t.timeline.intro}</p>
          <p className={styles.range}>Feb 2025 &mdash; Present</p>
          <span className={styles.hint}>{t.timeline.hint} <span aria-hidden="true">&darr;</span></span>
        </header>
        <div className={styles.journey}>
          <div className={styles.line} data-timeline-line aria-hidden="true"><span data-timeline-fill /></div>
          <ol className={styles.entries}>
            {timeline.map((entry, index) => (
              <li key={entry.label} className={styles.entry}>
                <span className={styles.node} data-timeline-node aria-hidden="true" />
                <article className={styles.card} data-timeline-card aria-labelledby={`timeline-entry-${index}`}>
                  <div className={styles.cardTop}><span>{entry.label}</span><span>{String(index + 1).padStart(2, '0')}</span></div>
                  <p className={styles.date}>{entry.date}</p>
                  <h3 id={`timeline-entry-${index}`}>{entry.title}</h3>
                  <p className={styles.body}>{entry.body}</p>
                  <ul className={styles.tags}>{entry.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
                </article>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
