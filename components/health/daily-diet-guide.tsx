"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Progress } from "@/components/ui/progress"
import { useMemo } from "react"
import { useMyMatrix } from "@/lib/MyMatrixProvider"
import type { MealKey } from "@/lib/types"

// using global state from MyMatrixProvider

const MEALS: { key: MealKey; title: string; description: string }[] = [
  { key: "breakfast", title: "Breakfast", description: "Energy for study" },
  { key: "midSnack", title: "Mid-morning snack", description: "Fruit or nuts" },
  { key: "lunch", title: "Lunch", description: "Main balanced meal" },
  { key: "eveningSnack", title: "Evening snack", description: "Light & healthy" },
  { key: "dinner", title: "Dinner", description: "Light, not late" },
]

export function DailyDietGuide() {
  const { state, setMealChecked } = useMyMatrix()
  const mealsToday = state.healthDay?.meals ?? { breakfast: false, midSnack: false, lunch: false, eveningSnack: false, dinner: false }
  const completed = useMemo(() => Object.values(mealsToday).filter(Boolean).length, [mealsToday])
  const percent = Math.round((completed / MEALS.length) * 100)

  const toggleMeal = (key: MealKey, checked: boolean) => {
    setMealChecked(key, checked)
  }

  return (
    <Card className="animate-in fade-in slide-in-from-left-4 duration-700">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Daily Diet Guide</CardTitle>
            <CardDescription>Students: check off your 5 meals today</CardDescription>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-primary">{completed} / {MEALS.length}</div>
            <div className="text-xs text-muted-foreground">Meals completed</div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <Progress value={percent} />
          <div className="space-y-3">
            {MEALS.map(m => (
              <div key={m.key} className="flex items-start gap-3 rounded-lg border border-border bg-card p-3">
                <Checkbox
                  checked={mealsToday[m.key]}
                  onCheckedChange={(val) => toggleMeal(m.key, Boolean(val))}
                />
                <div>
                  <div className="text-sm font-medium leading-none">{m.title}</div>
                  <div className="text-xs text-muted-foreground mt-1">{m.description}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="text-xs text-muted-foreground">
            Automatically resets each new day. Your daily completion is saved locally.
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
