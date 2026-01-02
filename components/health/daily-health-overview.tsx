"use client"

import { useEffect, useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { useMyMatrix } from "@/lib/MyMatrixProvider"

type OverviewData = {
  date: string
  mealsCompleted: number
  waterGlasses: number
  exerciseMinutes: number
  sleepHours: number
}

const LS_SLEEP = "mymatrix:health:sleep"

function todayKey(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

// meals and water now provided by global state (MyMatrixProvider)

function safeSleepHours(): number {
  try {
    const raw = localStorage.getItem(LS_SLEEP)
    if (!raw) return 0
    const parsed = JSON.parse(raw)
    const v = parsed?.hours ?? parsed?.value ?? 0
    return typeof v === "number" ? v : 0
  } catch {
    return 0
  }
}

export function DailyHealthOverview() {
  const today = useMemo(() => todayKey(), [])
  const { state } = useMyMatrix()

  const computeExerciseMinutes = () => {
    try {
      const entries = state?.exercises ?? []
      return entries
        .filter((e: any) => (e?.date ?? "").startsWith(today))
        .reduce((sum: number, e: any) => sum + (Number(e?.durationMinutes) || 0), 0)
    } catch {
      return 0
    }
  }

  const [data, setData] = useState<OverviewData>({
    date: today,
    mealsCompleted: 0,
    waterGlasses: 0,
    exerciseMinutes: 0,
    sleepHours: 0,
  })

  // Refresh overview periodically so it updates as user logs data
  useEffect(() => {
    const tick = () => {
      setData({
        date: today,
        mealsCompleted: Object.values(state?.healthDay?.meals ?? {}).filter(Boolean).length,
        waterGlasses: Number(state?.healthDay?.waterCount ?? 0),
        exerciseMinutes: computeExerciseMinutes(),
        sleepHours: safeSleepHours(),
      })
    }
    tick()
    const id = setInterval(tick, 2000)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [today, state?.exercises, state?.healthDay])

  const goalsMet = useMemo(() => {
    const mealsOk = data.mealsCompleted >= 5
    const waterOk = data.waterGlasses >= 6
    const exerciseOk = data.exerciseMinutes >= 30
    const sleepOk = data.sleepHours >= 7 && data.sleepHours <= 9
    return { mealsOk, waterOk, exerciseOk, sleepOk, all: mealsOk && waterOk && exerciseOk && sleepOk }
  }, [data])

  const motivation = useMemo(() => {
    if (goalsMet.all) return "Fantastic work! You hit all your health goals today."
    const missing: string[] = []
    if (!goalsMet.mealsOk) missing.push("meals")
    if (!goalsMet.waterOk) missing.push("water")
    if (!goalsMet.exerciseOk) missing.push("exercise")
    if (!goalsMet.sleepOk) missing.push("sleep")
    return `Keep going — you’re close! Focus on ${missing.join(", ")}.`
  }, [goalsMet])

  const dietPct = Math.min(Math.round((data.mealsCompleted / 5) * 100), 100)
  const waterPct = Math.min(Math.round((data.waterGlasses / 8) * 100), 100)
  const exercisePct = Math.min(Math.round((data.exerciseMinutes / 45) * 100), 100)
  const sleepPct = Math.min(Math.round((data.sleepHours / 9) * 100), 100)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Daily Health Overview</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">Meals completed</span>
              <span className="text-muted-foreground">{data.mealsCompleted}/5</span>
            </div>
            <Progress value={dietPct} />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">Water intake</span>
              <span className="text-muted-foreground">{data.waterGlasses} glasses</span>
            </div>
            <Progress value={waterPct} />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">Exercise minutes</span>
              <span className="text-muted-foreground">{data.exerciseMinutes} min</span>
            </div>
            <Progress value={exercisePct} />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">Sleep hours</span>
              <span className="text-muted-foreground">{data.sleepHours.toFixed(1)} h</span>
            </div>
            <Progress value={sleepPct} />
          </div>
        </div>

        <div className="text-sm font-medium">
          {motivation}
        </div>
      </CardContent>
    </Card>
  )
}
