'use client'

import { CheckIcon, CopyIcon } from 'lucide-react'
import { useState } from 'react'

export function CopyButton({
  text,
  className,
}: {
  text: string
  className: string
}) {
  const [copied, setCopied] = useState(false)
  const Mark = copied ? CheckIcon : CopyIcon
  return (
    <button
      type="button"
      className={`${className} cursor-pointer`}
      onClick={async () => {
        await navigator.clipboard.writeText(text)
        setCopied(true)
        setTimeout(() => setCopied(false), 1600)
      }}
    >
      <Mark aria-hidden size={16} strokeWidth={1.5} />
      <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
    </button>
  )
}
