"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Code2, Users, Heart, Grid3x3 } from "lucide-react"
import { cn } from "@/lib/utils"
import { SafeLink } from "@/components/ui/safe-link"

const navItems = [
  { href: "/", icon: Home, label: "Home" },
  { href: "/technical-skills", icon: Code2, label: "Technical" },
  { href: "/soft-skills", icon: Users, label: "Soft Skills" },
  { href: "/health", icon: Heart, label: "Health" },
  { href: "/my-matrix", icon: Grid3x3, label: "My Matrix" },
]

export function Navigation() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/80 backdrop-blur-lg md:top-0 md:bottom-auto md:border-b md:border-t-0">
      <div className="container mx-auto flex items-center justify-around md:justify-start md:gap-8 px-4 py-3">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <SafeLink
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 text-xs font-medium transition-colors hover:text-primary md:flex-row md:gap-2 md:text-sm",
                isActive ? "text-primary" : "text-muted-foreground",
              )}
            >
              <Icon className={cn("h-5 w-5", isActive && "animate-bounce-in")} />
              <span className="hidden md:inline">{item.label}</span>
            </SafeLink>
          )
        })}
      </div>
    </nav>
  )
}

