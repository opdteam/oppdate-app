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
        'inline-flex items-center gap-[5px] rounded-pill px-[10px] py-[4px] font-sans text-[13px] font-semibold leading-none border-0',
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
