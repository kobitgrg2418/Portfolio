import * as THREE from 'three'

export type ActorMotion = {
  wave: boolean
  walk: number
  point: THREE.Vector3 | null
  reducedMotion: boolean
}

export type Actor = {
  root: THREE.Object3D
  update: (dt: number, timeScale: number, motion?: ActorMotion) => void
  bodyMats: THREE.MeshStandardMaterial[]
  jointMats: THREE.MeshStandardMaterial[]
}

export const makeBodyMat = () => new THREE.MeshStandardMaterial({ color: '#2B2B2E', roughness: 0.55, metalness: 0.1 })
export const makeJointMat = () => new THREE.MeshStandardMaterial({ color: '#6e6e73', roughness: 0.4, metalness: 0.6 })

/** Stand-in used when the GLB model is unavailable. 1.8 units tall, feet at y = 0. */
export function createProceduralRobot(): Actor {
  const body = makeBodyMat()
  const joint = makeJointMat()
  const root = new THREE.Group()
  const add = (parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m
  }
  const pivot = (parent: THREE.Object3D, x: number, y: number) => {
    const g = new THREE.Group(); g.position.set(x, y, 0); parent.add(g); return g
  }
  const torso = pivot(root, 0, 0.95)
  add(torso, new THREE.CapsuleGeometry(0.2, 0.3, 8, 16), body, 0, 0.27, 0)
  add(torso, new THREE.SphereGeometry(0.06, 16, 16), joint, 0, 0.58, 0)
  const head = pivot(torso, 0, 0.7)
  add(head, new THREE.SphereGeometry(0.14, 24, 24), body, 0, 0.08, 0)
  add(head, new THREE.BoxGeometry(0.16, 0.04, 0.05), joint, 0, 0.1, 0.12)

  const limb = (parent: THREE.Object3D, x: number, y: number, len: number, r: number) => {
    const up = pivot(parent, x, y)
    add(up, new THREE.SphereGeometry(r * 1.15, 16, 16), joint)
    add(up, new THREE.CapsuleGeometry(r, len - r * 2, 6, 12), body, 0, -len / 2, 0)
    const low = pivot(up, 0, -len)
    add(low, new THREE.SphereGeometry(r * 1.05, 16, 16), joint)
    add(low, new THREE.CapsuleGeometry(r * 0.9, len - r * 2, 6, 12), body, 0, -len / 2, 0)
    return { up, low }
  }
  const armL = limb(torso, -0.29, 0.5, 0.3, 0.05)
  const armR = limb(torso, 0.29, 0.5, 0.3, 0.05)
  const legL = limb(root, -0.1, 0.95, 0.46, 0.07)
  const legR = limb(root, 0.1, 0.95, 0.46, 0.07)
  add(legL.low, new THREE.BoxGeometry(0.12, 0.06, 0.22), body, 0, -0.44, 0.04)
  add(legR.low, new THREE.BoxGeometry(0.12, 0.06, 0.22), body, 0, -0.44, 0.04)

  let phase = 0
  return {
    root, bodyMats: [body], jointMats: [joint],
    update(dt, ts) {
      phase += dt * ts * 5.2
      const s = Math.sin(phase), c = Math.cos(phase)
      const amp = 0.25 + Math.min(ts, 1.6) * 0.3
      legL.up.rotation.x = s * amp
      legR.up.rotation.x = -s * amp
      legL.low.rotation.x = Math.max(0, -c) * amp * 1.1
      legR.low.rotation.x = Math.max(0, c) * amp * 1.1
      armL.up.rotation.x = -s * amp * 0.8
      armR.up.rotation.x = s * amp * 0.8
      armL.low.rotation.x = -0.25
      armR.low.rotation.x = -0.25
      torso.position.y = 0.95 + Math.abs(s) * 0.012 * ts + Math.sin(phase * 0.2) * 0.004
      head.rotation.y = Math.sin(phase * 0.15) * 0.08
    },
  }
}
