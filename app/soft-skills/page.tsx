"use client"

import { AppHeader } from "@/components/app-header"
import { Navigation } from "@/components/navigation"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { useState } from "react"
import { useMyMatrix } from "@/lib/MyMatrixProvider"
import { CourseCard } from "@/components/technical-skills/course-card"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { SoftProgressChart } from "../../components/soft-skills/progress-chart"

export default function SoftSkillsPage() {
  const { state, addCourse } = useMyMatrix()
  const [addOpen, setAddOpen] = useState(false)
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")

  const handleAddCourse = () => {
    const trimmed = title.trim()
    if (!trimmed) return
    addCourse({ title: trimmed, description: description.trim() || undefined, category: 'soft' })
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
              <h2 className="text-3xl font-bold tracking-tight">Soft Skills</h2>
              <p className="text-muted-foreground mt-1">Develop essential interpersonal abilities</p>
            </div>
            <Dialog open={addOpen} onOpenChange={setAddOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Add Skill
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Skill</DialogTitle>
                </DialogHeader>
                <div className="space-y-3">
                  <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="Skill name" />
                  <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Description (optional)" />
                </div>
                <DialogFooter>
                  <Button onClick={handleAddCourse} className="w-full">Add</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <SoftProgressChart />

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {state.courses.filter(c => c.category === 'soft').map((course, index) => (
              <CourseCard key={course.id} course={course} index={index} linkBase="soft-skills" />
            ))}
          </div>
        </div>
      </main>
      <Navigation />
    </>
  )
}