"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"
import { useMyMatrix } from "@/lib/MyMatrixProvider"

export function DietChecklist() {
  const { state, addDietNote } = useMyMatrix()
  const today = new Date().toISOString().slice(0, 10)
  const existingToday = state.dietNotes.find(n => n.date === today)
  const [note, setNote] = useState("")

  useEffect(() => {
    setNote(existingToday?.note ?? "")
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [today, existingToday?.note])

  const handleSave = () => {
    if (!note.trim()) return
    addDietNote({ date: today, note })
  }

  const completionPercentage = existingToday?.note ? 100 : 0

  const previous = state.dietNotes
    .filter(n => n.date !== today)
    .slice(0, 5)

  return (
    <Card className="animate-in fade-in slide-in-from-left-4 duration-700">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Diet Notes</CardTitle>
            <CardDescription>Write a short note for today</CardDescription>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-primary">{completionPercentage}%</div>
            <div className="text-xs text-muted-foreground">Complete</div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <Textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="What did you eat or how did you feel today?"
            className="min-h-[90px]"
          />
          <Button onClick={handleSave} className="w-full" disabled={!note.trim()}>
            Save Today’s Note
          </Button>
          {previous.length > 0 && (
            <div className="mt-4 space-y-2">
              {previous.map((n) => (
                <div key={n.id} className="rounded-lg border border-border bg-card p-3">
                  <div className="text-xs text-muted-foreground">{n.date}</div>
                  <div className="text-sm mt-1">{n.note}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
