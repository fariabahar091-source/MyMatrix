"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { useMyMatrix } from "@/lib/MyMatrixProvider"
import { useState } from "react"
import { Plus, Pencil, Trash2, Calendar } from "lucide-react"
import { Task } from "@/lib/types"

interface SoftSkillsTaskManagerProps {
  skillId: string
}

export function SoftSkillsTaskManager({ skillId }: SoftSkillsTaskManagerProps) {
  const { state, addTask, updateTask, removeTask, toggleTaskCompleted } = useMyMatrix()
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)

  // Form states
  const [title, setTitle] = useState("")
  const [deadline, setDeadline] = useState("")

  const tasks = state.tasks.filter(t => t.courseId === skillId)

  const resetForm = () => {
    setTitle("")
    setDeadline("")
    setEditingTask(null)
  }

  const handleAdd = () => {
    if (!title.trim()) return
    addTask({ 
      title: title.trim(), 
      courseId: skillId, 
      dueDate: deadline || undefined 
    })
    resetForm()
    setIsAddOpen(false)
  }

  const openEdit = (task: Task) => {
    setEditingTask(task)
    setTitle(task.title)
    setDeadline(task.dueDate || "")
    setIsEditOpen(true)
  }

  const handleUpdate = () => {
    if (!editingTask || !title.trim()) return
    updateTask({
      ...editingTask,
      title: title.trim(),
      dueDate: deadline || undefined
    })
    resetForm()
    setIsEditOpen(false)
  }

  const handleDelete = (taskId: string) => {
    if (confirm("Are you sure you want to delete this task?")) {
      removeTask(taskId)
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Tasks & Practice</CardTitle>
            <CardDescription>Manage your soft skill development tasks</CardDescription>
          </div>
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm} className="gap-2">
                <Plus className="h-4 w-4" />
                Add Task
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Task</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="add-title">Title</Label>
                  <Input 
                    id="add-title" 
                    placeholder="e.g. Practice active listening" 
                    value={title} 
                    onChange={e => setTitle(e.target.value)} 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="add-deadline">Deadline (Optional)</Label>
                  <Input 
                    id="add-deadline" 
                    type="date" 
                    value={deadline} 
                    onChange={e => setDeadline(e.target.value)} 
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleAdd}>Add Task</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {tasks.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">
              No tasks yet. Create one to get started!
            </p>
          )}
          {tasks.map((task) => (
            <div
              key={task.id}
              className="group flex items-start gap-4 rounded-lg border border-border bg-card p-4 transition-colors duration-200 ease-out hover:bg-accent/50"
            >
              <Checkbox 
                checked={task.completed} 
                onCheckedChange={() => toggleTaskCompleted(task.id)} 
                className="mt-1" 
              />
              <div className="flex-1 space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <p
                    className={`font-medium leading-relaxed transition-all ${
                      task.completed ? "text-muted-foreground line-through opacity-70" : ""
                    }`}
                  >
                    {task.title}
                  </p>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(task)}>
                      <Pencil className="h-4 w-4 text-muted-foreground" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-destructive" onClick={() => handleDelete(task.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                {task.dueDate && (
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    Due: {new Date(task.dueDate).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

        <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Task</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-title">Title</Label>
                <Input 
                  id="edit-title" 
                  value={title} 
                  onChange={e => setTitle(e.target.value)} 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-deadline">Deadline (Optional)</Label>
                <Input 
                  id="edit-deadline" 
                  type="date" 
                  value={deadline} 
                  onChange={e => setDeadline(e.target.value)} 
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleUpdate}>Save Changes</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}
