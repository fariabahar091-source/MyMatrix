"use client"

import { AppHeader } from "@/components/app-header"
import { Navigation } from "@/components/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import { SafeLink } from "@/components/ui/safe-link"
import { useParams } from "next/navigation"
import { useMyMatrix } from "@/lib/MyMatrixProvider"
import { SoftSkillsTaskManager } from "@/components/soft-skills/task-manager"

export default function SoftSkillDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { state } = useMyMatrix()

  const course = state.courses.find(c => c.id === id)
  const tasks = state.tasks.filter(t => t.courseId === id)
  const completed = tasks.filter(t => t.completed).length
  const total = tasks.length
  const progress = total === 0 ? 0 : Math.round((completed / total) * 100)

  return (
    <>
      <AppHeader />
      <main className="container mx-auto px-4 py-6 pb-24 md:py-8 md:pb-8">
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <SafeLink href="/soft-skills">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </SafeLink>
            <div className="flex-1">
              <h2 className="text-3xl font-bold tracking-tight">{course?.title ?? "Skill"}</h2>
              <p className="text-muted-foreground mt-1">Track your development progress</p>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Overall Progress</CardTitle>
              <CardDescription>Track your completion status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Completion</span>
                  <span className="text-2xl font-bold text-primary">{progress}%</span>
                </div>
                <Progress value={progress} className="h-3" />
              </div>
            </CardContent>
          </Card>

          <SoftSkillsTaskManager skillId={id} />
        </div>
      </main>
      <Navigation />
    </>
  )
}