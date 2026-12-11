// Single proxy object tweened by GSAP. x/y are normalised screen coords (-1..1), yaw in degrees.
export type Pose = { x: number; y: number; scale: number; yaw: number }
export const ROBOT_CAMERA = { fov: 35, distance: 4.08 }

export const robotState = {
  x: 0, y: -0.05, scale: 1, yaw: 0,
  speed: 0, // scroll velocity, written by SmoothScrollProvider
  tone: 0,  // 0 = graphite (light sections), 1 = white (dark sections)
  projectTarget: null as HTMLElement | null,
  timelineActive: false,
  timelineTravel: 0,
}

type PoseSet = { hero: Pose; about: Pose; aboutEnd: Pose; projects: Pose; timeline: Pose; footer: Pose }

// Starting points: tune these so the robot never covers readable text.
const desktop: PoseSet = {
  hero:     { x: 0.14,  y: -0.05, scale: 1.0,  yaw: 0 }, // nudged right so it clears the name
  about:    { x: 0.78,  y: -0.72, scale: 0.28, yaw: -55 },
  aboutEnd: { x: 0.45,  y: -0.72, scale: 0.28, yaw: -80 },
  projects: { x: -0.78, y: -0.70, scale: 0.28, yaw: 40 },
  timeline: { x: 0,     y: 0.5,   scale: 0.3,  yaw: 0 },
  footer:   { x: 0.8,   y: -0.7,  scale: 0.35, yaw: 0 },
}
// Second keyframe set for screens under 768px.
const mobile: PoseSet = {
  hero:     { x: 0,     y: -0.2,  scale: 0.7,  yaw: 0 },
  about:    { x: 0.78,  y: -0.8,  scale: 0.2,  yaw: -55 },
  aboutEnd: { x: 0.4,   y: -0.8,  scale: 0.2,  yaw: -80 },
  projects: { x: -0.78, y: -0.8,  scale: 0.2,  yaw: 40 },
  timeline: { x: -0.84, y: 0.5,   scale: 0.22, yaw: 0 },
  footer:   { x: 0.76,  y: -0.78, scale: 0.26, yaw: 0 },
}
export const isMobile = () => typeof window !== 'undefined' && window.innerWidth < 768
export const getPoses = (): PoseSet => (isMobile() ? mobile : desktop)
