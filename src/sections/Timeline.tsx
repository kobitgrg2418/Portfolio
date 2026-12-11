'use client'
import { useRef, useState, type KeyboardEvent } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Code2, Palette, Sparkles } from 'lucide-react'
import { timeline } from '@/content'
import styles from './Timeline.module.css'

const icons = [BookOpen, Palette, Code2, Sparkles]
const number = (index: number) => String(index + 1).padStart(2, '0')

export default function Timeline() {
  const [active, setActive] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const chapter = timeline[active]
  const Icon = icons[active % icons.length]

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % timeline.length
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + timeline.length) % timeline.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = timeline.length - 1
    else return
    event.preventDefault()
    setActive(next)
    tabs.current[next]?.focus()
  }

  return (
    <section id="timeline" className={styles.section} aria-labelledby="timeline-title">
      <div className={styles.inner}>
        <div className={styles.heading}>
          <div>
            <p className={styles.eyebrow}>03 / The journey</p>
            <h2 id="timeline-title" className={styles.title}>Always a<br /><em>work in progress.</em></h2>
          </div>
          <p className={styles.intro}>A little learning. A lot of making.<br />Follow the chapters that shape my work.</p>
        </div>

        <div className={styles.explorer}>
          <div className={styles.sidebar}>
            <p className={styles.indexLabel}>Field notes / 01—04</p>
            <div className={styles.tabs} role="tablist" aria-label="Journey chapters">
              {timeline.map((entry, index) => (
                <button key={entry.label} ref={(el) => { tabs.current[index] = el }}
                  id={`chapter-tab-${index}`} role="tab" type="button"
                  aria-selected={active === index} aria-controls={`chapter-panel-${index}`}
                  tabIndex={active === index ? 0 : -1} className={styles.tab}
                  onClick={() => setActive(index)} onKeyDown={(event) => onKeyDown(event, index)}>
                  <span className={styles.tabNumber}>{number(index)}</span>
                  <span className={styles.tabText}><span>{entry.label}</span><small>{entry.date}</small></span>
                  <ArrowUpRight size={18} className={styles.tabArrow} aria-hidden="true" />
                </button>
              ))}
            </div>
            <p className={styles.sidebarNote}><span /> Still curious. Still creating.</p>
          </div>

          <div className={styles.detail}>
            {timeline.map((entry, index) => (
              <div key={entry.label} id={`chapter-panel-${index}`} role="tabpanel"
                aria-labelledby={`chapter-tab-${index}`} hidden={active !== index} tabIndex={0}>
                {active === index && <div className={styles.chapter} key={active}>
                  <div className={styles.art} data-chapter={active} aria-hidden="true">
                    <div className={styles.artGrid} />
                    <span className={styles.artLabel}>Notes on becoming</span>
                    <span className={styles.artNumber}>{number(active)}</span>
                    <svg className={styles.orbits} viewBox="0 0 400 240" fill="none">
                      <ellipse cx="200" cy="120" rx="130" ry="64" transform="rotate(-28 200 120)" />
                      <ellipse cx="200" cy="120" rx="130" ry="64" transform="rotate(28 200 120)" />
                      <circle cx="200" cy="120" r="90" strokeDasharray="3 8" />
                      <path d="M50 120h300M200 15v210" strokeDasharray="2 6" />
                      <circle cx="310" cy="67" r="7" className={styles.orbitDot} />
                    </svg>
                    <div className={styles.icon}><Icon size={34} strokeWidth={1.3} /></div>
                    <span className={styles.artCaption}>{chapter.label} / Kobit Gurung</span>
                    <span className={styles.cross}>+</span>
                  </div>
                  <div className={styles.copy}>
                    <p className={styles.chapterDate}><span />{chapter.date}</p>
                    <h3>{chapter.title}</h3>
                    <p className={styles.body}>{chapter.body}</p>
                    <ul className={styles.tags}>{chapter.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
                    <p className={styles.note}>{chapter.note}</p>
                  </div>
                </div>}
              </div>
            ))}
            <div className={styles.controls}>
              <span className={styles.counter}><strong>{number(active)}</strong> / {String(timeline.length).padStart(2, '0')}</span>
              <div className={styles.progress} aria-hidden="true"><span style={{ width: `${((active + 1) / timeline.length) * 100}%` }} /></div>
              <button type="button" aria-label="Previous chapter" disabled={active === 0} onClick={() => setActive(active - 1)}><ArrowLeft size={18} /></button>
              <button type="button" aria-label="Next chapter" disabled={active === timeline.length - 1} onClick={() => setActive(active + 1)}><ArrowRight size={18} /></button>
            </div>
            <span className="sr" role="status">Chapter {active + 1}: {chapter.label}</span>
          </div>
        </div>
      </div>
    </section>
  )
}
