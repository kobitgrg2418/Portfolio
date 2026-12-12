'use client'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { loadGlbActor } from './glbActor'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { robotState, ROBOT_CAMERA } from './robotState'
import { setSceneStatus } from './sceneStatus'
import { createProceduralRobot, type Actor } from './proceduralRobot'

const GRAPHITE = new THREE.Color('#2B2B2E')
const WHITE = new THREE.Color('#F5F5F7')

export default function RobotCanvas() {
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Fresh canvas per mount: Strict Mode re-runs this effect, and a canvas whose
    // context was released by the first cleanup can never create a new one.
    const wrap = wrapRef.current!
    const canvas = document.createElement('canvas')
    canvas.className = 'robot-canvas'
    wrap.appendChild(canvas)
    let disposed = false
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    } catch {
      // No WebGL available: let the page continue without the robot.
      canvas.remove()
      setSceneStatus({ progress: 1, ready: true })
      return
    }
    renderer.setClearColor(0x000000, 0)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.shadowMap.enabled = true
    const dprCap = () => (window.innerWidth < 768 ? 1.5 : 2)

    const scene = new THREE.Scene()
    const FOV = ROBOT_CAMERA.fov, DIST = ROBOT_CAMERA.distance
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50)
    camera.position.set(0, 0, DIST)

    const pmrem = new THREE.PMREMGenerator(renderer)
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = envTex
    scene.environmentIntensity = 0.65

    const key = new THREE.DirectionalLight(0xffffff, 1.25)
    key.position.set(-2.5, 4, 3)
    key.castShadow = true
    scene.add(key)
    const fill = new THREE.DirectionalLight(0xffffff, 0.65)
    fill.position.set(3, 1.5, 4)
    scene.add(fill)
    const rim = new THREE.DirectionalLight(0xffffff, 0.8)
    rim.position.set(3, 2, -3)
    scene.add(rim)

    const holder = new THREE.Group()
    const pivot = new THREE.Group()
    holder.add(pivot)
    scene.add(holder)

    // Soft blob shadow under the feet
    const sc = document.createElement('canvas'); sc.width = sc.height = 128
    const sx = sc.getContext('2d')!
    const g = sx.createRadialGradient(64, 64, 4, 64, 64, 64)
    g.addColorStop(0, 'rgba(0,0,0,0.38)'); g.addColorStop(1, 'rgba(0,0,0,0)')
    sx.fillStyle = g; sx.fillRect(0, 0, 128, 128)
    const shadowTex = new THREE.CanvasTexture(sc)
    const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), shadowMat)
    shadow.rotation.x = -Math.PI / 2
    shadow.position.y = 0.01
    holder.add(shadow)

    let actor: Actor | null = null

    const manager = new THREE.LoadingManager()
    manager.onProgress = (_u, loaded, total) => setSceneStatus({ progress: total ? loaded / total : 0 })

    const finish = () => {
      if (disposed) return
      setSceneStatus({ progress: 1, ready: true })
      canvas.style.opacity = '1'
    }
    const useFallback = () => {
      if (disposed || actor) return
      actor = createProceduralRobot()
      pivot.add(actor.root)
      finish()
    }

    const disposeActor = (value: Actor) => {
      value.root.traverse((object) => {
        const mesh = object as THREE.Mesh
        if (!mesh.isMesh) return
        mesh.geometry.dispose()
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
        materials.forEach((material) => {
          Object.values(material).forEach((value) => { if (value instanceof THREE.Texture) value.dispose() })
          material.dispose()
        })
      })
    }

    loadGlbActor(manager)
      .then((a) => {
        if (disposed) { disposeActor(a); return }
        if (actor) { pivot.remove(actor.root); disposeActor(actor) }
        actor = a
        canvas.dataset.model = 'kobit-glb'
        pivot.add(a.root)
        window.clearTimeout(safety)
        finish()
      })
      .catch(() => useFallback()) // Keep the page usable if the GLB cannot load.
    const safety = window.setTimeout(useFallback, 8000)

    const resize = () => {
      const w = window.innerWidth, h = window.innerHeight
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, dprCap()))
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    window.addEventListener('resize', resize)

    let last = performance.now()
    const getDelta = () => { const n = performance.now(); const d = (n - last) / 1000; last = n; return d }
    let speedS = 0, yawS = 0, prevX = robotState.x, raf = 0
    const halfH = Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * DIST
    const hero = document.getElementById('hero')
    const pointTarget = new THREE.Vector3()
    let lastScrollY = window.scrollY
    let travelDirection = 0
    let travelSpeed = 0
    let previousTimelineTravel = robotState.timelineTravel
    let wasOnTimeline = false
    let timelineSpeed = 0
    let timelineDirection = 1
    let stillTime = 0
    let hoverTime = 0
    let hoveredCard: HTMLElement | null = null

    const frame = () => {
      raf = requestAnimationFrame(frame)
      if (document.hidden) { getDelta(); return }
      const dt = Math.min(getDelta(), 0.05)
      const s = robotState
      const a = 1 - Math.exp(-dt * 6)

      const scrollSpeed = Math.abs(window.scrollY - lastScrollY) / Math.max(dt, 0.001)
      lastScrollY = window.scrollY
      speedS += ((reduce ? 0 : Math.min(Math.max(Math.abs(s.speed) / 25, scrollSpeed / 700), 1)) - speedS) * a

      const halfW = halfH * camera.aspect
      const timelineDelta = s.timelineActive && wasOnTimeline ? s.timelineTravel - previousTimelineTravel : 0
      previousTimelineTravel = s.timelineTravel
      wasOnTimeline = s.timelineActive
      timelineSpeed += (timelineDelta * 2 * halfH / Math.max(dt, 0.001) - timelineSpeed) * (1 - Math.exp(-dt * 8))
      if (Math.abs(timelineSpeed) > 0.02) timelineDirection = Math.sign(timelineSpeed)
      holder.position.set(s.x * halfW, s.y * halfH - 0.9 * s.scale, 0)
      holder.scale.setScalar(s.scale)

      const horizontalSpeed = (s.x - prevX) * halfW / Math.max(dt, 0.001)
      prevX = s.x
      travelSpeed += (horizontalSpeed - travelSpeed) * (1 - Math.exp(-dt * 8))
      const moving = !reduce && Math.abs(travelSpeed) > 0.055
      stillTime = moving || scrollSpeed > 35 ? 0 : stillTime + dt
      if (moving) travelDirection = Math.sign(travelSpeed)
      const card = s.projectTarget
      const rect = card?.isConnected ? card.getBoundingClientRect() : null
      if (card !== hoveredCard) {
        hoveredCard = card
        hoverTime = 0
      }
      hoverTime = stillTime > 0.2 ? hoverTime + dt : 0
      const pointing = !s.timelineActive && hoverTime > 0.3 && !!rect && rect.bottom > 0 && rect.top < window.innerHeight
      if (pointing && rect) {
        pointTarget.set(
          ((rect.left + rect.width / 2) / window.innerWidth * 2 - 1) * halfW,
          (1 - (rect.top + rect.height / 2) / window.innerHeight * 2) * halfH,
          0,
        )
      }
      const walkingAcross = !reduce && (moving || (stillTime < 0.3 && travelDirection !== 0))
      const walkSpeed = reduce ? 0 : s.timelineActive ? Math.min(Math.abs(timelineSpeed) * 2, 1) : pointing ? 0 : walkingAcross ? Math.min(Math.abs(travelSpeed) * 1.8, 1) : 0
      const yawTarget = s.timelineActive ? (timelineDirection > 0 ? 0 : 180) : walkSpeed > 0.035 ? travelDirection * 65 : 0
      yawS += (yawTarget - yawS) * a
      pivot.rotation.y = THREE.MathUtils.degToRad(yawS)

      const overHero = !!hero && hero.getBoundingClientRect().bottom > window.innerHeight * 0.5
      canvas.dataset.hero = String(overHero)
      const waving = overHero && speedS < 0.12
      canvas.dataset.gesture = pointing ? 'point' : walkSpeed > 0.035 ? 'walk' : waving ? 'wave' : 'idle'
      canvas.dataset.timeline = String(s.timelineActive)
      holder.updateMatrixWorld(true)
      actor?.update(dt, 0.2 + speedS * 1.4, {
        wave: waving, walk: walkSpeed, point: pointing ? pointTarget : null, reducedMotion: reduce,
      })

      const tone = THREE.MathUtils.clamp(s.tone, 0, 1)
      actor?.bodyMats.forEach((m) => m.color.copy(GRAPHITE).lerp(WHITE, tone))
      shadowMat.opacity = 1 - tone * 0.6

      renderer.render(scene, camera)
    }
    frame()

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      window.clearTimeout(safety)
      window.removeEventListener('resize', resize)
      robotState.projectTarget = null
      if (actor) disposeActor(actor)
      scene.traverse((o) => {
        const m = o as THREE.Mesh
        if (m.isMesh && !actor?.root.getObjectById(m.id)) {
          m.geometry?.dispose()
          const mats = Array.isArray(m.material) ? m.material : [m.material]
          mats.forEach((x) => x?.dispose())
        }
      })
      shadowTex.dispose(); envTex.dispose(); pmrem.dispose()
      renderer.dispose()
      canvas.remove()
    }
  }, [])

  return <div ref={wrapRef} aria-hidden="true" />
}

