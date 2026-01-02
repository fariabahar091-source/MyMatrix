"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BookOpen, CheckSquare, FileText, ChevronRight } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useState, useEffect } from "react"
import { useMyMatrix } from "@/lib/MyMatrixProvider"

export function QuickActions() {
  const { state, addCourse, addTask, addReflection, updateReflection } = useMyMatrix()
  const [activeDialog, setActiveDialog] = useState<'course' | 'task' | 'note' | null>(null)

  // Course Form
  const [courseTitle, setCourseTitle] = useState("")
  const [courseDesc, setCourseDesc] = useState("")
  const [courseCategory, setCourseCategory] = useState<'technical' | 'soft'>('technical')

  // Task Form
  const [taskTitle, setTaskTitle] = useState("")
  const [taskCourseId, setTaskCourseId] = useState("")
  const [taskDate, setTaskDate] = useState("")

  // Note Form
  const [noteContent, setNoteContent] = useState("")

  // Reset forms when dialog closes
  useEffect(() => {
    if (!activeDialog) {
      setCourseTitle("")
      setCourseDesc("")
      setCourseCategory('technical')
      setTaskTitle("")
      setTaskCourseId("")
      setTaskDate("")
      setNoteContent("")
    } else if (activeDialog === 'note') {
      // Pre-fill note if exists for today
      const today = new Date().toISOString().split("T")[0]
      const existing = state.reflections.find(r => r.date === today)
      if (existing) {
        setNoteContent(existing.note)
      }
    }
  }, [activeDialog, state.reflections])

  const handleAddCourse = () => {
    if (!courseTitle.trim()) return
    addCourse({
      title: courseTitle.trim(),
      description: courseDesc.trim() || undefined,
      category: courseCategory
    })
    setActiveDialog(null)
  }

  const handleAddTask = () => {
    if (!taskTitle.trim() || !taskCourseId) return
    addTask({
      title: taskTitle.trim(),
      courseId: taskCourseId,
      dueDate: taskDate || undefined
    })
    setActiveDialog(null)
  }

  const handleAddNote = () => {
    const content = noteContent.trim()
    if (!content) return

    const today = new Date().toISOString().split("T")[0]
    const existing = state.reflections.find(r => r.date === today)

    if (existing) {
      updateReflection(existing.id, content)
    } else {
      addReflection({
        date: today,
        note: content
      })
    }
    setActiveDialog(null)
  }

  return (
    <Card className="animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
        <CardDescription>Get started quickly</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <Button 
            variant="outline" 
            className="w-full justify-between h-14 px-4 group" 
            onClick={() => setActiveDialog('course')}
          >
            <div className="flex items-center gap-3">
              <BookOpen className="h-5 w-5" />
              <span className="font-semibold text-base">Add Course</span>
            </div>
            <ChevronRight className="h-5 w-5 opacity-50 group-hover:opacity-100 transition-opacity" />
          </Button>

          <Button 
            variant="outline" 
            className="w-full justify-between h-14 px-4 group" 
            onClick={() => setActiveDialog('task')}
          >
            <div className="flex items-center gap-3">
              <CheckSquare className="h-5 w-5" />
              <span className="font-semibold text-base">Add Task</span>
            </div>
            <ChevronRight className="h-5 w-5 opacity-50 group-hover:opacity-100 transition-opacity" />
          </Button>

          <Button 
            variant="outline" 
            className="w-full justify-between h-14 px-4 group" 
            onClick={() => setActiveDialog('note')}
          >
            <div className="flex items-center gap-3">
              <FileText className="h-5 w-5" />
              <span className="font-semibold text-base">Add Note</span>
            </div>
            <ChevronRight className="h-5 w-5 opacity-50 group-hover:opacity-100 transition-opacity" />
          </Button>
        </div>

        {/* Add Course Dialog */}
        <Dialog open={activeDialog === 'course'} onOpenChange={(open) => !open && setActiveDialog(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Skill / Course</DialogTitle>
              <DialogDescription>Create a new technical or soft skill course.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label>Category</Label>
                <RadioGroup value={courseCategory} onValueChange={(v) => setCourseCategory(v as 'technical' | 'soft')} className="flex gap-4">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="technical" id="cat-tech" />
                    <Label htmlFor="cat-tech">Technical Skill</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="soft" id="cat-soft" />
                    <Label htmlFor="cat-soft">Soft Skill</Label>
                  </div>
                </RadioGroup>
              </div>
              <div className="space-y-2">
                <Label htmlFor="course-title">Title</Label>
                <Input 
                  id="course-title" 
                  placeholder="e.g. React Fundamentals or Public Speaking" 
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="course-desc">Description (Optional)</Label>
                <Textarea 
                  id="course-desc" 
                  placeholder="What will you learn?" 
                  value={courseDesc}
                  onChange={(e) => setCourseDesc(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setActiveDialog(null)}>Cancel</Button>
              <Button onClick={handleAddCourse}>Create</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Add Task Dialog */}
        <Dialog open={activeDialog === 'task'} onOpenChange={(open) => !open && setActiveDialog(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Task</DialogTitle>
              <DialogDescription>Create a task for one of your courses.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label htmlFor="task-course">Course</Label>
                <Select value={taskCourseId} onValueChange={setTaskCourseId}>
                  <SelectTrigger>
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
                <Label htmlFor="task-title">Task Title</Label>
                <Input 
                  id="task-title" 
                  placeholder="e.g. Complete Chapter 1" 
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="task-date">Due Date (Optional)</Label>
                <Input 
                  id="task-date" 
                  type="date" 
                  value={taskDate}
                  onChange={(e) => setTaskDate(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setActiveDialog(null)}>Cancel</Button>
              <Button onClick={handleAddTask}>Add Task</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Add Note Dialog */}
        <Dialog open={activeDialog === 'note'} onOpenChange={(open) => !open && setActiveDialog(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Daily Reflection</DialogTitle>
              <DialogDescription>Record what you learned today.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label htmlFor="note-content">Reflection</Label>
                <Textarea 
                  id="note-content" 
                  placeholder="What did you learn today?" 
                  className="min-h-[150px]"
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setActiveDialog(null)}>Cancel</Button>
              <Button onClick={handleAddNote}>Save Reflection</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}