'use client'
import { stackGroups } from '@/content'
import styles from './Marquee.module.css'

export default function Marquee() {
  return (
    <div className={styles.container}>
      {stackGroups.map((group) => (
        <section key={group.title} className={styles.group} aria-label={group.title}>
          <h3 className={styles.groupTitle}>{group.title}</h3>
          <ul className={styles.grid}>
            {group.items.map((item) => (
              <li key={item.name} className={styles.item}>
                <svg viewBox="0 0 24 24" width="32" height="32" fill={item.color} aria-hidden="true"><path d={item.path} /></svg>
                <span>{item.name}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
