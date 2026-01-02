"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Calendar, Edit, Trash2 } from "lucide-react"
import Link from "next/link"
import { SafeLink } from "@/components/ui/safe-link"
import { useMyMatrix } from "@/lib/MyMatrixProvider"
import type { Course as ProviderCourse } from "@/lib/types"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState } from "react"

interface CourseCardProps {
  course: ProviderCourse
  index: number
  linkBase?: string // e.g., "technical-skills" or "soft-skills"
}

export function CourseCard({ course, index, linkBase = "technical-skills" }: CourseCardProps) {
  const { state, updateCourse, removeCourse, reassignCourseTasks } = useMyMatrix()
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [title, setTitle] = useState(course.title)
  const [description, setDescription] = useState(course.description ?? "")
  const [reassignTarget, setReassignTarget] = useState<string>("")

  const tasks = state.tasks.filter(t => t.courseId === course.id)
  const completed = tasks.filter(t => t.completed).length
  const total = tasks.length
  const progress = total === 0 ? 0 : Math.round((completed / total) * 100)

  const nextDueDate = (() => {
    const upcoming = tasks
      .map(t => t.dueDate)
      .filter(Boolean)
      .map(d => new Date(d as string))
      .sort((a, b) => a.getTime() - b.getTime())[0]
    return upcoming ?? null
  })()

  const formatDeadline = (date: Date | null) => {
    if (!date) return "No deadline"
    const now = new Date()
    const diffTime = date.getTime() - now.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    if (diffDays < 0) return "Overdue"
    if (diffDays === 0) return "Due today"
    if (diffDays === 1) return "Due tomorrow"
    return `${diffDays} days left`
  }

  const isUrgent = () => {
    if (!nextDueDate) return false
    const now = new Date()
    const diffDays = Math.ceil((nextDueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    return diffDays <= 3 && diffDays >= 0
  }

  const handleSaveEdit = () => {
    const trimmed = title.trim()
    if (!trimmed) return
    updateCourse({ ...course, title: trimmed, description: description.trim() || undefined })
    setEditOpen(false)
  }

  const handleConfirmDelete = () => {
    if (reassignTarget && reassignTarget !== course.id) {
      reassignCourseTasks(course.id, reassignTarget)
    }
    removeCourse(course.id)
    setDeleteOpen(false)
  }

  return (
    <Card
      className="group animate-in fade-in slide-in-from-bottom-4 hover:shadow-lg transition-all"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <CardTitle className="text-xl text-balance leading-relaxed">{course.title}</CardTitle>
            <CardDescription className="mt-2 flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5" />
              <span className={isUrgent() ? "text-destructive font-medium" : ""}>
                {formatDeadline(nextDueDate)}
              </span>
            </CardDescription>
          </div>
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Dialog open={editOpen} onOpenChange={setEditOpen}>
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <Edit className="h-4 w-4" />
                  <span className="sr-only">Edit course</span>
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Edit Course</DialogTitle>
                </DialogHeader>
                <div className="space-y-3">
                  <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="Course name" />
                  <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Description (optional)" />
                </div>
                <DialogFooter>
                  <Button onClick={handleSaveEdit} className="w-full">Save</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive">
                  <Trash2 className="h-4 w-4" />
                  <span className="sr-only">Delete course</span>
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Delete Course</DialogTitle>
                </DialogHeader>
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    Choose to delete tasks with this course or reassign them.
                  </p>
                  <Select value={reassignTarget} onValueChange={setReassignTarget}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Delete tasks (default)" />
                    </SelectTrigger>
                    <SelectContent>
                      {state.courses.filter(c => c.id !== course.id).map(c => (
                        <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <DialogFooter>
                  <Button variant="destructive" onClick={handleConfirmDelete} className="w-full">Delete Course</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            {completed} of {total} tasks completed
          </span>
        </div>

        <SafeLink href={`/${linkBase}/${course.id}`}>
          <Button variant="secondary" className="w-full">
            View Details
          </Button>
        </SafeLink>
      </CardContent>
    </Card>
  )
}

