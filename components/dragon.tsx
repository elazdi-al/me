'use client'

import { Canvas } from '@/components/canvas'
import { dragon } from '@/scenes/dragon'

/** A little wider than the text column, and centered on it. */
export function Dragon() {
  return (
    <div className="relative left-1/2 w-[min(100vw,46rem)] -translate-x-1/2">
      <Canvas scene={dragon} className="aspect-2/1" />
    </div>
  )
}
