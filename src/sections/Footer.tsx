'use client'
import { useState, type FormEvent, type MouseEvent } from 'react'
import { ArrowRight, ArrowUp, ChevronDown } from 'lucide-react'
import { site, socials } from '@/content'
import Reveal from '@/components/Reveal'
import { useLenis } from '@/scroll/SmoothScrollProvider'
import styles from './Footer.module.css'
import { useLanguage } from '@/i18n/LanguageProvider'

const BUDGET_RANGES = [
  'Under $500',
  '$500 – $1,500',
  '$1,500 – $5,000',
  '$5,000+',
  'Not sure yet',
]

export default function Footer() {
  const { t, language } = useLanguage()
  const budgetLabels = {
    en: ['Under $500', '$500 – $1,500', '$1,500 – $5,000', '$5,000+', 'Not sure yet'],
    hi: ['$500 से कम', '$500 – $1,500', '$1,500 – $5,000', '$5,000 से अधिक', 'अभी तय नहीं'],
    ne: ['$500 भन्दा कम', '$500 – $1,500', '$1,500 – $5,000', '$5,000 भन्दा बढी', 'अहिले निश्चित छैन'],
    zh: ['低于 $500', '$500 – $1,500', '$1,500 – $5,000', '$5,000 以上', '尚未确定'],
    ja: ['$500 未満', '$500 – $1,500', '$1,500 – $5,000', '$5,000 以上', '未定'],
    es: ['Menos de $500', '$500 – $1,500', '$1,500 – $5,000', '$5,000+', 'Aún no lo sé'],
    ru: ['До $500', '$500 – $1,500', '$1,500 – $5,000', 'Более $5,000', 'Пока не знаю'],
    de: ['Unter $500', '$500 – $1,500', '$1,500 – $5,000', 'Über $5,000', 'Noch unklar'],
    fr: ['Moins de $500', '$500 – $1,500', '$1,500 – $5,000', 'Plus de $5,000', 'Pas encore défini'],
  }[language]
  const lenis = useLenis()
  const [draftOpened, setDraftOpened] = useState(false)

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

  const createDraft = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = String(data.get('name') ?? '').trim()
    const email = String(data.get('email') ?? '').trim()
    const budget = String(data.get('budget') ?? '').trim()
    const details = String(data.get('details') ?? '').trim()
    if (!name || !email || !details) return
    const subject = encodeURIComponent(`New project inquiry - ${name}`)
    const budgetLine = budget ? `\nBudget: ${budget}` : ''
    const body = encodeURIComponent(`Hi Kobit,\n\n${details}${budgetLine}\n\nFrom: ${name}\nEmail: ${email}`)
    window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`
    setDraftOpened(true)
  }

  return (
    <footer id="contact" className={styles.footer} aria-labelledby="contact-title">
      <div className={styles.inner}>
        <Reveal>
          <p className={styles.eyebrow}>{t.contact.eyebrow}</p>
          <div className={styles.contactGrid}>
            <div className={styles.contactLead}>
              <h2 id="contact-title" className={styles.title}>
                {t.contact.title}
              </h2>
              <a className={styles.mail} href={`mailto:${site.email}`}>
                <span>{site.email}</span>
              </a>
            </div>

            <form className={styles.form} onSubmit={createDraft}>
              <div className={styles.field}>
                <label htmlFor="contact-name">{t.contact.name}</label>
                <input
                  id="contact-name"
                  name="name"
                  autoComplete="name"
                  required
                  maxLength={100}
                  pattern=".*\S.*"
                  placeholder="Kobit Gurung"
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="contact-email">{t.contact.email}</label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  placeholder="kobitgrg22@gmail.com"
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="contact-budget">{t.contact.budget}</label>
                <div className={styles.selectWrap}>
                  <select id="contact-budget" name="budget" defaultValue="">
                    <option value="">{t.contact.range}</option>
                    {BUDGET_RANGES.map((range, index) => (
                      <option key={range} value={range}>{budgetLabels[index]}</option>
                    ))}
                  </select>
                  <ChevronDown size={16} strokeWidth={1.5} aria-hidden="true" />
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="contact-details">{t.contact.details}</label>
                <textarea
                  id="contact-details"
                  name="details"
                  required
                  minLength={10}
                  maxLength={1500}
                  rows={5}
                  placeholder={t.contact.placeholder}
                />
              </div>

              <div className={styles.actions}>
                <button type="submit" className={styles.submit}>{t.contact.submit}</button>
                <p className={styles.replyNote}>{t.contact.reply}</p>
                {draftOpened && (
                  <p role="status" className={styles.status}>
                    Your email app should open with your message. Nothing has been sent yet. If it doesn&rsquo;t open, email{' '}
                    <a href={`mailto:${site.email}`}>{site.email}</a> directly.
                  </p>
                )}
              </div>
            </form>
          </div>
        </Reveal>

        <div className={styles.details}>
          <div className={styles.identity}>
            <a href="#hero" onClick={go('hero')} className={styles.name}>{site.name}</a>
            <p>{t.footer.description}</p>
            <span className={styles.location}><span aria-hidden="true" />{t.footer.based}</span>
          </div>
          <nav aria-label="Footer navigation">
            <h3 className={styles.label}>{t.footer.explore}</h3>
            <ul className={styles.links}>
              {site.nav.filter(({ id }) => id !== 'contact').map(({ id }, index) => (
                <li key={id}><a href={`#${id}`} onClick={go(id)}>{t.nav[index]}</a></li>
              ))}
            </ul>
          </nav>
          <div>
            <h3 className={styles.label}>{t.footer.connect}</h3>
            <ul className={styles.links}>
              {socials.map((social) => (
                <li key={social.name}>
                  <a href={social.href} target="_blank" rel="noopener noreferrer">
                    {social.name}<ArrowRight size={15} aria-hidden="true" /><span className="sr"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className={styles.bottom}>
          <p>&copy; {new Date().getFullYear()} {site.name}. {t.footer.rights}</p>
          <a href="#hero" onClick={go('hero')} className={styles.top}>{t.footer.top}<ArrowUp size={16} aria-hidden="true" /></a>
        </div>
      </div>
    </footer>
  )
}
