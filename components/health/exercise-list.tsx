"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useState } from "react"
import { useMyMatrix } from "@/lib/MyMatrixProvider"

export function ExerciseList() {
  const { state, addExercise } = useMyMatrix()
  const [type, setType] = useState("")
  const [duration, setDuration] = useState("")
  const today = new Date().toISOString().slice(0,10)

  const todayExercises = state.exercises.filter(e => e.date === today)
  const completionPercentage = todayExercises.length > 0 ? 100 : 0

  const handleAdd = () => {
    const minutes = parseInt(duration, 10)
    if (!type.trim() || isNaN(minutes) || minutes <= 0) return
    addExercise({ date: today, type: type.trim(), durationMinutes: minutes })
    setType("")
    setDuration("")
  }

  return (
    <Card className="animate-in fade-in slide-in-from-right-4 duration-700">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Exercise Logs</CardTitle>
            <CardDescription>Log type and duration for today</CardDescription>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-primary">{completionPercentage}%</div>
            <div className="text-xs text-muted-foreground">Complete</div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Input value={type} onChange={(e) => setType(e.target.value)} placeholder="Exercise type (e.g., Run)" />
            <Input value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="Duration (min)" />
            <Button onClick={handleAdd} disabled={!type.trim() || !duration.trim()}>
              Add Exercise
            </Button>
          </div>

          {todayExercises.length > 0 && (
            <div className="mt-4 space-y-2">
              {todayExercises.map((e) => (
                <div key={e.id} className="flex items-center justify-between rounded-lg border border-border bg-card p-3">
                  <div className="text-sm font-medium">{e.type}</div>
                  <div className="text-sm text-muted-foreground">{e.durationMinutes} min</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
