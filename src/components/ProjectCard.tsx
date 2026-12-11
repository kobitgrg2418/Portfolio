'use client'
import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import type { Project } from '@/content'
import { robotState } from '@/scene/robotState'
import styles from './ProjectCard.module.css'

export default function ProjectCard({ project, index }: { project: Project; index: number }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const cardRef = useRef<HTMLElement>(null)
  const pointAtCard = () => { robotState.projectTarget = cardRef.current }
  const releaseCard = () => {
    const card = cardRef.current
    if (robotState.projectTarget === card && !card?.matches(':hover') && !card?.contains(document.activeElement)) {
      robotState.projectTarget = null
    }
  }

  useEffect(() => () => {
    if (robotState.projectTarget === cardRef.current) robotState.projectTarget = null
  }, [])

  // Lazy: only load and play while on screen.
  useEffect(() => {
    const el = videoRef.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (el.preload !== 'auto') el.preload = 'auto'; el.play().catch(() => {}) } else el.pause()
    }, { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <motion.article
      ref={cardRef}
      tabIndex={0}
      aria-label={project.title}
      onPointerEnter={pointAtCard}
      onPointerLeave={releaseCard}
      onPointerCancel={() => { robotState.projectTarget = null }}
      onFocus={pointAtCard}
      onBlur={releaseCard}
      className={styles.card}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.9, delay: (index % 2) * 0.08, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className={styles.media}>
        <video ref={videoRef} src={project.video} poster={project.poster} muted loop playsInline preload="none" aria-label={`${project.title} walkthrough`} />
      </div>
      <div className={styles.body}>
        <div>
          <h3>{project.title}</h3>
          <p>{project.blurb}</p>
          <ul className={styles.tags}>{project.tags.map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
        {project.href && (
          <a href={project.href} className={styles.link} aria-label={`Open ${project.title}`}><ArrowUpRight size={20} strokeWidth={1.5} /></a>
        )}
      </div>
    </motion.article>
  )
}
