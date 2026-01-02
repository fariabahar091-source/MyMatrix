'use client';

import React from 'react';
const { createContext, useEffect, useState } = React;
import type { AppState, Course, Task, ProgressEntry, ReflectionEntry, Streak, DietNoteEntry, ExerciseEntry, HealthDay, MealKey } from './types';
import { loadState, saveState, clearState } from './storage';

function todayISO(): string { return new Date().toISOString().slice(0,10); }

const defaultHealthDay: HealthDay = {
  date: todayISO(),
  meals: { breakfast: false, midSnack: false, lunch: false, eveningSnack: false, dinner: false },
  waterCount: 0,
  waterGoal: 8,
};

const defaultState: AppState = {
  courses: [],
  tasks: [],
  progress: [],
  reflections: [],
  streak: { current: 0, longest: 0, lastDate: undefined },
  dietNotes: [],
  exercises: [],
  healthDay: defaultHealthDay,
};

type MyMatrixContextValue = {
  state: AppState;
  // Course actions
  addCourse: (course: Omit<Course,'id'>) => void;
  updateCourse: (course: Course) => void;
  removeCourse: (courseId: string) => void;
  // Course task management
  reassignCourseTasks: (fromCourseId: string, toCourseId: string) => void;
  // Task actions
  addTask: (task: Omit<Task,'id'|'completed'>) => void;
  updateTask: (task: Task) => void;
  toggleTaskCompleted: (taskId: string, completed?: boolean) => void;
  removeTask: (taskId: string) => void;
  // Progress actions
  logProgress: (entry: Omit<ProgressEntry,'id'>) => void;
  // Reflection actions (also keeps streaks)
  addReflection: (entry: Omit<ReflectionEntry,'id'>) => void;
  updateReflection: (id: string, note: string) => void;
  deleteReflection: (id: string) => void;
  // Health actions
  addDietNote: (entry: Omit<DietNoteEntry,'id'>) => void;
  addExercise: (entry: Omit<ExerciseEntry,'id'>) => void;
  // Health day actions (meals, water)
  setMealChecked: (key: MealKey, checked: boolean) => void;
  incrementWater: () => void;
  decrementWater: () => void;
  setWaterCount: (count: number) => void;
  setWaterGoal: (goal: number) => void;
  // Utils
  resetAll: () => void;
};

const MyMatrixContext = createContext<MyMatrixContextValue | null>(null);

export function useMyMatrix(): MyMatrixContextValue {
  const ctx = React.useContext(MyMatrixContext);
  if (!ctx) {
    throw new Error("useMyMatrix must be used within a MyMatrixProvider");
  }
  return ctx;
}

function computeStreakForDate(previous: Streak, isoDate: string): Streak {
  // Streak is based on daily reflections only.
  // If last reflection was today, keep current; if yesterday, increment; else reset.
  const today = new Date().toISOString().slice(0,10);
  const yest = new Date(Date.now() - 24*60*60*1000).toISOString().slice(0,10);
  const last = previous.lastDate;
  if (last === today) {
    return { ...previous };
  }
  if (last === yest || !last) {
    const next = previous.current + 1;
    return { current: next, longest: Math.max(previous.longest, next), lastDate: isoDate };
  }
  return { current: 1, longest: Math.max(previous.longest, 1), lastDate: isoDate };
}

