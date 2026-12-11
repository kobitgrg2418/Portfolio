'use client'
import { projects } from '@/content'
import ProjectCard from '@/components/ProjectCard'
import Reveal from '@/components/Reveal'
import styles from './Projects.module.css'

export default function Projects() {
  return (
    <section id="projects" className={styles.section} aria-labelledby="projects-title">
      <div className={styles.inner}>
        <Reveal><p className="eyebrow">02 — Selected work</p></Reveal>
        <div data-parallax="-30"><Reveal index={1}><h2 id="projects-title" className={`sectionTitle ${styles.title}`}>Projects</h2></Reveal></div>
        <div className={styles.grid}>
          {projects.map((p, i) => (
            <div key={p.slug} data-parallax={i % 2 ? -36 : 18} className={i === 0 ? styles.wide : undefined}>
              <ProjectCard project={p} index={i} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
