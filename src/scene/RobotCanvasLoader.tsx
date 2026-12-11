'use client'
import dynamic from 'next/dynamic'

const RobotCanvas = dynamic(() => import('@/scene/RobotCanvas'), { ssr: false })

export default function RobotCanvasLoader() {
  return <RobotCanvas />
}