export function MyMatrixProvider({ children }: { children: React.ReactNode }) {
  // Avoid hydration mismatches: start from default, then hydrate client-side
  const [state, setState] = useState<AppState>(defaultState);

  useEffect(() => {
    // Only runs on client; safely hydrate from localStorage
    const loaded = loadState<AppState>(defaultState);
    // Ensure healthDay exists and is for today
    const today = todayISO();
    const hd = loaded.healthDay ?? defaultHealthDay;
    const normalized: AppState = {
      ...loaded,
      healthDay: hd.date === today ? hd : { ...defaultHealthDay, date: today },
    };
    setState(normalized);
  }, []);

  useEffect(() => {
    saveState(state);
  }, [state]);

  // Courses
  const addCourse = (course: Omit<Course,'id'>) => {
    setState(s => ({
      ...s,
      courses: [...s.courses, { ...course, id: crypto.randomUUID() }],
    }));
  };

  const updateCourse = (course: Course) => {
    setState(s => ({
      ...s,
      courses: s.courses.map(c => c.id === course.id ? course : c),
    }));
  };

  const removeCourse = (courseId: string) => {
    setState(s => ({
      ...s,
      courses: s.courses.filter(c => c.id !== courseId),
      tasks: s.tasks.filter(t => t.courseId !== courseId),
      progress: s.progress.filter(p => p.courseId !== courseId),
    }));
  };

  const reassignCourseTasks = (fromCourseId: string, toCourseId: string) => {
    setState(s => ({
      ...s,
      tasks: s.tasks.map(t => (t.courseId === fromCourseId ? { ...t, courseId: toCourseId } : t)),
      progress: s.progress.map(p => (p.courseId === fromCourseId ? { ...p, courseId: toCourseId } : p)),
    }));
  };

  // Tasks
  const addTask = (task: Omit<Task,'id'|'completed'>) => {
    setState(s => ({
      ...s,
      tasks: [...s.tasks, { ...task, id: crypto.randomUUID(), completed: false }],
    }));
  };

  const updateTask = (task: Task) => {
    setState(s => ({
      ...s,
      tasks: s.tasks.map(t => t.id === task.id ? task : t),
    }));
  };

  const toggleTaskCompleted = (taskId: string, completed?: boolean) => {
    setState(s => {
      const tasks = s.tasks.map(t => {
        if (t.id !== taskId) return t;
        const next = completed ?? !t.completed;
        return { ...t, completed: next };
      });
      // Streak is driven by reflections, not task completion.
      return { ...s, tasks };
    });
  };

  const removeTask = (taskId: string) => {
    setState(s => ({
      ...s,
      tasks: s.tasks.filter(t => t.id !== taskId),
    }));
  };

  const logProgress = (entry: Omit<ProgressEntry,'id'>) => {
    setState(s => ({
      ...s,
      // Ensure ProgressEntry[] items have an id
      progress: [...s.progress, { ...entry, id: crypto.randomUUID() }],
    }));
  };

  const addReflection = (entry: Omit<ReflectionEntry,'id'>) => {
    const date = entry.date ?? new Date().toISOString().slice(0,10);
    setState(s => {
      // Enforce one reflection per day: replace existing for the date
      const others = s.reflections.filter(r => r.date !== date);
      const existsToday = s.reflections.some(r => r.date === date);
      const nextReflections = [{ ...entry, date, id: crypto.randomUUID() }, ...others]
        .sort((a,b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

      // Update streak only when first reflection is added for the day
      const nextStreak = existsToday ? s.streak : computeStreakForDate(s.streak, date);

      return { ...s, reflections: nextReflections, streak: nextStreak };
    });
  };

  const updateReflection = (id: string, note: string) => {
    setState(s => ({
      ...s,
      reflections: s.reflections.map(r => r.id === id ? { ...r, note } : r),
    }));
  };

  const deleteReflection = (id: string) => {
    setState(s => ({
      ...s,
      reflections: s.reflections.filter(r => r.id !== id),
    }));
  };

  // Health: Diet notes – enforce one note per day (similar to reflections)
  const addDietNote = (entry: Omit<DietNoteEntry,'id'>) => {
    const date = entry.date ?? new Date().toISOString().slice(0,10);
    setState(s => {
      const others = s.dietNotes.filter(n => n.date !== date);
      const next = [{ ...entry, date, id: crypto.randomUUID() }, ...others]
        .sort((a,b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
      return { ...s, dietNotes: next };
    });
  };

  // Health: Exercise entries – allow multiple logs per day
  const addExercise = (entry: Omit<ExerciseEntry,'id'>) => {
    const date = entry.date ?? new Date().toISOString().slice(0,10);
    setState(s => ({
      ...s,
      exercises: [{ ...entry, date, id: crypto.randomUUID() }, ...s.exercises]
        .sort((a,b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)),
    }));
  };

  // Health day actions
  const setMealChecked = (key: MealKey, checked: boolean) => {
    setState(s => ({
      ...s,
      healthDay: {
        ...(s.healthDay ?? defaultHealthDay),
        date: todayISO(),
        meals: { ...(s.healthDay?.meals ?? defaultHealthDay.meals), [key]: checked },
      },
    }));
  };

  const setWaterCount = (count: number) => {
    setState(s => ({
      ...s,
      healthDay: {
        ...(s.healthDay ?? defaultHealthDay),
        date: todayISO(),
        waterCount: Math.max(0, Math.min(20, Math.round(count))),
      },
    }));
  };

  const incrementWater = () => setWaterCount((state.healthDay?.waterCount ?? 0) + 1);
  const decrementWater = () => setWaterCount((state.healthDay?.waterCount ?? 0) - 1);
  const setWaterGoal = (goal: number) => {
    setState(s => ({
      ...s,
      healthDay: { ...(s.healthDay ?? defaultHealthDay), waterGoal: Math.max(1, Math.min(24, Math.round(goal))) },
    }));
  };

  const resetAll = () => {
    clearState();
  };

  return (
    <MyMatrixContext.Provider value={{ state, addCourse, updateCourse, removeCourse, reassignCourseTasks, addTask, updateTask, toggleTaskCompleted, removeTask, logProgress, addReflection, updateReflection, deleteReflection, addDietNote, addExercise, setMealChecked, incrementWater, decrementWater, setWaterCount, setWaterGoal, resetAll }}>
      {children}
    </MyMatrixContext.Provider>
  );
}
