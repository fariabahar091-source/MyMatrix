"use client"

import { AppHeader } from "@/components/app-header"
import { Navigation } from "@/components/navigation"
import { DailyDietGuide } from "@/components/health/daily-diet-guide"
import { WaterTracker } from "@/components/health/water-tracker"
import { DailyExerciseTracker } from "@/components/health/daily-exercise-tracker"
import { SleepTracker } from "@/components/health/sleep-tracker"
import { DailyHealthOverview } from "@/components/health/daily-health-overview"
import { MonthlyHealthProgress } from "@/components/health/monthly-health-progress"

export default function HealthPage() {
  return (
    <>
      <AppHeader />
      <main className="container mx-auto px-4 py-6 pb-24 md:py-8 md:pb-8">
        <div className="space-y-6">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Health</h2>
            <p className="text-muted-foreground mt-1">Track your wellness and fitness journey</p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
          </div>

          <DailyHealthOverview />

          <WaterTracker />

          <DailyDietGuide />

          <DailyExerciseTracker />

          <SleepTracker />

          <MonthlyHealthProgress />

        </div>
      </main>
      <Navigation />
    </>
  )
}
