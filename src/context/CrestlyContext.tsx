import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  AppearanceSettings,
  Area,
  CrestlyState,
  GoalItem,
  HabitItem,
  JournalEntry,
  MilestoneItem,
  MoodLevel,
  PlannerBlock,
  ProfileSettings,
  ReminderSettings,
  TimerMode,
} from '../types/crestly';
import { DEMO_TODAY, INITIAL_STATE, PALETTES, QUOTES } from '../data/seedData';
import { SoundId, soundEngine } from '../audio/soundscapes';

const STORAGE_KEY = 'studyra-state-v2';

export type NewModalKind = null | 'goal' | 'habit' | 'block' | 'entry';

interface CrestlyContextValue {
  state: CrestlyState;
  route: string;
  navigate: (path: string) => void;
  sidebarRail: boolean;
  toggleSidebarRail: () => void;
  resolvedTheme: 'dark' | 'light';
  setTheme: (t: AppearanceSettings['theme']) => void;
  // Timer
  timerMode: TimerMode;
  setTimerMode: (mode: TimerMode) => void;
  timerRunning: boolean;
  toggleTimer: () => void;
  resetTimer: () => void;
  secondsLeft: number;
  roundNumber: number;
  focusMinutesToday: number;
  roundsFinishedToday: number;
  selectedTask: string;
  setSelectedTask: (t: string) => void;
  focusLengths: { pomodoro: number; short: number; long: number };
  adjustFocusLength: (kind: TimerMode, delta: number) => void;
  // Soundscapes
  playingSound: SoundId | null;
  toggleSound: (id: SoundId) => void;
  soundVolume: number;
  setSoundVolume: (vol: number) => void;
  // Global modals
  searchOpen: boolean;
  setSearchOpen: (v: boolean) => void;
  shortcutsOpen: boolean;
  setShortcutsOpen: (v: boolean) => void;
  newModal: NewModalKind;
  setNewModal: (kind: NewModalKind) => void;
  toast: string | null;
  showToast: (msg: string) => void;
  // Actions
  nextQuote: () => void;
  toggleGoalDone: (id: string) => void;
  stepGoalProgress: (id: string, delta: number) => void;
  deleteGoal: (id: string) => void;
  addGoal: (goal: Omit<GoalItem, 'id'>) => void;
  addMilestone: (m: Omit<MilestoneItem, 'id'>) => void;
  stepMilestone: (id: string, delta: number) => void;
  deleteMilestone: (id: string) => void;
  toggleHabitDay: (habitId: string, date: string) => void;
  addHabit: (name: string, icon?: HabitItem['icon']) => void;
  deleteHabit: (habitId: string) => void;
  addPlannerBlock: (block: Omit<PlannerBlock, 'id'>) => void;
  updatePlannerBlock: (id: string, patch: Partial<PlannerBlock>) => void;
  deletePlannerBlock: (id: string) => void;
  addWaterGlass: (delta: number) => void;
  setWaterCount: (glasses: number) => void;
  adjustWaterGoal: (delta: number) => void;
  saveSleepLog: (hours: number, bed: string, woke: string, rested: MoodLevel) => void;
  logMood: (level: MoodLevel, note: string) => void;
  addJournalEntry: (entry: Omit<JournalEntry, 'id' | 'date' | 'dateLabel' | 'timeLabel'>) => string;
  updateJournalEntry: (id: string, patch: Partial<JournalEntry>) => void;
  deleteJournalEntry: (id: string) => void;
  addGratitude: (text: string) => void;
  deleteGratitude: (id: string) => void;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  updateProfile: (profile: ProfileSettings) => void;
  updateAppearance: (patch: Partial<AppearanceSettings>) => void;
  resetAppearance: () => void;
  updateReminders: (patch: Partial<ReminderSettings>) => void;
  sendContactMessage: (topic: string, message: string) => void;
  resetDemoData: () => void;
  exportSessionsCsv: () => void;
  exportAllJson: () => void;
}

const CrestlyContext = createContext<CrestlyContextValue | null>(null);

