'use client'

import { useState, type FormEvent } from 'react'
import { ArrowRight } from 'lucide-react'
import { site } from '@/content'
import Reveal from '@/components/Reveal'
import styles from './Contact.module.css'

export default function Contact() {
  const [draftOpened, setDraftOpened] = useState(false)

  const createDraft = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = String(data.get('name') ?? '').trim()
    const email = String(data.get('email') ?? '').trim()
    const message = String(data.get('message') ?? '').trim()
    if (!name || !email || !message) return
    const subject = encodeURIComponent(`Let's work together - ${name}`)
    const body = encodeURIComponent(`Hi Kobit,\n\n${message}\n\nFrom: ${name}\nEmail: ${email}`)
    window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`
    setDraftOpened(true)
  }

  return (
    <section id="contact" className={styles.section} aria-labelledby="contact-form-title">
      <div className={styles.inner}>
        <Reveal className={styles.heading}>
          <p className={styles.eyebrow}>04 / Contact</p>
          <h2 id="contact-form-title">Let&rsquo;s work<br /><em>together.</em></h2>
          <p className={styles.intro}>Describe your project, timeline, or leave a question.</p>
          <a className={styles.mail} href={`mailto:${site.email}`}>
            <span>{site.email}</span>
            <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" />
          </a>
        </Reveal>

        <Reveal index={1}>
          <form className={styles.form} onSubmit={createDraft}>
            <div className={styles.fields}>
              <label htmlFor="contact-name">
                Your name
                <input
                  id="contact-name"
                  name="name"
                  autoComplete="name"
                  required
                  maxLength={100}
                  pattern=".*\S.*"
                  placeholder="Your name"
                />
              </label>
              <label htmlFor="contact-email">
                Email address
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  placeholder="you@example.com"
                />
              </label>
            </div>
            <label htmlFor="contact-message">
              Message
              <textarea
                id="contact-message"
                name="message"
                required
                minLength={10}
                maxLength={1500}
                rows={5}
                placeholder="What do you need built? Include a timeline if you have one."
              />
            </label>
            <p className={styles.hint}>
              This opens a draft in your email app. Review it and send it when you&rsquo;re ready.
            </p>
            <button type="submit" className={styles.submit}>
              Continue in email
              <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" />
            </button>
            {draftOpened && (
              <p role="status" className={styles.status}>
                Your email app should open with your message. Nothing has been sent yet. If it doesn&rsquo;t open, email{' '}
                <a href={`mailto:${site.email}`}>{site.email}</a> directly.
              </p>
            )}
          </form>
        </Reveal>
      </div>
    </section>
  )
}
