"use client"

import Link from "next/link"
import { useRouter, usePathname } from "next/navigation"
import { MouseEvent } from "react"
import { cn } from "@/lib/utils"

// Global timeout to prevent rapid clicking across different links
let globalDebounceTimer: NodeJS.Timeout | null = null

interface SafeLinkProps extends Omit<React.ComponentProps<typeof Link>, 'href'> {
  href: string
  debounceMs?: number
}

export function SafeLink({ 
  href, 
  onClick, 
  children, 
  className, 
  debounceMs = 300, 
  ...props 
}: SafeLinkProps) {
  const router = useRouter()
  const pathname = usePathname()
  
  // Resolve href to string for comparison
  const targetPath = href

  // Check if link is active (simple check, can be enhanced if needed)
  const isCurrent = pathname === targetPath

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    // If it's the current page, prevent default and do nothing
    if (isCurrent) {
      e.preventDefault()
      return
    }

    if (onClick) {
      onClick(e)
    }

    if (e.isDefaultPrevented()) return

    // Allow default behavior for modifier keys (new tab, etc.)
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return
    }

    // Prevent default navigation
    e.preventDefault()

    // Clear any pending navigation
    if (globalDebounceTimer) {
      clearTimeout(globalDebounceTimer)
    }

    // Debounce navigation
    globalDebounceTimer = setTimeout(() => {
      // Use router.push for client-side navigation
      // Note: We cast href to string as typically we use string paths
      router.push(href as string)
      globalDebounceTimer = null
    }, debounceMs)
  }

  return (
    <Link
      href={href}
      prefetch={false}
      onClick={handleClick}
      className={cn(className, isCurrent && "pointer-events-none")}
      aria-current={isCurrent ? "page" : undefined}
      {...props}
    >
      {children}
    </Link>
  )
}

