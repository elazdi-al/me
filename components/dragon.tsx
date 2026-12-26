'use client'

import { useEffect, useState } from 'react'
import { Canvas } from '@/components/canvas'
import type { Scene } from '@/lib/stage'
import { dragon } from '@/scenes/dragon'

/** Wider than the text column, and centered on it. */
export function Dragon() {
  const [scene, setScene] = useState<Scene>()
  useEffect(() => {
    const picture = new Image()
    picture.src = '/dragon.webp'
    picture.decode().then(
      () => setScene(dragon(picture)),
      () => {},
    )
  }, [])
  return (
    <div className="relative left-1/2 aspect-[1000/658] w-[min(100vw,52rem)] -translate-x-1/2">
      {scene && <Canvas scene={scene} className="h-full" />}
    </div>
  )
}
