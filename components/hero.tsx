'use client'

import { Canvas } from '@/components/canvas'
import { rif } from '@/scenes/rif'

export function Hero() {
  return (
    <Canvas
      scene={rif}
      className="h-64 mask-[linear-gradient(transparent,black_18%,black_78%,transparent)] sm:h-[26rem]"
    />
  )
}
