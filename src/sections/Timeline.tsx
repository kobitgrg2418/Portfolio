'use client'
import { timeline } from '@/content'
import styles from './Timeline.module.css'

export default function Timeline() {
  return (
    <section id="timeline" className={styles.section} aria-labelledby="timeline-title">
      <div className={styles.inner}>
        <p className="eyebrow">03 — Timeline</p>
        <h2 id="timeline-title" className={styles.title}>Timeline</h2>
        <ol className={styles.track}>
          <div className={styles.spine} data-spine aria-hidden="true">
            <div className={styles.fill} data-spine-fill />
          </div>
          {timeline.map((t, i) => (
            <li key={i} className={`${styles.row} ${i % 2 ? styles.right : styles.left}`}>
              <span className={styles.node} data-node aria-hidden="true" />
              <article className={styles.card} data-card>
                <p className="eyebrow">{t.date}</p>
                <h3>{t.title}</h3>
                <p>{t.body}</p>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
