"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Flame } from "lucide-react"
import { useMyMatrix } from "@/lib/MyMatrixProvider"

export function LearningStreak() {
  const { state } = useMyMatrix()
  const streakDays = state.streak.current

  return (
    <Card className="animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
      <CardHeader>
        <CardTitle>Learning Streak</CardTitle>
        <CardDescription>Daily reflections tracked automatically</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center justify-center space-y-4 py-4">
          <div className="relative">
            <Flame className="h-20 w-20 text-primary animate-pulse" strokeWidth={1.5} />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl font-bold text-primary-foreground mix-blend-difference">{streakDays}</span>
            </div>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold">{streakDays} Days</p>
            <p className="text-sm text-muted-foreground">Current Streak</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
