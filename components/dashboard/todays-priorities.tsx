"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { BookOpen, Clock, Pencil, Trash2 } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState, useEffect } from "react"
import { useMyMatrix } from "@/lib/MyMatrixProvider"
import { Task } from "@/lib/types"

export function TodaysPriorities() {
  const { state, toggleTaskCompleted, updateTask, removeTask } = useMyMatrix()
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [editTitle, setEditTitle] = useState("")
  const [editCourseId, setEditCourseId] = useState("")
  const [editDate, setEditDate] = useState("")

  const todayIso = new Date().toISOString().slice(0, 10)
  const todaysTasks = state.tasks.filter(t => t.dueDate === todayIso)

  useEffect(() => {
    if (editingTask) {
      setEditTitle(editingTask.title)
      setEditCourseId(editingTask.courseId || "")
      setEditDate(editingTask.dueDate || "")
    }
  }, [editingTask])

  const handleSaveEdit = () => {
    if (!editingTask || !editTitle.trim() || !editCourseId) return
    updateTask({
      ...editingTask,
      title: editTitle.trim(),
      courseId: editCourseId,
      dueDate: editDate || undefined
    })
    setEditingTask(null)
  }

  const handleDelete = (taskId: string) => {
    if (confirm("Are you sure you want to delete this task?")) {
      removeTask(taskId)
    }
  }

  const formatTime = (iso?: string) => {
    if (!iso) return "All day"
    const d = new Date(iso)
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  const priorityBadgeClass = (due?: string, completed?: boolean) => {
    if (completed) return "bg-muted text-muted-foreground"
    // Treat tasks due today as high priority
    return "bg-destructive text-destructive-foreground"
  }

  const getCourseName = (courseId?: string) => {
    if (!courseId) return "General"
    const course = state.courses.find(c => c.id === courseId)
    return course ? course.title : "Unknown Course"
  }

  return (
    <>
      <Card className="animate-in fade-in slide-in-from-bottom-4 duration-700 delay-400">
        <CardHeader>
          <CardTitle>Today's Priorities</CardTitle>
          <CardDescription>Tasks due today</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {todaysTasks.length === 0 && (
              <p className="text-sm text-muted-foreground">No tasks due today. Add tasks with a due date to see them here.</p>
            )}
            {todaysTasks.map((task) => (
              <div
                key={task.id}
                className="flex items-start gap-4 rounded-lg border border-border bg-card p-4 transition-all hover:bg-accent/50 group"
              >
                <Checkbox
                  checked={task.completed}
                  onCheckedChange={() => toggleTaskCompleted(task.id)}
                  className="mt-1"
                />
                <div className="flex-1 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <p
                      className={`font-medium leading-relaxed ${task.completed ? "text-muted-foreground line-through" : ""}`}
                    >
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className={priorityBadgeClass(task.dueDate, task.completed)}>
                        {task.completed ? "Done" : "High"}
                      </Badge>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => setEditingTask(task)}
                        >
                          <Pencil className="h-3 w-3" />
                          <span className="sr-only">Edit</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 hover:text-destructive"
                          onClick={() => handleDelete(task.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                          <span className="sr-only">Delete</span>
                        </Button>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground flex-wrap">
                    <div className="flex items-center gap-1">
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>{getCourseName(task.courseId)}</span>
                    </div>
                    <span className="text-muted-foreground/50 hidden sm:inline">•</span>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{formatTime(task.dueDate)}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!editingTask} onOpenChange={(open) => !open && setEditingTask(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Task</DialogTitle>
            <DialogDescription>Update the task details.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="edit-task-title">Task Title</Label>
              <Input
                id="edit-task-title"
                placeholder="e.g. Complete module 3"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-task-course">Course</Label>
              <Select value={editCourseId} onValueChange={setEditCourseId}>
                <SelectTrigger id="edit-task-course">
                  <SelectValue placeholder="Select a course" />
                </SelectTrigger>
                <SelectContent>
                  {state.courses.map(course => (
                    <SelectItem key={course.id} value={course.id}>
                      {course.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-task-date">Due Date</Label>
              <Input
                id="edit-task-date"
                type="date"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingTask(null)}>Cancel</Button>
            <Button onClick={handleSaveEdit}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}