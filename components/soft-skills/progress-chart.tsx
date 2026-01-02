"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts"
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { useMyMatrix } from "@/lib/MyMatrixProvider"

const chartConfig = {
  completed: {
    label: "Completed",
    color: "hsl(var(--chart-1))",
  },
  incomplete: {
    label: "Incomplete",
    color: "hsl(var(--chart-2))",
  },
} satisfies ChartConfig

export function SoftProgressChart() {
  const { state } = useMyMatrix()
  const softIds = new Set(state.courses.filter(c => c.category === 'soft').map(c => c.id))
  const softTasks = state.tasks.filter(t => t.courseId && softIds.has(t.courseId))
  const total = softTasks.length
  const completedCount = softTasks.reduce((acc, t) => acc + (t.completed ? 1 : 0), 0)
  const incompleteCount = Math.max(0, total - completedCount)
  const data = [
    { name: "Completed", value: completedCount, fill: "var(--color-chart-1)" },
    { name: "Incomplete", value: incompleteCount, fill: "var(--color-chart-2)" },
  ]
  const completedPercentage = total === 0 ? 0 : Math.round((completedCount / total) * 100)

  return (
    <Card className="animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
      <CardHeader>
        <CardTitle>Soft Skills Progress</CardTitle>
        <CardDescription>Completion across soft-skill tasks</CardDescription>
      </CardHeader>
      <CardContent>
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
                  strokeWidth={0}
                  isAnimationActive
                  animationBegin={150}
                  animationDuration={600}
                  animationEasing="ease-out"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </ChartContainer>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-3xl font-bold">{completedPercentage}%</div>
              <div className="text-xs text-muted-foreground">Complete</div>
            </div>
          </div>
        </div>
        <div className="mt-4 flex justify-center gap-6 text-sm">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-chart-1" />
            <span className="text-muted-foreground">Completed: {data[0].value}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-chart-2" />
            <span className="text-muted-foreground">Incomplete: {data[1].value}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
