"use client"

import { AppHeader } from "@/components/app-header"
import { Navigation } from "@/components/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Upload, Plus } from "lucide-react"
import Link from "next/link"
import { SafeLink } from "@/components/ui/safe-link"
import { useParams } from "next/navigation"
import { useMyMatrix } from "@/lib/MyMatrixProvider"

// Dummy types are removed; page reads from global provider state instead.

export default function CourseDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { state, toggleTaskCompleted } = useMyMatrix()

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
            <SafeLink href="/technical-skills">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </SafeLink>
            <div className="flex-1">
              <h2 className="text-3xl font-bold tracking-tight">{course?.title ?? "Course"}</h2>
              <p className="text-muted-foreground mt-1">Course details and materials</p>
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
                  <span className="text-sm text-muted-foreground">Course Completion</span>
                  <span className="text-2xl font-bold text-primary">{progress}%</span>
                </div>
                <Progress value={progress} className="h-3" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Course Notes</CardTitle>
                  <CardDescription>Upload and manage your study materials</CardDescription>
                </div>
                <Button variant="outline" className="gap-2 bg-transparent">
                  <Upload className="h-4 w-4" />
                  Upload Note
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-dashed border-border bg-muted/30 p-8 text-center">
                <p className="text-sm text-muted-foreground">
                  No notes uploaded yet. Click the button above to add your first note.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Assignments & Quizzes</CardTitle>
                  <CardDescription>Manage your coursework and deadlines</CardDescription>
                </div>
                <Button variant="outline" size="sm" className="gap-2 bg-transparent">
                  <Plus className="h-4 w-4" />
                  Add Task
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-start gap-4 rounded-lg border border-border bg-card p-4 transition-colors duration-200 ease-out hover:bg-accent/50"
                  >
                    <Checkbox checked={task.completed} onCheckedChange={() => toggleTaskCompleted(task.id)} className="mt-1" />
                    <div className="flex-1 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={`font-medium leading-relaxed transition-colors transition-opacity duration-200 ease-out ${
                            task.completed ? "text-muted-foreground line-through opacity-70" : ""
                          }`}
                        >
                          {task.title}
                        </p>
                        <Badge variant="secondary">Task</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No deadline"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <Navigation />
    </>
  )
}

