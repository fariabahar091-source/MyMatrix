"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Moon } from "lucide-react"
import { useEffect, useState } from "react"

export function WelcomeCard() {
  const [currentDate, setCurrentDate] = useState("")
  const [currentTime, setCurrentTime] = useState("")
  const [greeting, setGreeting] = useState("")
  const [hijriDate, setHijriDate] = useState("")

  useEffect(() => {
    // Initial update
    updateDateTime()
    
    // Live update every second
    const timer = setInterval(updateDateTime, 1000)
    
    return () => clearInterval(timer)
  }, [])

  const updateDateTime = () => {
    const now = new Date()
    
    // Date
    const dateOptions: Intl.DateTimeFormatOptions = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }
    setCurrentDate(now.toLocaleDateString("en-US", dateOptions))
    
    // Time
    setCurrentTime(now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }))

    // Islamic (Hijri) date
    try {
      // Show Hijri date below Gregorian without repeating weekday
      const hijriFormatter = new Intl.DateTimeFormat("en-u-ca-islamic", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
      setHijriDate(hijriFormatter.format(now))
    } catch (e) {
      // Fallback if islamic calendar isn't supported
      setHijriDate("")
    }

    // Greeting
    const hour = now.getHours()
    if (hour < 12) setGreeting("Good morning")
    else if (hour < 18) setGreeting("Good afternoon")
    else setGreeting("Good evening")
  }

  return (
    <Card className="border-none bg-gradient-to-br from-primary/10 via-primary/5 to-transparent shadow-lg animate-in fade-in slide-in-from-top-4 duration-700">
      <CardContent className="p-6 md:p-8">
        <div className="space-y-2">
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl text-balance">{greeting}</h2>
          <div className="flex items-center gap-1 sm:gap-3 text-muted-foreground text-sm md:text-base">
            <p>{currentDate || "Loading date..."}</p>
            <span className="hidden sm:inline">•</span>
            <p>{currentTime || "Loading time..."}</p>
          </div>
          {hijriDate && (
            <div className="text-muted-foreground text-sm md:text-base flex items-center gap-1">
              <Moon className="h-4 w-4" />
              <span>{hijriDate}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
