"use client"

import { useEffect, useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useMyMatrix } from "@/lib/MyMatrixProvider"

type DayRecord = {
  date: string // YYYY-MM-DD
  mealsCompleted: number
  exerciseMinutes: number
  sleepHours: number
}

type MonthStore = {
  month: string // YYYY-MM
  days: Record<string, DayRecord>
}

const LS_MONTH = "mymatrix:health:month"
const LS_SLEEP = "mymatrix:health:sleep"

function ym() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
}
function todayKey() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}
function daysInCurrentMonth() {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
}

// meals now sourced from global state

function readSleepHours(): number {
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

export function MonthlyHealthProgress() {
  const { state } = useMyMatrix()
  const [store, setStore] = useState<MonthStore>(() => ({ month: ym(), days: {} }))

  const today = useMemo(() => todayKey(), [])
  const currentMonth = useMemo(() => ym(), [])

  const computeExerciseForDate = (dateStr: string): number => {
    try {
      const entries = state?.exercises ?? []
      return entries
        .filter((e: any) => (e?.date ?? "").startsWith(dateStr))
        .reduce((sum: number, e: any) => sum + (Number(e?.durationMinutes) || 0), 0)
    } catch {
      return 0
    }
  }

  // Initialize or update month store
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_MONTH)
      if (raw) {
        const parsed: MonthStore = JSON.parse(raw)
        if (parsed?.month === currentMonth) {
          setStore(parsed)
        } else {
          setStore({ month: currentMonth, days: {} })
          localStorage.setItem(LS_MONTH, JSON.stringify({ month: currentMonth, days: {} }))
        }
      } else {
        localStorage.setItem(LS_MONTH, JSON.stringify({ month: currentMonth, days: {} }))
      }
    } catch {
      // ignore
    }
  }, [currentMonth])

  // Periodically snapshot today's values into the month store so the chart updates
  useEffect(() => {
    const tick = () => {
      const diet = Object.values(state?.healthDay?.meals ?? {}).filter(Boolean).length
      const sleep = readSleepHours()
      const exercise = computeExerciseForDate(today)

      setStore((prev) => {
        const next: MonthStore = {
          month: currentMonth,
          days: { ...prev.days,
            [today]: {
              date: today,
              mealsCompleted: diet,
              exerciseMinutes: exercise,
              sleepHours: sleep,
            },
          },
        }
        try { localStorage.setItem(LS_MONTH, JSON.stringify(next)) } catch {}
        return next
      })
    }
    tick()
    const id = setInterval(tick, 3000)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [today, currentMonth, state?.exercises, state?.healthDay])

  const daysArray = useMemo(() => {
    const totalDays = daysInCurrentMonth()
    const arr: DayRecord[] = []
    for (let i = 1; i <= totalDays; i++) {
      const d = `${currentMonth}-${String(i).padStart(2, "0")}`
      const rec = store.days[d] ?? { date: d, mealsCompleted: 0, exerciseMinutes: 0, sleepHours: 0 }
      arr.push(rec)
    }
    return arr
  }, [store.days, currentMonth])

  // Simple mini bar charts per metric
  const BarRow = ({ values, max, color }: { values: number[]; max: number; color: string }) => (
    <div className="flex gap-1">
      {values.map((v, idx) => {
        const pct = max > 0 ? Math.min(100, Math.round((v / max) * 100)) : 0
        return (
          <div
            key={idx}
            title={`${v}`}
            className="w-2 sm:w-3 rounded bg-muted overflow-hidden"
            style={{ height: "36px" }}
          >
            <div className={color} style={{ height: `${pct}%`, width: "100%" }} />
          </div>
        )
      })}
    </div>
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle>Monthly Health Progress</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <div className="mb-2 text-sm font-medium">Diet completion</div>
          <BarRow
            values={daysArray.map((d) => Math.min(5, d.mealsCompleted))}
            max={5}
            color="bg-blue-500"
          />
        </div>
        <div>
          <div className="mb-2 text-sm font-medium">Exercise minutes</div>
          <BarRow
            values={daysArray.map((d) => Math.min(60, d.exerciseMinutes))}
            max={60}
            color="bg-green-500"
          />
        </div>
        <div>
          <div className="mb-2 text-sm font-medium">Sleep consistency</div>
          <BarRow
            values={daysArray.map((d) => Math.min(9, d.sleepHours))}
            max={9}
            color="bg-purple-500"
          />
        </div>
        <div className="text-xs text-muted-foreground">Updates automatically from local data as you log daily metrics.</div>
      </CardContent>
    </Card>
  )
}
