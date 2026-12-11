'use client'
import { ArrowUp, Link as LinkIcon } from 'lucide-react'
import { site, socials } from '@/content'
import Reveal from '@/components/Reveal'
import { useLenis } from '@/scroll/SmoothScrollProvider'
import styles from './Footer.module.css'

export default function Footer() {
  const lenis = useLenis()
  const top = () => (lenis ? lenis.scrollTo(0) : window.scrollTo({ top: 0 }))
  return (
    <footer id="contact" className={styles.footer} aria-labelledby="contact-title">
      <div className={styles.inner}>
        <Reveal><p className="eyebrow">04 — Contact</p></Reveal>
        <Reveal index={1}><h2 id="contact-title" className={styles.title}>Let&rsquo;s talk.</h2></Reveal>
        <Reveal index={2}><a className={styles.mail} href={`mailto:${site.email}`}>{site.email}</a></Reveal>
        <Reveal index={3}>
          <ul className={styles.socials}>
            {socials.map((s) => (
              <li key={s.name}>
                <a href={s.href} aria-label={s.name} target="_blank" rel="noopener noreferrer">
                  {'path' in s && s.path ? <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d={s.path} /></svg> : <LinkIcon size={20} strokeWidth={1.5} aria-hidden="true" />}
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
        <button className={styles.top} onClick={top} aria-label="Back to top"><ArrowUp size={20} strokeWidth={1.5} /> Back to top</button>
      </div>
      <span className={styles.pulse} aria-hidden="true" />
    </footer>
  )
}
