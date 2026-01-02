"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Minus, Plus, Droplet } from "lucide-react"
import { useMemo } from "react"
import { useMyMatrix } from "@/lib/MyMatrixProvider"

export function WaterTracker() {
  const { state, incrementWater, decrementWater } = useMyMatrix()
  const count = state.healthDay?.waterCount ?? 0
  const goal = state.healthDay?.waterGoal ?? 8

  const percent = useMemo(() => Math.min(100, Math.round((count / goal) * 100)), [count, goal])

  const increment = () => {
    incrementWater()
  }

  const decrement = () => {
    decrementWater()
  }

  return (
    <Card className="animate-in fade-in slide-in-from-right-4 duration-700">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Droplet className="h-5 w-5 text-primary" />
            <div>
              <CardTitle>Water Intake</CardTitle>
              <CardDescription>Daily goal: 6–8 glasses</CardDescription>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-primary">{count} / {goal}</div>
            <div className="text-xs text-muted-foreground">Glasses</div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <Progress value={percent} />
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={decrement} aria-label="Decrease one glass">
              <Minus className="h-4 w-4" />
            </Button>
            <Button onClick={increment} aria-label="Increase one glass">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <div className="text-xs text-muted-foreground">
            Automatically resets each new day; today’s intake is saved locally.
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
