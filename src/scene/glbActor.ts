import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import type { Actor } from './proceduralRobot'

function repairPalmMaterial(mesh: THREE.SkinnedMesh, coatMotion: { value: number }) {
  const indices = mesh.geometry.getAttribute('skinIndex')
  const weights = mesh.geometry.getAttribute('skinWeight')
  const positions = mesh.geometry.getAttribute('position')
  const mask = new Float32Array(indices.count)
  for (let i = 0; i < indices.count; i++) {
    let palmWeight = 0
    for (let k = 0; k < 4; k++) {
      const name = mesh.skeleton.bones[indices.getComponent(i, k)].name
      if (/RightHandThumb\d+$/.test(name)) palmWeight += weights.getComponent(i, k)
    }
    mask[i] = THREE.MathUtils.smoothstep(palmWeight, 0.15, 0.5)
      * (1 - THREE.MathUtils.smoothstep(positions.getY(i), 0.264, 0.275))
  }
  mesh.geometry.setAttribute('palmRepair', new THREE.BufferAttribute(mask, 1))
  const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
  materials.forEach((material) => {
    material.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float palmRepair;\nattribute float coatMask;\nuniform float coatMotion;\nvarying float vPalmRepair;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPalmRepair = palmRepair;')
        .replace('#include <skinning_vertex>', '#include <skinning_vertex>\ntransformed.z -= coatMask * coatMotion;')
      shader.uniforms.coatMotion = coatMotion
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vPalmRepair;')
        .replace('#include <map_fragment>', `
          #include <map_fragment>
          #ifdef USE_MAP
            // The source atlas has a black mark on this thumb-base island.
            // Sample the adjacent clean skin column, retaining its vertical shading.
            float palmIsland = smoothstep(0.092, 0.098, vMapUv.x)
              * (1.0 - smoothstep(0.124, 0.130, vMapUv.x))
              * smoothstep(0.960, 0.968, vMapUv.y);
            float repair = vPalmRepair * palmIsland;
            vec3 skin = mix(
              texture2D(map, vec2(0.126, clamp(vMapUv.y, 0.975, 0.988))).rgb,
              texture2D(map, vec2(0.100, 0.982)).rgb,
              0.35
            ) * diffuse;
            diffuseColor.rgb = mix(diffuseColor.rgb, skin, repair);
          #endif
        `)
        .replace('#include <roughnessmap_fragment>', `
          #include <roughnessmap_fragment>
          #ifdef USE_MAP
            roughnessFactor = mix(roughnessFactor, 0.75, repair);
          #endif
        `)
        .replace('#include <metalnessmap_fragment>', `
          #include <metalnessmap_fragment>
          #ifdef USE_MAP
            metalnessFactor = mix(metalnessFactor, 0.0, repair);
          #endif
        `)
        .replace('#include <normal_fragment_maps>', `
          #include <normal_fragment_maps>
          #ifdef USE_MAP
            normal = normalize(mix(normal, nonPerturbedNormal, repair));
          #endif
        `)
    }
    material.customProgramCacheKey = () => 'kobit-palm-repair-v1'
    material.needsUpdate = true
  })
}

