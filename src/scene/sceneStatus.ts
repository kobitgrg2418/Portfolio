'use client'
import { useSyncExternalStore } from 'react'

type Snap = { progress: number; ready: boolean }
let snap: Snap = { progress: 0, ready: false }
const listeners = new Set<() => void>()

export function setSceneStatus(p: Partial<Snap>) {
  snap = { ...snap, ...p }
  listeners.forEach((l) => l())
}
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }
const server: Snap = { progress: 0, ready: false }
export const useSceneStatus = () => useSyncExternalStore(subscribe, () => snap, () => server)
