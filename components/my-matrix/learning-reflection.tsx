"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { BookOpen, Save, Pencil, Trash2, X, Check } from "lucide-react"
import { useEffect, useState } from "react"
import { useMyMatrix } from "@/lib/MyMatrixProvider"

export function LearningReflection() {
  const { state, addReflection, updateReflection, deleteReflection } = useMyMatrix()
  const [todayReflection, setTodayReflection] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editValue, setEditValue] = useState("")

  const today = new Date().toISOString().split("T")[0]

  // Prefill today's note if already saved
  useEffect(() => {
    const existing = state.reflections.find(r => r.date === today)
    setTodayReflection(existing?.note ?? "")
  }, [state.reflections, today])

  const saveReflection = () => {
    const trimmed = todayReflection.trim()
    if (!trimmed) return
    addReflection({ date: today, note: trimmed })
  }

  const startEditing = (id: string, currentNote: string) => {
    setEditingId(id)
    setEditValue(currentNote)
  }

  const cancelEditing = () => {
    setEditingId(null)
    setEditValue("")
  }

  const saveEdit = (id: string) => {
    if (editValue.trim()) {
      updateReflection(id, editValue.trim())
    }
    setEditingId(null)
    setEditValue("")
  }

  return (
    <Card className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      <CardHeader>
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-primary" />
          <div>
            <CardTitle>What I Learned Today</CardTitle>
            <CardDescription>Reflect on your daily learning experiences</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <Textarea
            placeholder="What did you learn or accomplish today? Share your thoughts..."
            value={todayReflection}
            onChange={(e) => setTodayReflection(e.target.value)}
            className="min-h-32 resize-none"
          />
          <Button onClick={saveReflection} className="gap-2">
            <Save className="h-4 w-4" />
            Save Reflection
          </Button>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-medium text-muted-foreground">Previous Reflections</h3>
          <div className="space-y-3">
            {state.reflections
              .slice()
              .sort((a,b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
              .map((reflection) => (
                <div key={reflection.id} className="rounded-lg border border-border bg-muted/30 p-4 space-y-2">
                  {editingId === reflection.id ? (
                    <div className="space-y-2">
                      <Textarea
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        className="min-h-[100px]"
                      />
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="ghost" onClick={cancelEditing}>
                          <X className="h-4 w-4 mr-1" /> Cancel
                        </Button>
                        <Button size="sm" onClick={() => saveEdit(reflection.id)}>
                          <Check className="h-4 w-4 mr-1" /> Save
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex justify-between items-start gap-2">
                        <p className="text-sm leading-relaxed whitespace-pre-wrap flex-1">{reflection.note}</p>
                        <div className="flex gap-1 shrink-0">
                          <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={() => startEditing(reflection.id, reflection.note)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive/70 hover:text-destructive hover:bg-destructive/10" onClick={() => deleteReflection(reflection.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground">{new Date(reflection.date).toLocaleDateString()}</p>
                    </>
                  )}
                </div>
              ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