function normalizePath(raw: string): string {
  let p = raw.replace(/^\/crestly/, '');
  if (!p || p === '/') return '/today';
  if (p.endsWith('/') && p.length > 1) p = p.slice(0, -1);
  return p;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return `rgba(63, 159, 95, ${alpha})`;
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function lightenHex(hex: string, amount = 14): string {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return hex;
  const r = Math.min(255, ((n >> 16) & 255) + amount);
  const g = Math.min(255, ((n >> 8) & 255) + amount);
  const b = Math.min(255, (n & 255) + amount);
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export const CrestlyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<CrestlyState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return { ...INITIAL_STATE, ...JSON.parse(saved) };
    } catch {
      // ignore storage errors
    }
    return INITIAL_STATE;
  });

  const [route, setRoute] = useState<string>(() => normalizePath(window.location.pathname));
  const [sidebarRail, setSidebarRail] = useState(false);

  // Timer state
  const [focusLengths, setFocusLengths] = useState({ pomodoro: 25, short: 5, long: 15 });
  const [timerMode, setTimerModeState] = useState<TimerMode>('pomodoro');
  const [timerRunning, setTimerRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [roundNumber, setRoundNumber] = useState(1);
  const [focusMinutesToday, setFocusMinutesToday] = useState(0);
  const [roundsFinishedToday, setRoundsFinishedToday] = useState(0);
  const [selectedTask, setSelectedTask] = useState('Onboarding screens');

  // Soundscape state
  const [playingSound, setPlayingSound] = useState<SoundId | null>(null);
  const [soundVolume, setSoundVolumeState] = useState(0.5);

  // Overlays
  const [searchOpen, setSearchOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [newModal, setNewModal] = useState<NewModalKind>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Persist state
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  // Browser back/forward navigation
  useEffect(() => {
    const onPop = () => setRoute(normalizePath(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = (path: string) => {
    const next = normalizePath(path);
    setRoute(next);
    if (window.location.pathname !== next) {
      window.history.pushState({}, '', next);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Document title sync
  useEffect(() => {
    const segs = route.split('/').filter(Boolean);
    const labelMap: Record<string, string> = {
      today: 'Today',
      focus: 'Focus',
      timer: 'Timer',
      sessions: 'Sessions',
      sounds: 'Soundscapes',
      goals: 'Goals',
      daily: 'Today',
      weekly: 'This week',
      milestones: 'Milestones',
      habits: 'Habits',
      tracker: 'Tracker',
      streaks: 'Streaks',
      year: 'Year view',
      planner: 'Planner',
      day: 'Day',
      week: 'Week',
      month: 'Month',
      wellness: 'Wellness',
      water: 'Water',
      sleep: 'Sleep',
      mood: 'Mood',
      journal: 'Journal',
      entries: 'Entries',
      gratitude: 'Gratitude',
      insights: 'Insights',
      settings: 'Settings',
      profile: 'Profile',
      appearance: 'Appearance',
      reminders: 'Reminders',
      data: 'Data',
      help: 'Help',
      guides: 'Guides',
      contact: 'Contact us',
    };
    const first = labelMap[segs[0] || 'today'] || 'Today';
    const second = segs[1] ? labelMap[segs[1]] : null;
    document.title = second ? `${second} · ${first} — Studyra` : `${first} — Studyra`;
  }, [route]);

  // Theme resolution
  const [systemDark, setSystemDark] = useState(() =>
    window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)').matches : true
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const resolvedTheme: 'dark' | 'light' = useMemo(() => {
    if (state.appearance.theme === 'system') return systemDark ? 'dark' : 'light';
    return state.appearance.theme;
  }, [state.appearance.theme, systemDark]);

  // Apply theme & appearance CSS variables to <html>
  useEffect(() => {
    const root = document.documentElement;
    const ap = state.appearance;
    root.setAttribute('data-theme', resolvedTheme);
    root.classList.toggle('is-rail', sidebarRail);
    root.classList.toggle('is-solid', ap.style === 'solid');
    root.classList.toggle('is-compact', ap.density === 'compact');
    root.classList.toggle('is-calm', ap.motion === 'calm');

    const scaleMap = { S: '0.92', M: '1', L: '1.08', XL: '1.15' };
    root.style.setProperty('--accent', ap.primary);
    root.style.setProperty('--accent-hi', lightenHex(ap.primary, 15));
    root.style.setProperty('--accent-soft', hexToRgba(ap.primary, resolvedTheme === 'dark' ? 0.2 : 0.18));
    root.style.setProperty('--accent-text', resolvedTheme === 'dark' ? lightenHex(ap.primary, 40) : ap.primary);
    root.style.setProperty('--accent-2', ap.secondary);
    root.style.setProperty('--accent-2-soft', hexToRgba(ap.secondary, 0.2));
    root.style.setProperty('--accent-2-text', resolvedTheme === 'dark' ? lightenHex(ap.secondary, 45) : ap.secondary);
    root.style.setProperty('--text-scale', scaleMap[ap.textSize]);
    root.style.setProperty('--glow', `${ap.glow}%`);
    root.style.setProperty(
      '--font-head',
      ap.headingFont === 'Oswald' ? '"Oswald", var(--font)' : 'var(--font)'
    );
    root.style.setProperty('--radius', `${ap.roundness}px`);
    root.style.setProperty('--radius-sm', `${Math.max(4, Math.round(ap.roundness / 2))}px`);
    root.style.setProperty('--ring-w', `${ap.focusRing}px`);
  }, [state.appearance, resolvedTheme, sidebarRail]);

  // Pomodoro tick
  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          if (timerMode === 'pomodoro') {
            const mins = focusLengths.pomodoro;
            setFocusMinutesToday((m) => m + mins);
            setRoundsFinishedToday((r) => r + 1);
            setRoundNumber((rn) => (rn >= 4 ? 1 : rn + 1));
            setState((s) => ({
              ...s,
              focusSessions: [
                {
                  id: `fs-${Date.now()}`,
                  task: selectedTask,
                  area: 'work',
                  date: DEMO_TODAY,
                  time: '06:45',
                  durationMinutes: mins,
                },
                ...s.focusSessions,
              ],
            }));
            showToast(`Focus round finished — ${mins} min logged for "${selectedTask}".`);
          } else {
            showToast('Break finished — ready for the next round.');
          }
          return focusLengths[timerMode] * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning, timerMode, focusLengths, selectedTask]);

  const setTimerMode = (mode: TimerMode) => {
    setTimerRunning(false);
    setTimerModeState(mode);
    setSecondsLeft(focusLengths[mode] * 60);
  };

  const toggleTimer = () => setTimerRunning((r) => !r);
  const resetTimer = () => {
    setTimerRunning(false);
    setSecondsLeft(focusLengths[timerMode] * 60);
  };

  const adjustFocusLength = (kind: TimerMode, delta: number) => {
    setFocusLengths((prev) => {
      const min = kind === 'pomodoro' ? 5 : 1;
      const max = kind === 'pomodoro' ? 90 : 45;
      const nextVal = Math.max(min, Math.min(max, prev[kind] + delta));
      const updated = { ...prev, [kind]: nextVal };
      if (kind === timerMode && !timerRunning) {
        setSecondsLeft(nextVal * 60);
      }
      return updated;
    });
  };

  // Keyboard shortcuts
  useEffect(() => {
    let awaitingG = false;
    let gTimer: number | null = null;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((o) => !o);
        return;
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setShortcutsOpen(false);
        setNewModal(null);
        return;
      }
      if (isInput) return;

      if (awaitingG && e.key.toLowerCase() === 't') {
        awaitingG = false;
        navigate('/today');
        return;
      }
      if (e.key.toLowerCase() === 'g') {
        awaitingG = true;
        if (gTimer) window.clearTimeout(gTimer);
        gTimer = window.setTimeout(() => {
          awaitingG = false;
        }, 800);
        return;
      }
      if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setTimerRunning((r) => !r);
      } else if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setNewModal('goal');
      } else if (e.key === '[') {
        e.preventDefault();
        setSidebarRail((r) => !r);
      } else if (e.key === '?') {
        e.preventDefault();
        setShortcutsOpen((s) => !s);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const toggleSound = (id: SoundId) => {
    const next = soundEngine.play(id);
    setPlayingSound(next);
  };

  const setSoundVolume = (vol: number) => {
    setSoundVolumeState(vol);
    soundEngine.setVolume(vol);
  };

  const nextQuote = () =>
    setState((s) => ({ ...s, quoteIndex: (s.quoteIndex + 1) % QUOTES.length }));

  const toggleGoalDone = (id: string) =>
    setState((s) => ({
      ...s,
      dailyGoals: s.dailyGoals.map((g) =>
        g.id === id
          ? {
              ...g,
              done: !g.done,
              current: g.target ? (!g.done ? g.target : 0) : g.current,
            }
          : g
      ),
      weeklyGoals: s.weeklyGoals.map((g) =>
        g.id === id
          ? {
              ...g,
              done: !g.done,
              current: g.target ? (!g.done ? g.target : 0) : g.current,
            }
          : g
      ),
    }));

  const stepGoalProgress = (id: string, delta: number) =>
    setState((s) => {
      const updateList = (list: GoalItem[]) =>
        list.map((g) => {
          if (g.id !== id || !g.target) return g;
          const step = g.unit === 'km' ? 0.5 * delta : delta;
          const next = Math.max(0, Math.min(g.target, Math.round(((g.current ?? 0) + step) * 10) / 10));
          return { ...g, current: next, done: next >= g.target };
        });
      return {
        ...s,
        dailyGoals: updateList(s.dailyGoals),
        weeklyGoals: updateList(s.weeklyGoals),
      };
    });

  const deleteGoal = (id: string) =>
    setState((s) => ({
      ...s,
      dailyGoals: s.dailyGoals.filter((g) => g.id !== id),
      weeklyGoals: s.weeklyGoals.filter((g) => g.id !== id),
    }));

  const addGoal = (goal: Omit<GoalItem, 'id'>) => {
    const item: GoalItem = { ...goal, id: `g-${Date.now()}` };
    setState((s) => ({
      ...s,
      dailyGoals: goal.scope === 'daily' ? [...s.dailyGoals, item] : s.dailyGoals,
      weeklyGoals: goal.scope === 'weekly' ? [...s.weeklyGoals, item] : s.weeklyGoals,
    }));
    showToast(`Added "${goal.title}"`);
  };

  const addMilestone = (m: Omit<MilestoneItem, 'id'>) => {
    setState((s) => ({
      ...s,
      milestones: [...s.milestones, { ...m, id: `ms-${Date.now()}` }],
    }));
    showToast(`Added milestone "${m.title}"`);
  };

  const stepMilestone = (id: string, delta: number) =>
    setState((s) => ({
      ...s,
      milestones: s.milestones.map((m) =>
        m.id === id
          ? { ...m, current: Math.max(0, Math.min(m.target, m.current + delta)) }
          : m
      ),
    }));

  const deleteMilestone = (id: string) =>
    setState((s) => ({
      ...s,
      milestones: s.milestones.filter((m) => m.id !== id),
    }));

  const toggleHabitDay = (habitId: string, date: string) =>
    setState((s) => ({
      ...s,
      habits: s.habits.map((h) =>
        h.id === habitId
          ? { ...h, history: { ...h.history, [date]: !h.history[date] } }
          : h
      ),
    }));

  const addHabit = (name: string, icon: HabitItem['icon'] = 'sparkles') => {
    const newH: HabitItem = {
      id: `hb-${Date.now()}`,
      name,
      icon,
      history: {},
      bestStreak: 0,
    };
    setState((s) => ({ ...s, habits: [...s.habits, newH] }));
    showToast(`Added habit "${name}"`);
  };

  const deleteHabit = (habitId: string) => {
    setState((s) => ({ ...s, habits: s.habits.filter((h) => h.id !== habitId) }));
    showToast('Habit removed');
  };

  const addPlannerBlock = (block: Omit<PlannerBlock, 'id'>) => {
    setState((s) => ({
      ...s,
      blocks: [...s.blocks, { ...block, id: `bl-${Date.now()}` }],
    }));
    showToast(`Planned "${block.title}"`);
  };

  const updatePlannerBlock = (id: string, patch: Partial<PlannerBlock>) =>
    setState((s) => ({
      ...s,
      blocks: s.blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));

  const deletePlannerBlock = (id: string) =>
    setState((s) => ({
      ...s,
      blocks: s.blocks.filter((b) => b.id !== id),
    }));

  const addWaterGlass = (delta: number) =>
    setState((s) => ({
      ...s,
      waterDays: s.waterDays.map((wd) =>
        wd.date === DEMO_TODAY
          ? { ...wd, glasses: Math.max(0, Math.min(16, wd.glasses + delta)) }
          : wd
      ),
    }));

  const setWaterCount = (glasses: number) =>
    setState((s) => ({
      ...s,
      waterDays: s.waterDays.map((wd) =>
        wd.date === DEMO_TODAY ? { ...wd, glasses } : wd
      ),
    }));

  const adjustWaterGoal = (delta: number) =>
    setState((s) => ({
      ...s,
      waterGoal: Math.max(4, Math.min(16, s.waterGoal + delta)),
    }));

  const saveSleepLog = (hours: number, bed: string, woke: string, rested: MoodLevel) => {
    setState((s) => {
      const rest = s.sleepLogs.filter((l) => l.date !== DEMO_TODAY);
      return {
        ...s,
        sleepLogs: [{ date: DEMO_TODAY, hours, bed, woke, rested }, ...rest],
      };
    });
    showToast('Sleep saved');
  };

  const logMood = (level: MoodLevel, note: string) => {
    setState((s) => {
      const rest = s.moodLogs.filter((m) => m.date !== DEMO_TODAY);
      return {
        ...s,
        moodLogs: [{ date: DEMO_TODAY, level, note: note.trim() || undefined }, ...rest],
      };
    });
    showToast('Mood logged');
  };

  const addJournalEntry = (
    entry: Omit<JournalEntry, 'id' | 'date' | 'dateLabel' | 'timeLabel'>
  ) => {
    const id = `j-${Date.now()}`;
    const newItem: JournalEntry = {
      ...entry,
      id,
      date: DEMO_TODAY,
      dateLabel: 'Tue 24 Nov',
      timeLabel: 'Today, 06:45',
    };
    setState((s) => ({ ...s, journalEntries: [newItem, ...s.journalEntries] }));
    showToast('Journal entry saved');
    return id;
  };

  const updateJournalEntry = (id: string, patch: Partial<JournalEntry>) => {
    setState((s) => ({
      ...s,
      journalEntries: s.journalEntries.map((j) => (j.id === id ? { ...j, ...patch } : j)),
    }));
    showToast('Entry updated');
  };

  const deleteJournalEntry = (id: string) => {
    setState((s) => ({
      ...s,
      journalEntries: s.journalEntries.filter((j) => j.id !== id),
    }));
    showToast('Entry deleted');
  };

  const addGratitude = (text: string) => {
    if (!text.trim()) return;
    setState((s) => ({
      ...s,
      gratitudeItems: [
        {
          id: `gr-${Date.now()}`,
          date: DEMO_TODAY,
          dateLabel: 'TODAY',
          timeLabel: 'Just now',
          text: text.trim(),
        },
        ...s.gratitudeItems,
      ],
    }));
  };

  const deleteGratitude = (id: string) =>
    setState((s) => ({
      ...s,
      gratitudeItems: s.gratitudeItems.filter((g) => g.id !== id),
    }));

  const markAllNotificationsRead = () =>
    setState((s) => ({
      ...s,
      notifications: s.notifications.map((n) => ({ ...n, unread: false })),
    }));

  const markNotificationRead = (id: string) =>
    setState((s) => ({
      ...s,
      notifications: s.notifications.map((n) => (n.id === id ? { ...n, unread: false } : n)),
    }));

  const updateProfile = (profile: ProfileSettings) => {
    setState((s) => ({ ...s, profile }));
    showToast('Profile saved');
  };

  const updateAppearance = (patch: Partial<AppearanceSettings>) =>
    setState((s) => {
      let next = { ...s.appearance, ...patch };
      if (patch.palette && PALETTES[patch.palette]) {
        const pal = PALETTES[patch.palette];
        next = { ...next, primary: pal.primary, secondary: pal.secondary, tint: pal.tint };
      }
      return { ...s, appearance: next };
    });

  const resetAppearance = () => {
    setState((s) => ({ ...s, appearance: INITIAL_STATE.appearance }));
    showToast('Appearance reset to defaults');
  };

  const setTheme = (t: AppearanceSettings['theme']) => updateAppearance({ theme: t });

  const updateReminders = (patch: Partial<ReminderSettings>) =>
    setState((s) => ({ ...s, reminders: { ...s.reminders, ...patch } }));

  const sendContactMessage = (topic: string, message: string) => {
    setState((s) => ({
      ...s,
      contactMessages: [
        {
          id: `cm-${Date.now()}`,
          topic,
          message,
          createdAt: 'Just now',
          status: 'Received',
        },
        ...s.contactMessages,
      ],
    }));
    showToast('Message sent — we’ll reply soon.');
  };

  const resetDemoData = () => {
    setState((s) => ({
      ...INITIAL_STATE,
      appearance: s.appearance,
    }));
    showToast('Demo data restored');
  };

  const exportSessionsCsv = () => {
    const rows = ['Date,Time,Task,Area,Duration (min)'];
    state.focusSessions.forEach((f) => {
      rows.push(`${f.date},${f.time},"${f.task.replace(/"/g, '""')}",${f.area},${f.durationMinutes}`);
    });
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'crestly-focus-sessions.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported focus sessions CSV');
  };

  const exportAllJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'crestly-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported full backup JSON');
  };

  const value: CrestlyContextValue = {
    state,
    route,
    navigate,
    sidebarRail,
    toggleSidebarRail: () => setSidebarRail((r) => !r),
    resolvedTheme,
    setTheme,
    timerMode,
    setTimerMode,
    timerRunning,
    toggleTimer,
    resetTimer,
    secondsLeft,
    roundNumber,
    focusMinutesToday,
    roundsFinishedToday,
    selectedTask,
    setSelectedTask,
    focusLengths,
    adjustFocusLength,
    playingSound,
    toggleSound,
    soundVolume,
    setSoundVolume,
    searchOpen,
    setSearchOpen,
    shortcutsOpen,
    setShortcutsOpen,
    newModal,
    setNewModal,
    toast,
    showToast,
    nextQuote,
    toggleGoalDone,
    stepGoalProgress,
    deleteGoal,
    addGoal,
    addMilestone,
    stepMilestone,
    deleteMilestone,
    toggleHabitDay,
    addHabit,
    deleteHabit,
    addPlannerBlock,
    updatePlannerBlock,
    deletePlannerBlock,
    addWaterGlass,
    setWaterCount,
    adjustWaterGoal,
    saveSleepLog,
    logMood,
    addJournalEntry,
    updateJournalEntry,
    deleteJournalEntry,
    addGratitude,
    deleteGratitude,
    markAllNotificationsRead,
    markNotificationRead,
    updateProfile,
    updateAppearance,
    resetAppearance,
    updateReminders,
    sendContactMessage,
    resetDemoData,
    exportSessionsCsv,
    exportAllJson,
  };

  return <CrestlyContext.Provider value={value}>{children}</CrestlyContext.Provider>;
};

export function useCrestly(): CrestlyContextValue {
  const ctx = useContext(CrestlyContext);
  if (!ctx) throw new Error('useCrestly must be used inside CrestlyProvider');
  return ctx;
}
