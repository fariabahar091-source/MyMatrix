"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Flame, Calendar } from "lucide-react"
import { useMyMatrix } from "@/lib/MyMatrixProvider"

const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

export function StreakTracker() {
  const { state } = useMyMatrix()
  const currentStreak = state.streak.current

  // Build last 7 days map from reflections
  const today = new Date()
  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() - (6 - i))
    return d.toISOString().slice(0, 10)
  })
  const hasReflection = dates.map(d => state.reflections.some(r => r.date === d))

  return (
    <Card className="animate-in fade-in slide-in-from-right-4 duration-700">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Flame className="h-5 w-5 text-primary" />
          Learning Streak
        </CardTitle>
        <CardDescription>Keep the momentum going</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col items-center justify-center space-y-3 py-4">
          <div className="relative">
            <Flame className="h-24 w-24 text-primary animate-pulse" strokeWidth={1.5} />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-3xl font-bold text-primary-foreground mix-blend-difference">{currentStreak}</span>
            </div>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold">{currentStreak} Days</p>
            <p className="text-sm text-muted-foreground">Current Streak</p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>This Week</span>
          </div>
          <div className="grid grid-cols-7 gap-2">
            {weekDays.map((day, index) => (
              <div key={day} className="flex flex-col items-center gap-2">
                <div
                  className={`h-10 w-10 rounded-lg flex items-center justify-center text-xs font-medium transition-all ${
                    hasReflection[index]
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground border border-border"
                  }`}
                >
                  {day[0]}
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
