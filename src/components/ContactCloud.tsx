'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
import { site } from '@/content'
import { useLenis } from '@/scroll/SmoothScrollProvider'
import Cloud3D from './Cloud3D'
import styles from './ContactCloud.module.css'

export default function ContactCloud() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [draftOpened, setDraftOpened] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [pointer, setPointer] = useState({ x: 0, y: 0 })
  const lenis = useLenis()

  useEffect(() => {
    if (!open) return
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    lenis?.stop()
    return () => {
      document.body.style.overflow = overflow
      lenis?.start()
    }
  }, [open, lenis])

  const showForm = () => {
    setDraftOpened(false)
    dialogRef.current?.showModal()
    setOpen(true)
  }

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
    <div className={styles.wrap}>
      <button ref={triggerRef} type="button" className={styles.cloud} onClick={showForm}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => { setHovered(false); setPointer({ x: 0, y: 0 }) }}
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect()
          setPointer({
            x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
            y: 1 - ((e.clientY - rect.top) / rect.height) * 2,
          })
        }}
        aria-label="Let's work together. Click me to open the contact form."
        aria-haspopup="dialog" aria-controls="contact-form-dialog" aria-expanded={open}>
        <Cloud3D className={styles.shape} hovered={hovered} pointer={pointer} />
        <span className={styles.sequence} aria-hidden="true">
          <span className={styles.first}>Let&rsquo;s work<br /><em>together.</em></span>
          <span className={styles.second}>Click me <ArrowUpRight size={30} strokeWidth={1.5} /></span>
        </span>
      </button>

      <dialog ref={dialogRef} id="contact-form-dialog" className={styles.dialog} data-lenis-prevent
        aria-labelledby="form-title" aria-describedby="form-intro"
        onClose={() => { setOpen(false); triggerRef.current?.focus({ preventScroll: true }) }}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return
          const bounds = event.currentTarget.getBoundingClientRect()
          if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
            dialogRef.current?.close()
          }
        }}>
        <button type="button" className={styles.close} onClick={() => dialogRef.current?.close()} aria-label="Close contact form"><X size={22} /></button>
        <p className={styles.eyebrow}>Contact</p>
        <h2 id="form-title">Let&rsquo;s work <em>together.</em></h2>
        <p id="form-intro" className={styles.intro}>Describe your project or leave a question.</p>
        <form onSubmit={createDraft}>
          <div className={styles.fields}>
            <label htmlFor="contact-name">Your name<input autoFocus id="contact-name" name="name" autoComplete="name" required maxLength={100} pattern=".*\S.*" placeholder="Your name" /></label>
            <label htmlFor="contact-email">Email address<input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" /></label>
          </div>
          <label htmlFor="contact-message">Message<textarea id="contact-message" name="message" required minLength={10} maxLength={1500} rows={4} placeholder="What do you need built? Include a timeline if you have one." /></label>
          <p className={styles.hint}>This opens a draft in your email app. Review it and send it when you&rsquo;re ready.</p>
          <button type="submit" className={styles.submit}>Continue in email <ArrowUpRight size={20} aria-hidden="true" /></button>
          {draftOpened && <p role="status" className={styles.status}>Your email app should open with your message. Nothing has been sent yet. If it doesn&rsquo;t open, email <a href={`mailto:${site.email}`}>{site.email}</a> directly.</p>}
        </form>
      </dialog>
    </div>
  )
}
