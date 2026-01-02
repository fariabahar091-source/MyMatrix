"use client"

import { AppHeader } from "@/components/app-header"
import { Navigation } from "@/components/navigation"
import { LearningReflection } from "@/components/my-matrix/learning-reflection"

export default function MyMatrixPage() {
  return (
    <>
      <AppHeader />
      <main className="container mx-auto px-4 py-6 pb-24 md:py-8 md:pb-8">
        <div className="space-y-6">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">My Matrix</h2>
            <p className="text-muted-foreground mt-1">Reflect on your learning journey</p>
          </div>

          {/* Removed Catch Up Ideas section */}

          <LearningReflection />
        </div>
      </main>
      <Navigation />
    </>
  )
}
