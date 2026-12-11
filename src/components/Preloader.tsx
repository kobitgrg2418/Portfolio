'use client'
import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { site } from '@/content'
import { useSceneStatus } from '@/scene/sceneStatus'
import styles from './Preloader.module.css'

const EASE = [0.22, 1, 0.36, 1] as const

export default function Preloader() {
  const { progress, ready } = useSceneStatus()
  const [minDone, setMinDone] = useState(false)
  const reduce = useReducedMotion()
  const done = ready && minDone

  useEffect(() => { const t = setTimeout(() => setMinDone(true), 700); return () => clearTimeout(t) }, [])
  useEffect(() => {
    document.documentElement.style.overflow = done ? '' : 'hidden'
    return () => { document.documentElement.style.overflow = '' }
  }, [done])

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className={styles.wrap}
          initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          exit={reduce ? { opacity: 0 } : { clipPath: 'inset(0% 0% 100% 0%)' }}
          transition={{ duration: 0.85, ease: EASE }}
          role="status"
          aria-label="Loading"
        >
          <motion.div
            className={styles.inner}
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            <span className={styles.name}>{site.name}</span>
            <div className={styles.track}>
              <motion.div
                className={styles.bar}
                animate={{ scaleX: ready ? 1 : Math.max(0.08, progress * 0.9) }}
                transition={{ duration: 0.6, ease: EASE }}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
