import { type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface TagProps {
  accent?: boolean
  children: ReactNode
  className?: string
}

export function Tag({ accent = false, children, className }: TagProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-pill px-[11px] py-[5px] font-sans text-xs font-medium leading-none border-0',
        accent
          ? 'bg-ginger-light text-ginger-deep'
          : 'bg-warning text-white',
        className
      )}
    >
      {children}
    </span>
  )
}
