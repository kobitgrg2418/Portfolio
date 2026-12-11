'use client'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'

type Cloud3DProps = {
  className?: string
  hovered?: boolean
  pointer?: { x: number; y: number }
}

// Sculpted puffs forming a volumetric 3D thought cloud: [x, y, z, radius, scaleX, scaleY, scaleZ]
const PUFFS: [number, number, number, number, number, number, number][] = [
  [0.0,   0.18,  0.08, 0.72, 1.18, 0.95, 0.72], // center-top crown
  [-0.78, 0.05,  0.02, 0.58, 1.05, 0.92, 0.68], // upper-left
  [0.78,  0.08,  0.04, 0.56, 1.05, 0.92, 0.68], // upper-right
  [-1.28, -0.26, -0.02, 0.46, 1.0,  0.90, 0.64], // far-left
  [1.26,  -0.24, -0.02, 0.46, 1.0,  0.90, 0.64], // far-right
  [-0.52, -0.34, 0.10, 0.54, 1.15, 0.78, 0.66], // lower-left base
  [0.48,  -0.34, 0.10, 0.54, 1.15, 0.78, 0.66], // lower-right base
  [0.0,   -0.32, 0.16, 0.58, 1.25, 0.76, 0.68], // lower-center base
  [-0.35, 0.36, -0.10, 0.44, 1.0,  0.95, 0.62], // back-left fullness
  [0.42,  0.34, -0.10, 0.42, 1.0,  0.95, 0.62], // back-right fullness
]

export default function Cloud3D({ className, hovered = false, pointer = { x: 0, y: 0 } }: Cloud3DProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const stateRef = useRef({ hovered, pointer })
  stateRef.current = { hovered, pointer }

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    const canvas = document.createElement('canvas')
    canvas.style.width = '100%'
    canvas.style.height = '100%'
    canvas.style.display = 'block'
    host.appendChild(canvas)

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

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(34, 400 / 260, 0.1, 30)
    camera.position.set(0, -0.08, 6.2)

    // Soft studio lighting for clay-like 3D volume
    const hemi = new THREE.HemisphereLight(0xffffff, 0xc7c7d2, 1.05)
    scene.add(hemi)

    const key = new THREE.DirectionalLight(0xffffff, 1.3)
    key.position.set(-2.5, 4, 4.5)
    scene.add(key)

    const fill = new THREE.DirectionalLight(0xeef2ff, 0.55)
    fill.position.set(3.5, 1.2, 3.5)
    scene.add(fill)

    const rim = new THREE.DirectionalLight(0xffffff, 0.75)
    rim.position.set(1.5, 3, -4)
    scene.add(rim)

    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xf7f7fa,
      roughness: 0.7,
      metalness: 0.04,
    })

    const sphereGeo = new THREE.SphereGeometry(1, 32, 24)
    const cloudGroup = new THREE.Group()
    cloudGroup.position.set(0, 0.24, 0)
    scene.add(cloudGroup)

    PUFFS.forEach(([x, y, z, r, sx, sy, sz]) => {
      const mesh = new THREE.Mesh(sphereGeo, cloudMat)
      mesh.position.set(x, y, z)
      mesh.scale.set(r * sx, r * sy, r * sz)
      cloudGroup.add(mesh)
    })

    // Two smaller 3D thought-bubble spheres trailing down-right toward the robot's head
    const bubble1 = new THREE.Mesh(sphereGeo, cloudMat)
    bubble1.position.set(0.72, -0.92, 0.12)
    bubble1.scale.set(0.19, 0.16, 0.16)
    scene.add(bubble1)

    const bubble2 = new THREE.Mesh(sphereGeo, cloudMat)
    bubble2.position.set(1.04, -1.24, 0.18)
    bubble2.scale.set(0.105, 0.095, 0.095)
    scene.add(bubble2)

    const resize = () => {
      const w = host.clientWidth || 400
      const h = host.clientHeight || 260
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(host)

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let inView = true
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
    }, { threshold: 0.05 })
    io.observe(host)

    let raf = 0
    let start = performance.now()
    let rotX = 0
    let rotY = 0
    let scl = 1

    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (document.hidden || !inView) return

      const t = (performance.now() - start) / 1000
      const { hovered: isHovered, pointer: ptr } = stateRef.current

      if (!reduce) {
        const floatY = Math.sin(t * 1.45) * 0.055
        cloudGroup.position.y = 0.24 + floatY
        bubble1.position.y = -0.92 + Math.sin(t * 1.45 - 0.8) * 0.045
        bubble2.position.y = -1.24 + Math.sin(t * 1.45 - 1.5) * 0.035

        const targetRotY = isHovered ? ptr.x * 0.22 : Math.sin(t * 0.75) * 0.06
        const targetRotX = isHovered ? -ptr.y * 0.16 : Math.cos(t * 0.6) * 0.03
        const targetScale = isHovered ? 1.04 : 1

        rotX += (targetRotX - rotX) * 0.08
        rotY += (targetRotY - rotY) * 0.08
        scl += (targetScale - scl) * 0.08

        cloudGroup.rotation.set(rotX, rotY, 0)
        cloudGroup.scale.setScalar(scl)
      }

      renderer.render(scene, camera)
    }
    tick()

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      sphereGeo.dispose()
      cloudMat.dispose()
      renderer.dispose()
      canvas.remove()
    }
  }, [])

  return <div ref={hostRef} className={className} aria-hidden="true" />
}
