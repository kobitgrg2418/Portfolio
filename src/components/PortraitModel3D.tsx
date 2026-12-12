'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { loadGlbActor } from '@/scene/glbActor'

export default function PortraitModel3D({ className }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return

    let disposed = false
    let started = false
    let cleanupScene: (() => void) | null = null

    const start = () => {
      if (started || disposed) return
      started = true

      const canvas = document.createElement('canvas')
      canvas.style.width = '100%'
      canvas.style.height = '100%'
      canvas.style.display = 'block'
      wrap.appendChild(canvas)

      let renderer: THREE.WebGLRenderer
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
      } catch {
        canvas.remove()
        return
      }

      renderer.setClearColor(0x000000, 0)
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.05
      renderer.outputColorSpace = THREE.SRGBColorSpace
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))

      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 20)
      camera.position.set(0, 1.46, 2.05)
      camera.lookAt(0, 1.38, 0)

      const pmrem = new THREE.PMREMGenerator(renderer)
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
      scene.environment = envTex
      scene.environmentIntensity = 0.7

      const key = new THREE.DirectionalLight(0xffffff, 1.35)
      key.position.set(-2.2, 3.5, 3)
      scene.add(key)

      const fill = new THREE.DirectionalLight(0xffffff, 0.7)
      fill.position.set(2.8, 1.5, 3.2)
      scene.add(fill)

      const rim = new THREE.DirectionalLight(0xffffff, 0.9)
      rim.position.set(2.4, 2.2, -2.5)
      scene.add(rim)

      const pivot = new THREE.Group()
      scene.add(pivot)

      const resize = () => {
        const w = wrap.clientWidth || 1
        const h = wrap.clientHeight || 1
        renderer.setSize(w, h, false)
        camera.aspect = w / h
        camera.updateProjectionMatrix()
      }
      resize()

      const ro = new ResizeObserver(resize)
      ro.observe(wrap)

      let pointerX = 0
      let pointerY = 0
      const onPointerMove = (e: PointerEvent) => {
        const rect = wrap.getBoundingClientRect()
        pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1
        pointerY = ((e.clientY - rect.top) / rect.height) * 2 - 1
      }
      const onPointerLeave = () => {
        pointerX = 0
        pointerY = 0
      }
      wrap.addEventListener('pointermove', onPointerMove)
      wrap.addEventListener('pointerleave', onPointerLeave)

      let loadedActor: Awaited<ReturnType<typeof loadGlbActor>> | null = null
      loadGlbActor(new THREE.LoadingManager())
        .then((actor) => {
          if (disposed) return
          loadedActor = actor
          pivot.add(actor.root)
        })
        .catch(() => {})

      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      let raf = 0
      let last = performance.now()

      const tick = (now: number) => {
        if (disposed) return
        const dt = Math.min((now - last) / 1000, 0.05)
        last = now

        if (loadedActor) {
          const desiredYaw = pointerX * 0.32 + (reduce ? 0 : Math.sin(now * 0.0007) * 0.06)
          const desiredPitch = pointerY * 0.06
          pivot.rotation.y += (desiredYaw - pivot.rotation.y) * Math.min(1, dt * 5)
          pivot.rotation.x += (desiredPitch - pivot.rotation.x) * Math.min(1, dt * 5)
          loadedActor.update(dt, 1, { wave: false, walk: 0, point: null, reducedMotion: reduce })
        }

        renderer.render(scene, camera)
        raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)

      cleanupScene = () => {
        cancelAnimationFrame(raf)
        ro.disconnect()
        wrap.removeEventListener('pointermove', onPointerMove)
        wrap.removeEventListener('pointerleave', onPointerLeave)
        if (loadedActor) {
          loadedActor.root.traverse((obj) => {
            const mesh = obj as THREE.Mesh
            if (!mesh.isMesh) return
            mesh.geometry.dispose()
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
            mats.forEach((m) => m.dispose())
          })
        }
        envTex.dispose()
        pmrem.dispose()
        renderer.dispose()
        canvas.remove()
      }
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          io.disconnect()
          start()
        }
      },
      { rootMargin: '200px' },
    )
    io.observe(wrap)

    return () => {
      disposed = true
      io.disconnect()
      cleanupScene?.()
    }
  }, [])

  return <div ref={wrapRef} className={className} role="img" aria-label="3D portrait model of Kobit Gurung" />
}
