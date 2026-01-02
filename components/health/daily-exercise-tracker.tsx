"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useMyMatrix } from "@/lib/MyMatrixProvider"
import { useMemo, useState } from "react"

type ExerciseType = "Walking / Jogging" | "Sports" | "Home workout" | "Cycling / Skipping"

const TYPES: ExerciseType[] = [
  "Walking / Jogging",
  "Sports",
  "Home workout",
  "Cycling / Skipping",
]

function todayISO(): string {
  return new Date().toISOString().slice(0, 10)
}

export function DailyExerciseTracker() {
  const { state, addExercise } = useMyMatrix()
  const [type, setType] = useState<ExerciseType | undefined>(undefined)
  const [minutes, setMinutes] = useState<string>("")
  const today = todayISO()

  const todayExercises = state.exercises.filter(e => e.date === today)
  const totalMinutes = useMemo(
    () => todayExercises.reduce((sum, e) => sum + (e.durationMinutes ?? 0), 0),
    [todayExercises]
  )

  const status: { label: string; tone: "text-muted-foreground" | "text-green-600" | "text-primary" } =
    totalMinutes < 30
      ? { label: "Below minimum", tone: "text-muted-foreground" }
      : totalMinutes <= 45
      ? { label: "Goal met", tone: "text-green-600" }
      : { label: "Excellent", tone: "text-primary" }

  const percent = Math.min(100, Math.round((totalMinutes / 45) * 100))

  const handleAdd = () => {
    const m = parseInt(minutes, 10)
    if (!type || isNaN(m) || m <= 0) return
    addExercise({ date: today, type, durationMinutes: m })
    setMinutes("")
  }

  return (
    <Card className="animate-in fade-in slide-in-from-left-4 duration-700">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Daily Exercise Tracker</CardTitle>
            <CardDescription>Minimum 30 minutes; ideal 30–45 minutes</CardDescription>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-primary">{totalMinutes} min</div>
            <div className={`text-xs ${status.tone}`}>{status.label}</div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <Progress value={percent} />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Select value={type} onValueChange={(v) => setType(v as ExerciseType)}>
              <SelectTrigger>
                <SelectValue placeholder="Exercise type" />
              </SelectTrigger>
              <SelectContent>
                {TYPES.map(t => (
                  <SelectItem key={t} value={t}>{t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              type="number"
              min={1}
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
              placeholder="Duration (min)"
            />
            <Button onClick={handleAdd} disabled={!type || !minutes.trim()}>Add</Button>
          </div>
          <div className="text-xs text-muted-foreground">Logs persist locally and naturally reset per day.</div>
        </div>
      </CardContent>
    </Card>
  )
}

