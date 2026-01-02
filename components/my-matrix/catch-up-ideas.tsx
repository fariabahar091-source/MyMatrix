"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { AlertCircle, CheckCircle } from "lucide-react"
import { useState } from "react"

const initialIdeas = [
  {
    id: 1,
    title: "Complete React assignment",
    category: "Technical Skills",
    priority: "high",
    completed: false,
  },
  {
    id: 2,
    title: "Review communication notes",
    category: "Soft Skills",
    priority: "medium",
    completed: false,
  },
  {
    id: 3,
    title: "30-minute cardio session",
    category: "Health",
    priority: "medium",
    completed: false,
  },
  {
    id: 4,
    title: "Finish calculus chapter 5",
    category: "Technical Skills",
    priority: "high",
    completed: false,
  },
]

export function CatchUpIdeas() {
  const [ideas, setIdeas] = useState(initialIdeas)

  const toggleComplete = (id: number) => {
    setIdeas(ideas.map((idea) => (idea.id === id ? { ...idea, completed: !idea.completed } : idea)))
  }

  const getCategoryColor = (category: string) => {
    if (category === "Technical Skills") return "bg-chart-1 text-white"
    if (category === "Soft Skills") return "bg-chart-2 text-white"
    return "bg-chart-3 text-white"
  }

  return (
    <Card className="animate-in fade-in slide-in-from-left-4 duration-700">
      <CardHeader>
        <div className="flex items-center gap-2">
          <AlertCircle className="h-5 w-5 text-primary" />
          <div>
            <CardTitle>Catch-Up Ideas</CardTitle>
            <CardDescription>Suggestions for unfinished tasks</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {ideas.map((idea) => (
            <div
              key={idea.id}
              className="flex items-start gap-4 rounded-lg border border-border bg-card p-4 transition-all hover:bg-accent/50"
            >
              <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => toggleComplete(idea.id)}>
                <CheckCircle className={`h-5 w-5 ${idea.completed ? "text-primary" : "text-muted-foreground"}`} />
              </Button>
              <div className="flex-1 space-y-2">
                <p
                  className={`font-medium leading-relaxed ${idea.completed ? "text-muted-foreground line-through" : ""}`}
                >
                  {idea.title}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary" className={getCategoryColor(idea.category)}>
                    {idea.category}
                  </Badge>
                  <Badge
                    variant="outline"
                    className={idea.priority === "high" ? "border-destructive text-destructive" : ""}
                  >
                    {idea.priority} priority
                  </Badge>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
