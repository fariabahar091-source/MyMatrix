"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useMyMatrix } from "@/lib/MyMatrixProvider"
import { useState } from "react"

export function TaskManager() {
  const { state, addTask, toggleTaskCompleted } = useMyMatrix()
  const [title, setTitle] = useState("")
  const [courseId, setCourseId] = useState<string | undefined>(undefined)
  const [deadline, setDeadline] = useState<string>("")

  // Filter out soft skills
  const technicalCourses = state.courses.filter(c => (c.category ?? 'technical') !== 'soft')
  
  // Filter tasks: show only those linked to technical courses or unassigned
  // Note: If a task is unassigned, we show it here.
  const technicalTasks = state.tasks.filter(t => {
    if (!t.courseId) return true
    const course = state.courses.find(c => c.id === t.courseId)
    return (course?.category ?? 'technical') !== 'soft'
  })

  const onAdd = () => {
    if (!title.trim()) return
    addTask({ title: title.trim(), courseId, dueDate: deadline || undefined })
    setTitle("")
    setCourseId(undefined)
    setDeadline("")
  }

  const formatDate = (iso?: string) => {
    if (!iso) return "No deadline"
    const d = new Date(iso)
    return d.toLocaleDateString()
  }

  const courseLabel = (id?: string) => {
    if (!id) return "Unassigned"
    return state.courses.find(c => c.id === id)?.title ?? "Unknown course"
  }

  return (
    <Card className="animate-in fade-in slide-in-from-bottom-4">
      <CardHeader>
        <CardTitle>Tasks</CardTitle>
        <CardDescription>Add and manage coursework tasks</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Implement binary search" />
          </div>
          <div className="space-y-2">
            <Label>Course</Label>
            <Select onValueChange={val => setCourseId(val)} value={courseId ?? ""} disabled={technicalCourses.length === 0}>
              <SelectTrigger>
                <SelectValue placeholder={technicalCourses.length ? "Select course" : "No courses available"} />
              </SelectTrigger>
              <SelectContent>
                {technicalCourses.map(c => (
                  <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="deadline">Deadline</Label>
            <Input id="deadline" type="date" value={deadline} onChange={e => setDeadline(e.target.value)} />
          </div>
        </div>
        <div className="flex justify-end">
          <Button onClick={onAdd} className="gap-2">Add Task</Button>
        </div>

        <div className="space-y-3">
          {technicalTasks.length === 0 && (
            <p className="text-sm text-muted-foreground">No tasks yet. Add your first task above.</p>
          )}
          {technicalTasks.map(task => (
            <div
              key={task.id}
              className="flex items-start gap-4 rounded-lg border border-border bg-card p-4 transition-colors duration-200 ease-out hover:bg-accent/50"
            >
              <Checkbox
                checked={task.completed}
                onCheckedChange={() => toggleTaskCompleted(task.id)}
                className="mt-1"
              />
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p
                    className={`font-medium transition-colors transition-opacity duration-200 ease-out ${
                      task.completed ? "text-muted-foreground line-through opacity-70" : ""
                    }`}
                  >
                    {task.title}
                  </p>
                  <span className="text-xs text-muted-foreground">{courseLabel(task.courseId)}</span>
                </div>
                <p className="text-sm text-muted-foreground">Due: {formatDate(task.dueDate)}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

