"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { MessageSquare, Users, Clock, Lightbulb, Brain, FileText } from "lucide-react"
import Link from "next/link"
import { SafeLink } from "@/components/ui/safe-link"
import { cn } from "@/lib/utils"

interface SoftSkill {
  id: number
  name: string
  progress: number
  icon: string
  notes: number
  color: string
}

interface SoftSkillCardProps {
  skill: SoftSkill
  index: number
}

const iconMap = {
  MessageSquare,
  Users,
  Clock,
  Lightbulb,
  Brain,
}

export function SoftSkillCard({ skill, index }: SoftSkillCardProps) {
  const IconComponent = iconMap[skill.icon as keyof typeof iconMap] || MessageSquare

  return (
    <Card
      className="group animate-in fade-in slide-in-from-bottom-4 hover:shadow-lg transition-all"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className={cn("flex h-12 w-12 items-center justify-center rounded-lg text-white", skill.color)}>
            <IconComponent className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <CardTitle className="text-lg text-balance leading-relaxed">{skill.name}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5" />
              {skill.notes} notes
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium text-primary">{skill.progress}%</span>
          </div>
          <Progress value={skill.progress} className="h-2" />
        </div>

        <SafeLink href={`/soft-skills/${skill.id}`}>
          <Button variant="secondary" className="w-full">
            View Details
          </Button>
        </SafeLink>
      </CardContent>
    </Card>
  )
}