function anchorCoat(mesh: THREE.SkinnedMesh) {
  const { skeleton, geometry } = mesh
  const hips = skeleton.bones.findIndex((bone) => /Hips$/.test(bone.name))
  const chest = skeleton.bones.findIndex((bone) => /Spine1$/.test(bone.name))
  if (hips < 0 || chest < 0) return
  const hipPosition = mesh.worldToLocal(skeleton.bones[hips].getWorldPosition(new THREE.Vector3()))
  const chestPosition = mesh.worldToLocal(skeleton.bones[chest].getWorldPosition(new THREE.Vector3()))
  const position = geometry.getAttribute('position')
  const indices = geometry.getAttribute('skinIndex')
  const source = geometry.getAttribute('skinWeight')
  const weights = new THREE.Float32BufferAttribute(new Float32Array(position.count * 4), 4)
  const coatMask = new Float32Array(position.count)
  const isArm = (joint: number) => /Shoulder|Arm|Hand/.test(skeleton.bones[joint].name)
  for (let i = 0; i < position.count; i++) {
    let dominant = 0
    for (let k = 1; k < 4; k++) {
      if (source.getComponent(i, k) > source.getComponent(i, dominant)) dominant = k
    }
    const bodyVertex = !isArm(indices.getComponent(i, dominant))
    const y = position.getY(i)
    const torso = bodyVertex && y > hipPosition.y - 0.1 && y < chestPosition.y + 0.08
    let torsoWeight = 0
    for (let k = 0; k < 4; k++) {
      if (/Hips$|Spine/.test(skeleton.bones[indices.getComponent(i, k)].name)) {
        torsoWeight += source.getComponent(i, k)
      }
    }
    // Fade by torso influence as well as height so the hem motion cannot
    // pull trousers or sleeves, or open cracks between differently weighted vertices.
    coatMask[i] = torsoWeight ** 4
      * THREE.MathUtils.smoothstep(y, hipPosition.y - 0.1, hipPosition.y - 0.08)
      * (1 - THREE.MathUtils.smoothstep(y, hipPosition.y - 0.04, hipPosition.y + 0.02))
    const influences = new Map<number, number>()
    for (let k = 0; k < 4; k++) {
      let joint = indices.getComponent(i, k)
      // The auto-rig gives some coat vertices 10–20% finger influence.
      // Remove that contamination only on vertices dominated by the body;
      // sleeves and hands keep their original weights, including at seams.
      if (torso && /Hand/.test(skeleton.bones[joint].name)) joint = y < hipPosition.y ? hips : chest
      // The lower coat should follow the pelvis rather than individual thighs.
      if (torso && y > hipPosition.y - 0.06 && /UpLeg/.test(skeleton.bones[joint].name)) joint = hips
      influences.set(joint, (influences.get(joint) ?? 0) + source.getComponent(i, k))
    }
    const sorted = [...influences].sort((a, b) => b[1] - a[1])
    const sum = sorted.reduce((total, [, weight]) => total + weight, 0) || 1
    for (let k = 0; k < 4; k++) {
      indices.setComponent(i, k, sorted[k]?.[0] ?? 0)
      weights.setComponent(i, k, (sorted[k]?.[1] ?? 0) / sum)
    }
  }
  indices.needsUpdate = true
  geometry.setAttribute('skinWeight', weights)
  geometry.setAttribute('coatMask', new THREE.BufferAttribute(coatMask, 1))
}
export async function loadGlbActor(manager: THREE.LoadingManager): Promise<Actor> {
  const gltf = await new GLTFLoader(manager)
    .setMeshoptDecoder(MeshoptDecoder)
    .loadAsync('/models/kobit.glb')
  const model = gltf.scene
  // This export faces +X. Bring its face toward the camera (+Z).
  model.rotation.y = -Math.PI / 2
  model.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(model)
  const center = box.getCenter(new THREE.Vector3())
  model.position.set(-center.x, -box.min.y, -center.z)
  const root = new THREE.Group()
  const coatMotion = { value: 0 }
  root.add(model)
  root.scale.setScalar(1.8 / Math.max(box.max.y - box.min.y, 0.001))
  model.traverse((object) => {
    const mesh = object as THREE.Mesh
    if (mesh.isMesh) {
      mesh.castShadow = true
      mesh.frustumCulled = false
      const skinned = mesh as THREE.SkinnedMesh
      if (skinned.isSkinnedMesh) {
        anchorCoat(skinned)
        repairPalmMaterial(skinned, coatMotion)
      }
    }
  })

  const bones = new Map<string, THREE.Bone>()
  const rest = new Map<THREE.Bone, THREE.Quaternion>()
  const previous = new Map<THREE.Bone, THREE.Quaternion>()
  model.traverse((object) => {
    if (!(object as THREE.Bone).isBone) return
    const bone = object as THREE.Bone
    // GLTFLoader removes ':' from names for animation property bindings.
    bones.set(bone.name.replace(/^mixamorig:?/, ''), bone)
    rest.set(bone, bone.quaternion.clone())
    previous.set(bone, bone.quaternion.clone())
  })

  const direction = new THREE.Vector3()
  const desired = new THREE.Vector3()
  const worldQ = new THREE.Quaternion()
  const parentQ = new THREE.Quaternion()
  const turn = new THREE.Quaternion()
  const shoulder = new THREE.Vector3()
  const elbow = new THREE.Vector3()
  const target = new THREE.Vector3()
  const localTarget = new THREE.Vector3()
  const identity = new THREE.Quaternion()
  const localFrame = new THREE.Matrix4()
  const worldFrame = new THREE.Matrix4()
  const fingerAxis = new THREE.Vector3()
  const across = new THREE.Vector3()
  const normal = new THREE.Vector3()
  const frameQ = new THREE.Quaternion()
  const restRootScale = root.scale.x
  const hipsBone = bones.get('Hips')
  const hipsRestPosition = hipsBone?.position.clone()
  const legs = ['Left', 'Right'].flatMap((side) => {
    const thigh = bones.get(`${side}UpLeg`)
    const shin = bones.get(`${side}Leg`)
    const foot = bones.get(`${side}Foot`)
    if (!thigh || !shin || !foot) return []
    const ankle = root.worldToLocal(foot.getWorldPosition(new THREE.Vector3()))
    const rootInverse = root.getWorldQuaternion(new THREE.Quaternion()).invert()
    const orientation = foot.getWorldQuaternion(new THREE.Quaternion()).premultiply(rootInverse)
    return [{ side, thigh, shin, foot, ankle, orientation, upper: shin.position.length(), lower: foot.position.length() }]
  })
  const arms = new Map(['Left', 'Right'].flatMap((side) => {
    const upper = bones.get(`${side}Arm`)
    const lower = bones.get(`${side}ForeArm`)
    const hand = bones.get(`${side}Hand`)
    if (!upper || !lower || !hand) return []
    const a = upper.getWorldPosition(new THREE.Vector3())
    const b = lower.getWorldPosition(new THREE.Vector3())
    const c = hand.getWorldPosition(new THREE.Vector3())
    const hinge = new THREE.Vector3().crossVectors(b.clone().sub(a), c.clone().sub(b)).normalize()
    const bindFrame = (bone: THREE.Bone, child: THREE.Bone) => {
      const y = child.position.clone().normalize()
      const x = hinge.clone().applyQuaternion(bone.getWorldQuaternion(new THREE.Quaternion()).invert())
      x.addScaledVector(y, -x.dot(y)).normalize()
      const z = new THREE.Vector3().crossVectors(x, y).normalize()
      return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)).invert()
    }
    return [[side, { upper, lower, hand, upperLength: lower.position.length(), lowerLength: hand.position.length(), upperFrame: bindFrame(upper, lower), lowerFrame: bindFrame(lower, hand) }] as const]
  }))
  const hipPosition = new THREE.Vector3()
  const anklePosition = new THREE.Vector3()
  const kneePosition = new THREE.Vector3()
  const legDirection = new THREE.Vector3()
  const kneePole = new THREE.Vector3()
  const footPitch = new THREE.Quaternion()
  const rootOrientation = new THREE.Quaternion()
  const referenceOrientation = new THREE.Quaternion()
  const alternateOrientation = new THREE.Quaternion()
  const armAxis = new THREE.Vector3()
  const armPole = new THREE.Vector3()
  const hingeAxis = new THREE.Vector3()
  const upperDirection = new THREE.Vector3()
  const lowerDirection = new THREE.Vector3()
  const gaitBones = /(?:UpLeg|Leg|Foot|ToeBase|Toe_End)$/
  let coatVelocity = 0, lastTravel = 0, hasTravel = false
  const travelPosition = new THREE.Vector3()
  let time = 0, stride = 0, walk = 0, pace = 0, wave = 0, point = 0

  // Aim the bone's actual child axis, rather than assuming a particular rig axis.
  const aim = (name: string, x: number, y: number, z: number, world = false, weight = 1) => {
    const bone = bones.get(name)
    const child = bone?.children.find((object) => (object as THREE.Bone).isBone)
    if (!bone || !child) return
    bone.updateWorldMatrix(true, false)
    bone.getWorldQuaternion(worldQ)
    direction.copy(child.position).normalize().applyQuaternion(worldQ)
    desired.set(x, y, z).normalize()
    if (!world) desired.transformDirection(root.matrixWorld)
    turn.setFromUnitVectors(direction, desired).multiply(worldQ)
    bone.parent!.getWorldQuaternion(parentQ).invert()
    bone.quaternion.slerp(parentQ.multiply(turn), weight)
  }

  const palm = (side: string, x: number, y: number, z: number, weight: number) => {
    const hand = bones.get(`${side}Hand`)
    const middle = bones.get(`${side}HandMiddle1`)
    const index = bones.get(`${side}HandIndex1`)
    const pinky = bones.get(`${side}HandPinky1`)
    if (!hand || !middle || !index || !pinky) return
    // Build a hand frame from the knuckles: the index knuckle alone is diagonal.
    fingerAxis.copy(middle.position).normalize()
    across.subVectors(index.position, pinky.position).addScaledVector(fingerAxis, -across.dot(fingerAxis)).normalize()
    normal.crossVectors(across, fingerAxis).normalize()
    localFrame.makeBasis(across, fingerAxis, normal)
    frameQ.setFromRotationMatrix(localFrame).invert()
    fingerAxis.set(x, y, z).normalize().transformDirection(root.matrixWorld)
    const palmSide = side === 'Right' ? 1 : -1
    // The greeting presents the open palm to the viewer.
    normal.set(0, 0, palmSide)
    normal.transformDirection(root.matrixWorld)
    across.crossVectors(fingerAxis, normal).normalize()
    normal.crossVectors(across, fingerAxis).normalize()
    worldFrame.makeBasis(across, fingerAxis, normal)
    turn.setFromRotationMatrix(worldFrame).multiply(frameQ)
    hand.parent!.getWorldQuaternion(parentQ).invert()
    hand.quaternion.slerp(parentQ.multiply(turn), weight)
  }

  const orientArmSegment = (bone: THREE.Bone, along: THREE.Vector3, bindFrame: THREE.Quaternion, weight: number) => {
    // Both segments share the same hinge axis. This controls sleeve roll as
    // well as direction, preventing the elbow from corkscrewing between aims.
    fingerAxis.copy(along).normalize().transformDirection(root.matrixWorld)
    across.copy(hingeAxis).transformDirection(root.matrixWorld)
    across.addScaledVector(fingerAxis, -across.dot(fingerAxis)).normalize()
    normal.crossVectors(across, fingerAxis).normalize()
    worldFrame.makeBasis(across, fingerAxis, normal)
    turn.setFromRotationMatrix(worldFrame).multiply(bindFrame)
    bone.getWorldQuaternion(worldQ)
    direction.copy(bone.children.find((child) => (child as THREE.Bone).isBone)!.position).normalize().applyQuaternion(worldQ)
    referenceOrientation.setFromUnitVectors(direction, fingerAxis).multiply(worldQ)
    // A hinge plane has two equivalent normal signs. Choose the one closest
    // to the native sleeve roll; the other can introduce a 180-degree twist.
    alternateOrientation.setFromAxisAngle(fingerAxis, Math.PI).multiply(turn)
    if (alternateOrientation.angleTo(referenceOrientation) < turn.angleTo(referenceOrientation)) {
      turn.copy(alternateOrientation)
    }
    bone.parent!.getWorldQuaternion(parentQ).invert()
    bone.quaternion.slerp(parentQ.multiply(turn), weight)
  }

  return {
    root,
    // Keep the GLB's original textured materials; section tinting is for the fallback.
    bodyMats: [], jointMats: [],
    update(dt, _timeScale, motion) {
      if (!motion) return
      const reduced = motion.reducedMotion
      if (!reduced) time += dt
      const blend = reduced ? 1 : 1 - Math.exp(-dt * 9)
      const speed = reduced || motion.point ? 0 : motion.walk
      pace = THREE.MathUtils.lerp(pace, speed, blend)
      walk = THREE.MathUtils.lerp(walk, speed > 0.035 ? 1 : 0, blend)
      wave = THREE.MathUtils.lerp(wave, motion.wave && !motion.point ? 1 : 0, blend)
      if (motion.point && point < 0.001) target.copy(motion.point)
      point = THREE.MathUtils.lerp(point, motion.point ? 1 : 0, blend)
      if (!reduced && pace > 0.01) stride += dt * Math.PI * 2 * (0.75 + pace * 0.6)
      root.getWorldPosition(travelPosition)
      const travel = hasTravel && dt > 0 ? (travelPosition.x - lastTravel) / dt : 0
      lastTravel = travelPosition.x
      hasTravel = true
      const coatTarget = Math.sin(stride) * walk * 0.0015
        - THREE.MathUtils.clamp(travel * 0.001, -0.002, 0.002)
      if (reduced) {
        coatVelocity = 0
        coatMotion.value = 0
      } else {
        const steps = Math.max(1, Math.ceil(dt * 120))
        const h = dt / steps
        for (let i = 0; i < steps; i++) {
          coatVelocity += (coatTarget - coatMotion.value) * 160 * h
          coatVelocity *= Math.exp(-18 * h)
          coatMotion.value += coatVelocity * h
        }
      }
      // Build each pose from the bind pose, then blend once at the end.
      rest.forEach((rotation, bone) => bone.quaternion.copy(rotation))
      if (hipsBone && hipsRestPosition) {
        hipsBone.position.copy(hipsRestPosition)
        hipsBone.position.y -= (0.004 + 0.0015 * Math.cos(stride * 2)) * walk
      }
      root.position.y = 0
      root.rotation.z = reduced ? 0 : Math.sin(time * 1.8) * 0.008 * wave
      root.scale.setScalar(restRootScale)
      root.updateWorldMatrix(true, true)

      const hips = bones.get('Hips')
      const spine = bones.get('Spine1')
      const counterTurn = Math.cos(stride) * 0.025 * walk
      hips?.rotateY(counterTurn)
      spine?.rotateY(-counterTurn * 0.7)

      // Each foot stays level through stance, then clears the floor on its
      // return. Solve the knee from the ankle target instead of swinging the
      // thigh and shin independently (which makes the feet skate and snap).
      const stepLength = 0.05 + pace * 0.025
      for (const leg of legs) {
        const cycle = (stride / (Math.PI * 2) + (leg.side === 'Right' ? 0.5 : 0)) % 1
        const stance = cycle < 0.62
        const progress = stance ? cycle / 0.62 : (cycle - 0.62) / 0.38
        const travel = stance ? progress : THREE.MathUtils.smootherstep(progress, 0, 1)
        const z = stance
          ? THREE.MathUtils.lerp(stepLength / 2, -stepLength / 2, travel)
          : THREE.MathUtils.lerp(-stepLength / 2, stepLength / 2, travel)
        const lift = stance ? 0 : Math.sin(progress * Math.PI) ** 1.4 * 0.018
        const pitch = stance
          ? -0.1 * (1 - THREE.MathUtils.smoothstep(progress, 0, 0.18)) + 0.15 * THREE.MathUtils.smoothstep(progress, 0.78, 1)
          : THREE.MathUtils.lerp(0.15, -0.1, progress)
        // Raise the ankle for toe-off, keeping the rotating toe above the floor.
        const rollHeight = Math.max(0, Math.sin(pitch)) * 0.075 + Math.max(0, -Math.sin(pitch)) * 0.018
        anklePosition.copy(leg.ankle)
        anklePosition.z += z
        anklePosition.y += lift + rollHeight
        root.worldToLocal(leg.thigh.getWorldPosition(hipPosition))
        legDirection.subVectors(anklePosition, hipPosition)
        const distance = THREE.MathUtils.clamp(legDirection.length(), Math.abs(leg.upper - leg.lower) + 0.001, (leg.upper + leg.lower) * 0.995)
        legDirection.normalize()
        const along = (leg.upper ** 2 - leg.lower ** 2 + distance ** 2) / (2 * distance)
        const bend = Math.sqrt(Math.max(0, leg.upper ** 2 - along ** 2))
        kneePole.set(0, 0, 1).addScaledVector(legDirection, -legDirection.z).normalize()
        kneePosition.copy(hipPosition).addScaledVector(legDirection, along).addScaledVector(kneePole, bend)
        direction.subVectors(kneePosition, hipPosition)
        aim(`${leg.side}UpLeg`, direction.x, direction.y, direction.z, false, walk)
        // Use the actual solved knee after the entry/exit blend.
        root.worldToLocal(leg.shin.getWorldPosition(kneePosition))
        direction.subVectors(anklePosition, kneePosition)
        aim(`${leg.side}Leg`, direction.x, direction.y, direction.z, false, walk)
        root.getWorldQuaternion(rootOrientation)
        footPitch.setFromAxisAngle(across.set(1, 0, 0), pitch)
        turn.copy(rootOrientation).multiply(footPitch).multiply(leg.orientation)
        leg.foot.parent!.getWorldQuaternion(parentQ).invert()
        leg.foot.quaternion.slerp(parentQ.multiply(turn), walk)
      }

      const swing = Math.cos(stride) * 0.2
      for (const [side, sign] of [['Left', 1], ['Right', -1]] as const) {
        const step = swing * sign
        aim(`${side}Arm`, sign * 0.12, -1, -step, false, walk)
        aim(`${side}ForeArm`, sign * 0.06, -1, 0.18 - step, false, walk)
      }

      if (wave > 0.001) {
        // Leave the elbow outside the jacket and carry the wave through the forearm.
        const greeting = Math.sin(time * 3.8) * (0.65 + 0.35 * Math.cos(time * 1.25))
        aim('LeftArm', 0.92, -0.28, 0.38, false, wave)
        aim('LeftForeArm', 0.32 + greeting * 0.18, 0.93, 0.40, false, wave)
        palm('Left', 0.30 + greeting * 0.24, 0.95, 0.20, wave * 0.88)
      }

      if (motion.point) {
        if (point < 0.01) target.copy(motion.point)
        else target.lerp(motion.point, blend)
      }
      if (point > 0.001) {
        root.updateWorldMatrix(true, true)
        root.worldToLocal(localTarget.copy(target))
        const side = localTarget.x >= 0 ? 'Left' : 'Right'
        const arm = arms.get(side)
        if (arm) {
          arm.upper.getWorldPosition(shoulder)
          root.worldToLocal(localTarget.copy(target))
          root.worldToLocal(shoulder)
          direction.subVectors(localTarget, shoulder).normalize()
          const sign = side === 'Left' ? 1 : -1
          const elevation = THREE.MathUtils.clamp(Math.atan2(direction.y, Math.abs(direction.x)), -0.65, 1.1)
          armAxis.set(sign * Math.cos(elevation), Math.sin(elevation), 0.08).normalize()
          const reach = (arm.upperLength + arm.lowerLength) * 0.95
          const along = (arm.upperLength ** 2 - arm.lowerLength ** 2 + reach ** 2) / (2 * reach)
          const bend = Math.sqrt(Math.max(0, arm.upperLength ** 2 - along ** 2))
          armPole.set(0, -1, 0.3).addScaledVector(armAxis, -armPole.dot(armAxis)).normalize()
          elbow.copy(shoulder).addScaledVector(armAxis, along).addScaledVector(armPole, bend)
          upperDirection.subVectors(elbow, shoulder)
          // Continue the forearm toward the selected card, rather than a
          // fixed wrist target that can leave the finger pointing above it.
          lowerDirection.subVectors(localTarget, elbow)
          hingeAxis.crossVectors(upperDirection, lowerDirection).normalize()
          orientArmSegment(arm.upper, upperDirection, arm.upperFrame, point)
          orientArmSegment(arm.lower, lowerDirection, arm.lowerFrame, point)

          // Keep the wrist's native roll and only make a small correction to
          // continue the forearm line. A separately forced palm rotation twists
          // the cuff and can make an intact arm appear dislocated.
          const indexKnuckle = bones.get(`${side}HandIndex1`)
          if (indexKnuckle) {
            arm.hand.getWorldQuaternion(worldQ)
            fingerAxis.copy(indexKnuckle.position).normalize().applyQuaternion(worldQ)
            desired.copy(lowerDirection).normalize().transformDirection(root.matrixWorld)
            turn.setFromUnitVectors(fingerAxis, desired)
            const angle = 2 * Math.acos(THREE.MathUtils.clamp(Math.abs(turn.w), 0, 1))
            if (angle > 0.55) turn.slerp(identity, 1 - 0.55 / angle)
            turn.multiply(worldQ)
            arm.hand.parent!.getWorldQuaternion(parentQ).invert()
            arm.hand.quaternion.slerp(parentQ.multiply(turn), point)
          }
          for (const finger of ['Index', 'Middle', 'Ring', 'Pinky']) {
            for (let joint = 1; joint <= 3; joint++) {
              const bone = bones.get(`${side}Hand${finger}${joint}`)
              if (!bone) continue
              // Use an absolute finger pose: adding curl to the exported pose
              // over-bends the fingers and makes the hand resemble a claw.
              const curl = finger === 'Index' ? 0 : (joint === 1 ? 0.3 : 0.45)
              frameQ.setFromAxisAngle(across.set(1, 0, 0), (side === 'Left' ? -1 : 1) * curl)
              const bindRotation = rest.get(bone)
              if (bindRotation) frameQ.premultiply(bindRotation)
              bone.quaternion.slerp(frameQ, point)
            }
          }
          const index = bones.get(`${side}HandIndex1`)
          if (index) {
            root.worldToLocal(index.getWorldPosition(localTarget))
            direction.subVectors(root.worldToLocal(shoulder.copy(target)), localTarget)
            aim(`${side}HandIndex1`, direction.x, direction.y, direction.z, false, point)
          }
          const thumb = bones.get(`${side}HandThumb1`)
          if (thumb) thumb.quaternion.slerp(identity, point * 0.35)
        }
      }

      const head = bones.get('Head')
      if (head) {
        head.rotateX((reduced ? -0.02 : -0.025 + Math.sin(time * 1.8) * 0.012) * wave)
        head.rotateZ(0.025 * wave)
        if (point > 0.01) {
          root.worldToLocal(localTarget.copy(target))
          head.rotateY(THREE.MathUtils.clamp(localTarget.x * 0.18, -0.5, 0.5) * point)
        }
      }
      previous.forEach((rotation, bone) => {
        rotation.slerp(bone.quaternion, walk > 0.001 && gaitBones.test(bone.name) ? 1 : blend)
        bone.quaternion.copy(rotation)
      })
    },
  }
}


