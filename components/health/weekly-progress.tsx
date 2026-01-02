"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from "recharts"
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { TrendingUp } from "lucide-react"
import { useMyMatrix } from "@/lib/MyMatrixProvider"

const chartConfig = {
  diet: {
    label: "Diet Notes",
    color: "hsl(var(--chart-1))",
  },
  exercise: {
    label: "Exercises",
    color: "hsl(var(--chart-3))",
  },
} satisfies ChartConfig

function getLast7Days(): string[] {
  const days: string[] = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000)
    days.push(d.toISOString().slice(0, 10))
  }
  return days
}

export function WeeklyProgress() {
  const { state } = useMyMatrix()
  const last7 = getLast7Days()
  const weekData = last7.map((iso) => {
    const dayLabel = new Date(iso).toLocaleDateString(undefined, { weekday: "short" })
    const dietCount = state.dietNotes.some(n => n.date === iso) ? 1 : 0
    const exerciseCount = state.exercises.filter(e => e.date === iso).length
    return { day: dayLabel, diet: dietCount, exercise: exerciseCount }
  })

  const avgDiet = Math.round((weekData.reduce((acc, d) => acc + d.diet, 0) / weekData.length) * 100) // % of days
  const avgExercise = Math.round((weekData.reduce((acc, d) => acc + d.exercise, 0) / weekData.length) * 100) // scaled

  return (
    <Card className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Weekly Progress</CardTitle>
            <CardDescription>Diet notes and exercise logs this week</CardDescription>
          </div>
          <div className="flex items-center gap-2 text-sm text-primary">
            <TrendingUp className="h-4 w-4" />
            <span className="font-medium">Trending up</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weekData}>
              <defs>
                <linearGradient id="colorDiet" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorExercise" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--chart-3))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--chart-3))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="day" className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))" }} />
              <YAxis className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))" }} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Area
                type="monotone"
                dataKey="diet"
                stroke="hsl(var(--chart-1))"
                fillOpacity={1}
                fill="url(#colorDiet)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="exercise"
                stroke="hsl(var(--chart-3))"
                fillOpacity={1}
                fill="url(#colorExercise)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartContainer>

        <div className="mt-6 grid grid-cols-2 gap-4">
          <div className="rounded-lg border border-border bg-card p-4 text-center">
            <div className="text-2xl font-bold text-primary">{avgDiet}%</div>
            <div className="text-sm text-muted-foreground mt-1">Diet days logged</div>
          </div>
          <div className="rounded-lg border border-border bg-card p-4 text-center">
            <div className="text-2xl font-bold text-chart-3">{avgExercise}%</div>
            <div className="text-sm text-muted-foreground mt-1">Avg exercises/day</div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
