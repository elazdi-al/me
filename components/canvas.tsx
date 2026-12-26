'use client'

import { useEffect, useRef } from 'react'
import { mount, type Scene } from '@/lib/stage'

/** Shows a scene. Decorative, so assistive technology skips it. */
export function Canvas({
  scene,
  className,
}: {
  scene: Scene
  className: string
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => mount(canvas.current!, scene), [scene])
  return (
    <canvas
      ref={canvas}
      aria-hidden
      className={`block w-full opacity-0 transition-opacity duration-700 ease-out data-ready:opacity-100 ${className}`}
    />
  )
}
