'use client'
import type { MouseEvent } from 'react'
import { ArrowUp, ArrowUpRight } from 'lucide-react'
import { site, socials } from '@/content'
import Reveal from '@/components/Reveal'
import { useLenis } from '@/scroll/SmoothScrollProvider'
import styles from './Footer.module.css'
import ContactCloud from '@/components/ContactCloud'

export default function Footer() {
  const lenis = useLenis()
  const go = (id: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById(id)
    if (!target) return
    event.preventDefault()
    if (id === 'hero') {
      lenis ? lenis.scrollTo(0) : window.scrollTo({ top: 0 })
    } else {
      lenis ? lenis.scrollTo(target, { offset: -96 }) : window.scrollTo({ top: window.scrollY + target.getBoundingClientRect().top - 96 })
    }
    target.setAttribute('tabindex', '-1')
    target.focus({ preventScroll: true })
  }

  return (
    <footer id="contact" className={styles.footer} aria-labelledby="contact-title">
      <div className={styles.inner}>
        <Reveal>
          <p className={styles.eyebrow}>04 / Get in touch</p>
          <h2 id="contact-title" className={styles.title}>Let&rsquo;s make<br /><em>something meaningful.</em></h2>
          <p className={styles.intro}>Have a project in mind, a creative idea, or just want to say hello? I&rsquo;d love to hear from you.</p>
          <a className={styles.mail} href={`mailto:${site.email}`}>
            <span>{site.email}</span><ArrowUpRight size={24} strokeWidth={1.5} aria-hidden="true" />
          </a>
        </Reveal>

        <div className={styles.details}>
          <div className={styles.identity}>
            <a href="#hero" onClick={go('hero')} className={styles.name}>{site.name}</a>
            <p>Developer by craft.<br />Artist at heart.</p>
            <span className={styles.location}><span aria-hidden="true" />Based in Pokhara, Nepal</span>
          </div>
          <nav aria-label="Footer navigation">
            <h3 className={styles.label}>Explore</h3>
            <ul className={styles.links}>
              {site.nav.filter(({ id }) => id !== 'contact').map(({ id, label }) => (
                <li key={id}><a href={`#${id}`} onClick={go(id)}>{label}</a></li>
              ))}
            </ul>
          </nav>
          <div>
            <h3 className={styles.label}>Connect</h3>
            <ul className={styles.links}>
              {socials.map((social) => (
                <li key={social.name}>
                  <a href={social.href} target="_blank" rel="noopener noreferrer">
                    {social.name}<ArrowUpRight size={15} aria-hidden="true" /><span className="sr"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className={styles.bottom}>
          <p>&copy; {new Date().getFullYear()} {site.name}. All rights reserved.</p>
          <a href="#hero" onClick={go('hero')} className={styles.top}>Back to top<ArrowUp size={16} aria-hidden="true" /></a>
        </div>
        <ContactCloud />
      </div>
    </footer>
  )
}
