import { AppHeader } from "@/components/app-header"
import { Navigation } from "@/components/navigation"
import { WelcomeCard } from "@/components/dashboard/welcome-card"
import { ProgressChart } from "@/components/dashboard/progress-chart"
import { TodaysPriorities } from "@/components/dashboard/todays-priorities"
import { QuickActions } from "@/components/dashboard/quick-actions"
import { DailyHealthRing } from "@/components/health/daily-health-ring"

export default function HomePage() {
  return (
    <>
      <AppHeader />
      <main className="container mx-auto px-4 py-6 pb-24 md:py-8 md:pb-8">
        <div className="space-y-6">
          <WelcomeCard />

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <ProgressChart />
            <DailyHealthRing />
            <QuickActions />
          </div>

          <TodaysPriorities />
        </div>
      </main>
      <Navigation />
    </>
  )
}
