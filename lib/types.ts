// Basic shared types for MyMatrix app
export type Course = {
  id: string;
  title: string;
  description?: string;
  category?: 'technical' | 'soft';
};

export type Task = {
  id: string;
  courseId?: string;
  title: string;
  completed: boolean;
  dueDate?: string; // ISO date string
};

export type ProgressEntry = {
  id: string;
  courseId: string;
  percent: number; // 0-100
  date: string; // ISO date
};

export type ReflectionEntry = {
  id: string;
  date: string;
  note: string;
  mood?: 'bad'|'ok'|'good';
};

export type DietNoteEntry = {
  id: string;
  date: string; // ISO date
  note: string;
};

export type ExerciseEntry = {
  id: string;
  date: string; // ISO date
  type: string; // e.g., Yoga, Run
  durationMinutes: number;
};

export type Streak = {
  current: number;
  longest: number;
  lastDate?: string; // ISO date
};

// Health day state for meals and water (app-wide)
export type MealKey = 'breakfast' | 'midSnack' | 'lunch' | 'eveningSnack' | 'dinner';

export type HealthDay = {
  date: string; // ISO date YYYY-MM-DD
  meals: Record<MealKey, boolean>;
  waterCount: number;
  waterGoal: number; // default 8
};

export type AppState = {
  courses: Course[];
  tasks: Task[];
  progress: ProgressEntry[];
  reflections: ReflectionEntry[];
  streak: Streak;
  dietNotes: DietNoteEntry[];
  exercises: ExerciseEntry[];
  healthDay?: HealthDay;
};
