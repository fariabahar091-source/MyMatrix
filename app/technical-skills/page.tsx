"use client"

import { AppHeader } from "@/components/app-header"
import { Navigation } from "@/components/navigation"
import { CourseCard } from "@/components/technical-skills/course-card"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { useState } from "react"
import { TaskManager } from "@/components/technical-skills/task-manager"
import { useMyMatrix } from "@/lib/MyMatrixProvider"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

export default function TechnicalSkillsPage() {
  const { state, addCourse } = useMyMatrix()
  const [addOpen, setAddOpen] = useState(false)
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")

  const handleAddCourse = () => {
    const trimmed = title.trim()
    if (!trimmed) return
    addCourse({ title: trimmed, description: description.trim() || undefined, category: 'technical' })
    setTitle("")
    setDescription("")
    setAddOpen(false)
  }

  return (
    <>
      <AppHeader />
      <main className="container mx-auto px-4 py-6 pb-24 md:py-8 md:pb-8">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Technical Skills</h2>
              <p className="text-muted-foreground mt-1">Manage your courses and progress</p>
            </div>
            <Dialog open={addOpen} onOpenChange={setAddOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Add Course
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Course</DialogTitle>
                </DialogHeader>
                <div className="space-y-3">
                  <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="Course name" />
                  <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Description (optional)" />
                </div>
                <DialogFooter>
                  <Button onClick={handleAddCourse} className="w-full">Add</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {state.courses.filter(c => (c.category ?? 'technical') !== 'soft').map((course, index) => (
              <CourseCard key={course.id} course={course} index={index} />
            ))}
          </div>

          <TaskManager />
        </div>
      </main>
      <Navigation />
    </>
  )
}
