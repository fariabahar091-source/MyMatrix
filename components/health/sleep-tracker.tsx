"use client"

import { useEffect, useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"

type SleepData = {
  date: string
  hours: number
}

const LS_KEY = "mymatrix:health:sleep"

function getTodayKey(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

export function SleepTracker() {
  const today = useMemo(() => getTodayKey(), [])
  const [hours, setHours] = useState<number>(0)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY)
      if (raw) {
        const parsed: SleepData = JSON.parse(raw)
        if (parsed.date === today) {
          setHours(typeof parsed.hours === "number" ? parsed.hours : 0)
        } else {
          // New day → reset
          const reset: SleepData = { date: today, hours: 0 }
          localStorage.setItem(LS_KEY, JSON.stringify(reset))
          setHours(0)
        }
      } else {
        const init: SleepData = { date: today, hours: 0 }
        localStorage.setItem(LS_KEY, JSON.stringify(init))
        setHours(0)
      }
    } catch {
      // If storage fails, keep runtime state only
      setHours(0)
    }
  }, [today])

  const saveHours = (next: number) => {
    const normalized = Math.max(0, Math.min(next, 24))
    setHours(normalized)
    try {
      const payload: SleepData = { date: today, hours: normalized }
      localStorage.setItem(LS_KEY, JSON.stringify(payload))
    } catch {
      // ignore storage errors
    }
  }

  const add = (inc: number) => saveHours(parseFloat((hours + inc).toFixed(2)))

  const status = useMemo(() => {
    if (hours < 7) return { label: "Below recommended", tone: "text-red-600" }
    if (hours <= 9) return { label: "Good sleep", tone: "text-green-600" }
    return { label: "Excellent rest", tone: "text-emerald-600" }
  }, [hours])

  const progressValue = useMemo(() => {
    const pct = Math.round(Math.min((hours / 9) * 100, 100))
    return pct
  }, [hours])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sleep Tracker</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-sm text-muted-foreground">
          Recommended sleep: <span className="font-medium">7–9 hours</span> per night
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:items-end">
          <div className="space-y-2">
            <Label htmlFor="hours-input">Hours slept today</Label>
            <Input
              id="hours-input"
              type="number"
              step={0.5}
              min={0}
              max={24}
              value={Number.isFinite(hours) ? hours : 0}
              onChange={(e) => {
                const v = parseFloat(e.target.value)
                saveHours(Number.isFinite(v) ? v : 0)
              }}
              placeholder="e.g. 7.5"
            />
          </div>

          <div className="flex gap-2 sm:justify-end">
            <Button variant="secondary" onClick={() => add(-0.5)}>-0.5h</Button>
            <Button variant="secondary" onClick={() => add(0.5)}>+0.5h</Button>
            <Button onClick={() => saveHours(0)}>Reset</Button>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className={`font-medium ${status.tone}`}>{status.label}</div>
            <div className="text-muted-foreground">{hours.toFixed(1)}h</div>
          </div>
          <Progress value={progressValue} />
          <div className="text-xs text-muted-foreground">Progress toward 9h goal</div>
        </div>
      </CardContent>
    </Card>
  )
}

