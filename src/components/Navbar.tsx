'use client'
import { useEffect, useRef, useState } from 'react'
import { site } from '@/content'
import { useLenis } from '@/scroll/SmoothScrollProvider'
import styles from './Navbar.module.css'
import { languages, useLanguage } from '@/i18n/LanguageProvider'

export default function Navbar() {
  const lenis = useLenis()
  const { language, setLanguage, t } = useLanguage()
  const [open, setOpen] = useState(false)
  const [overHero, setOverHero] = useState(true)
  const [active, setActive] = useState<string | null>(null)
  const [localTime, setLocalTime] = useState('')
  const headerRef = useRef<HTMLElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const updateTime = () => setLocalTime(new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kathmandu', hour: '2-digit', minute: '2-digit', hour12: false,
    }).format(new Date()))
    updateTime()
    const interval = window.setInterval(updateTime, 60_000)
    return () => window.clearInterval(interval)
  }, [])

  useEffect(() => {
    const hero = document.getElementById('hero')
    if (!hero) return
    const observer = new IntersectionObserver(([entry]) => setOverHero(entry.isIntersecting), {
      rootMargin: '-64px 0px 0px 0px',
    })
    observer.observe(hero)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(entry.target.id)
      }),
      { rootMargin: '-45% 0px -50% 0px' }
    )
    site.nav.forEach(({ id }) => {
      const section = document.getElementById(id)
      if (section) observer.observe(section)
    })
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    const onPointer = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onFocus = (event: FocusEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('focusin', onFocus)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('focusin', onFocus)
    }
  }, [open])

  const go = (id: string) => (event: React.MouseEvent) => {
    event.preventDefault()
    setOpen(false)
    buttonRef.current?.focus()
    if (id === 'top') {
      lenis ? lenis.scrollTo(0) : window.scrollTo({ top: 0 })
      return
    }
    const section = document.getElementById(id)
    if (section) lenis ? lenis.scrollTo(section, { offset: -96 }) : window.scrollTo({ top: window.scrollY + section.getBoundingClientRect().top - 96 })
  }

  return (
    <header ref={headerRef} className={styles.nav} data-hero={overHero}>
      <div className={styles.progress} data-progress />
      <div className={styles.inner}>
        <a href="#hero" onClick={go('top')} className={styles.logo}>{site.name}</a>
        <div className={styles.actions}>
          <span className={styles.location}><time>{localTime}</time><span aria-hidden="true"> · </span>Pokhara, NP</span>
          <label className={styles.language}>
            <span className={styles.languageLabel}>Language</span>
            <select value={language} onChange={(event) => setLanguage(event.target.value as typeof language)} aria-label="Choose language">
              {languages.map(({ code, native }) => <option key={code} value={code}>{native}</option>)}
            </select>
          </label>
          <button ref={buttonRef} type="button" className={styles.toggle} onClick={() => setOpen(!open)} aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="primary-navigation">
            <span className={styles.hamburger} data-open={open} aria-hidden="true"><span /><span /></span>
          </button>
        </div>
      </div>
      <nav id="primary-navigation" className={styles.panel} aria-label="Primary" hidden={!open}>
        <ul className={styles.links}>
          {site.nav.map(({ id }, index) => (
            <li key={id}>
              <a href={`#${id}`} onClick={go(id)} aria-current={active === id ? 'location' : undefined}>{t.nav[index]}</a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
