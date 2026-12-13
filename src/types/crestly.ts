export type Area = 'work' | 'health' | 'mind' | 'learning' | 'home';
export type MoodLevel = 1 | 2 | 3 | 4 | 5;
export type MoodLabel = 'Low' | 'Meh' | 'Okay' | 'Good' | 'Great';
export type ThemePreference = 'light' | 'dark' | 'system';
export type PaletteName = 'Pine' | 'Fjord' | 'Alpenglow' | 'Glacier' | 'Clay';
export type TimerMode = 'pomodoro' | 'short' | 'long';

export interface GoalItem {
  id: string;
  title: string;
  scope: 'daily' | 'weekly';
  area: Area;
  done: boolean;
  current?: number;
  target?: number;
  unit?: string;
  subtitle?: string;
  dueLabel?: string;
}

export interface MilestoneItem {
  id: string;
  title: string;
  area: Area;
  description?: string;
  current: number;
  target: number;
  unit: 'percent' | 'days';
  dueDate: string;
  paceLabel: string;
}

export interface HabitItem {
  id: string;
  name: string;
  icon: 'meditation' | 'exercise' | 'reading' | 'phone' | 'sunrise' | 'water' | 'sparkles';
  /** Map of YYYY-MM-DD -> boolean */
  history: Record<string, boolean>;
  bestStreak: number;
}

export interface PlannerBlock {
  id: string;
  date: string; // YYYY-MM-DD
  startHour: number; // e.g., 6.0, 9.0, 13.5
  durationMinutes: number;
  title: string;
  area: Area;
  done?: boolean;
}

export interface CalendarEvent {
  id: string;
  date: string; // YYYY-MM-DD
  time?: string;
  title: string;
  area: Area;
}

export interface FocusSession {
  id: string;
  task: string;
  area: Area;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  durationMinutes: number;
}

export interface WaterDay {
  date: string; // YYYY-MM-DD
  glasses: number;
}

export interface SleepLog {
  date: string; // YYYY-MM-DD
  hours: number;
  bed: string; // e.g. '23:05'
  woke: string; // e.g. '06:29'
  rested: MoodLevel;
}

export interface MoodLog {
  date: string; // YYYY-MM-DD
  level: MoodLevel;
  note?: string;
}

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  dateLabel: string;
  timeLabel: string;
  title: string;
  body: string;
  mood: MoodLevel;
  tags: string[];
}

export interface GratitudeItem {
  id: string;
  date: string; // YYYY-MM-DD
  dateLabel: string;
  timeLabel: string;
  text: string;
}

export interface NotificationItem {
  id: string;
  icon: 'flame' | 'moon' | 'target' | 'droplet' | 'chart';
  title: string;
  body: string;
  time: string;
  unread: boolean;
}

export interface ProfileSettings {
  name: string;
  email: string;
  city: string;
  wakeTime: string;
  bedTime: string;
  bio: string;
  avatarUrl?: string;
}

export interface AppearanceSettings {
  theme: ThemePreference;
  palette: PaletteName;
  primary: string;
  secondary: string;
  tint: string;
  textSize: 'S' | 'M' | 'L' | 'XL';
  glow: number;
  headingFont: 'Urbanist' | 'Oswald';
  style: 'glass' | 'solid';
  roundness: number;
  density: 'comfortable' | 'compact';
  focusRing: number;
  motion: 'full' | 'calm';
}

export interface ReminderSettings {
  drinkWater: boolean;
  waterIntervalMin: number;
  focusFinished: boolean;
  habitsLeft: boolean;
  eveningReflection: boolean;
  weeklyReview: boolean;
}

export interface ContactMessage {
  id: string;
  topic: string;
  message: string;
  createdAt: string;
  status: string;
}

export interface CrestlyState {
  dailyGoals: GoalItem[];
  weeklyGoals: GoalItem[];
  milestones: MilestoneItem[];
  habits: HabitItem[];
  blocks: PlannerBlock[];
  events: CalendarEvent[];
  focusSessions: FocusSession[];
  waterGoal: number;
  waterDays: WaterDay[];
  sleepLogs: SleepLog[];
  moodLogs: MoodLog[];
  journalEntries: JournalEntry[];
  gratitudeItems: GratitudeItem[];
  notifications: NotificationItem[];
  profile: ProfileSettings;
  appearance: AppearanceSettings;
  reminders: ReminderSettings;
  contactMessages: ContactMessage[];
  quoteIndex: number;
}
