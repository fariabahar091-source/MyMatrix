"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

const ThemeToggle = dynamic(() => import("./theme-toggle").then(m => m.ThemeToggle), { ssr: false })

const LS_USER_NAME = "mymatrix:user:name"

export function AppHeader() {
  const [name, setName] = useState<string>("")
  const [open, setOpen] = useState<boolean>(false)
  const [pending, setPending] = useState<string>("")

  useEffect(() => {
    try {
      const existing = localStorage.getItem(LS_USER_NAME) || ""
      setName(existing)
      setPending(existing)
      if (!existing) setOpen(true)
    } catch {
      // ignore
    }
  }, [])

  const saveName = () => {
    const trimmed = pending.trim()
    if (!trimmed) return
    try {
      localStorage.setItem(LS_USER_NAME, trimmed)
    } catch {
      // ignore write errors
    }
    setName(trimmed)
    setOpen(false)
  }

  const subtitle = name
    ? `Welcome, ${name}`
    : "Student Dashboard"

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/80 backdrop-blur-lg">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-lg">
            M
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">MyMatrix</h1>
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {name && (
            <Button variant="ghost" size="sm" onClick={() => setOpen(true)} className="text-xs">
              Edit Name
            </Button>
          )}
          <ThemeToggle />
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Set your name</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Input
              autoFocus
              value={pending}
              onChange={(e) => setPending(e.target.value)}
              placeholder="Enter your name"
            />
          </div>
          <DialogFooter>
            <Button className="w-full" onClick={saveName} disabled={!pending.trim()}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </header>
  )
}
