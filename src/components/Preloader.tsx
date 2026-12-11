'use client'
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useSceneStatus } from '@/scene/sceneStatus'
import styles from './Preloader.module.css'

export default function Preloader() {
  const { progress, ready } = useSceneStatus()
  const [minDone, setMinDone] = useState(false)
  const done = ready && minDone

  useEffect(() => { const t = setTimeout(() => setMinDone(true), 700); return () => clearTimeout(t) }, [])
  useEffect(() => {
    document.documentElement.style.overflow = done ? '' : 'hidden'
    return () => { document.documentElement.style.overflow = '' }
  }, [done])

  return (
    <AnimatePresence>
      {!done && (
        <motion.div className={styles.wrap} exit={{ opacity: 0 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} role="status" aria-label="Loading">
          <div className={styles.track}>
            <motion.div className={styles.bar} animate={{ scaleX: ready ? 1 : Math.max(0.08, progress * 0.9) }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
