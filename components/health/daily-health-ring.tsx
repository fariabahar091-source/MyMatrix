"use client"

import { useEffect, useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useMyMatrix } from "@/lib/MyMatrixProvider"
import { Cell, Pie, PieChart, ResponsiveContainer, Label } from "recharts"
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

const LS_SLEEP = "mymatrix:health:sleep"

function todayKey(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

// meals and water now sourced from global state

function readSleepHours(): number {
  try {
    const raw = localStorage.getItem(LS_SLEEP)
    if (!raw) return 0
    const parsed = JSON.parse(raw)
    const v = parsed?.hours ?? parsed?.value ?? 0
    return typeof v === "number" ? v : 0
  } catch { return 0 }
}

export function DailyHealthRing() {
  const { state } = useMyMatrix()
  const today = useMemo(() => todayKey(), [])

  const computeExerciseMinutes = () => {
    try {
      const entries = state?.exercises ?? []
      return entries
        .filter((e: any) => (e?.date ?? "").startsWith(today))
        .reduce((sum: number, e: any) => sum + (Number(e?.durationMinutes) || 0), 0)
    } catch { return 0 }
  }

  const [metrics, setMetrics] = useState({
    meals: 0, // of 5
    water: 0, // glasses (goal 8)
    exercise: 0, // minutes (goal 45)
    sleep: 0, // hours (goal 9)
  })

  useEffect(() => {
    const tick = () => {
      setMetrics({
        meals: Object.values(state?.healthDay?.meals ?? {}).filter(Boolean).length,
        water: Number(state?.healthDay?.waterCount ?? 0),
        exercise: computeExerciseMinutes(),
        sleep: readSleepHours(),
      })
    }
    tick()
    const id = setInterval(tick, 2000)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [today, state?.exercises, state?.healthDay])

  const percentages = {
    diet: Math.min(100, Math.round((metrics.meals / 5) * 100)),
    water: Math.min(100, Math.round((metrics.water / 8) * 100)),
    exercise: Math.min(100, Math.round((metrics.exercise / 45) * 100)),
    sleep: Math.min(100, Math.round((metrics.sleep / 9) * 100)),
  }

  const overall = Math.round((percentages.diet + percentages.water + percentages.exercise + percentages.sleep) / 4)
  
  // Use non-conflicting keys so we don't override global
  // --color-chart-* variables inside ChartContainer.
  const chartConfig = {
    meals: { label: "Meals", color: "var(--color-chart-1)" },
    water: { label: "Water", color: "var(--color-chart-2)" },
    exercise: { label: "Exercise", color: "var(--color-chart-3)" },
    sleep: { label: "Sleep", color: "var(--color-chart-4)" },
  } satisfies ChartConfig

  const data = [
    { name: "Meals", value: percentages.diet, fill: "var(--color-chart-1)" },
    { name: "Water", value: percentages.water, fill: "var(--color-chart-2)" },
    { name: "Exercise", value: percentages.exercise, fill: "var(--color-chart-3)" },
    { name: "Sleep", value: percentages.sleep, fill: "var(--color-chart-4)" },
  ]

  // Note: we render a 4-segment donut; center label shows overall average

  return (
    <Card>
      <CardHeader>
        <CardTitle>Daily Health Progress</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center">
          <div className="relative">
            <ChartContainer config={chartConfig} className="mx-auto aspect-square max-h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                  <Pie
                    data={data}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={2}
                    strokeWidth={0}
                    isAnimationActive
                    animationBegin={150}
                    animationDuration={600}
                    animationEasing="ease-out"
                  >
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                    <Label
                      position="center"
                      content={({ viewBox }) => {
                        if (!viewBox) return null
                        const { cx, cy } = viewBox as any
                        return (
                          <g>
                            <text
                              x={cx}
                              y={cy}
                              textAnchor="middle"
                              dominantBaseline="middle"
                              fontSize={24}
                              fontWeight={700}
                              fill="currentColor"
                            >
                              {overall}%
                            </text>
                            <text
                              x={cx}
                              y={cy + 18}
                              textAnchor="middle"
                              dominantBaseline="central"
                              fontSize={10}
                              fill="currentColor"
                            >
                              Complete
                            </text>
                          </g>
                        )
                      }}
                    />
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
            {/* Center text handled by SVG Label above to lock to pie center */}
            <div className="mt-3 flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
              <div className="flex items-center gap-1">
                <span className="inline-block h-2 w-2 rounded-full bg-chart-1" />
                <span>Meals: {metrics.meals}/5 ({percentages.diet}%)</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="inline-block h-2 w-2 rounded-full bg-chart-2" />
                <span>Water: {metrics.water}/8 ({percentages.water}%)</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="inline-block h-2 w-2 rounded-full bg-chart-3" />
                <span>Exercise: {metrics.exercise}/45 ({percentages.exercise}%)</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="inline-block h-2 w-2 rounded-full bg-chart-4" />
                <span>Sleep: {metrics.sleep}/9 ({percentages.sleep}%)</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
