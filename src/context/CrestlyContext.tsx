import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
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
import { buildInitialState, PALETTES, QUOTES } from '../data/seedData';
import { SoundId, soundEngine } from '../audio/soundscapes';
import { listCustomTracks, removeCustomTrack, saveCustomTrack } from '../audio/customTracks';
import { formatShortDay, formatTime24, getTodayIso } from '../utils/date';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export interface CustomTrackView {
  id: string;
  title: string;
  url: string;
}

export interface YoutubeTrack {
  id: string;
  videoId: string;
  title: string;
  subtitle: string;
  thumb: string;
  builtin?: boolean;
}

const YT_STORAGE_KEY = 'studyra-yt-tracks-v1';

const BUILTIN_YT_TRACKS: YoutubeTrack[] = [
  {
    id: 'yt-snowfall',
    videoId: 'LlN8MPS7KQs',
    title: 'Snowfall',
    subtitle: 'øneheart x reidenshi',
    thumb: 'https://i.ytimg.com/vi/LlN8MPS7KQs/hqdefault.jpg',
    builtin: true,
  },
  {
    id: 'yt-experience',
    videoId: 'eUDVUZZyA0M',
    title: 'Experience',
    subtitle: 'Ludovico Einaudi',
    thumb: 'https://i.ytimg.com/vi/eUDVUZZyA0M/hqdefault.jpg',
    builtin: true,
  },
];

function extractYoutubeVideoId(raw: string): string | null {
  const input = raw.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(input)) return input;
  try {
    const u = new URL(input);
    if (u.hostname.includes('youtu.be')) {
      const id = u.pathname.replace(/^\//, '').split('/')[0];
      return id && id.length >= 6 ? id : null;
    }
    if (u.searchParams.get('v')) return u.searchParams.get('v');
    const match = u.pathname.match(/\/(embed|shorts|live)\/([^/?]+)/);
    return match ? match[2] : null;
  } catch {
    return null;
  }
}

const STORAGE_KEY = 'studyra-state-v3';
const LEGACY_STORAGE_KEY = 'studyra-state-v2';
const ACTIVE_USER_KEY = 'studyra_active_user_v1';
const DEMO_EMAIL = 'vaibhav@studyra.app';

function getAccountStorageKey(email?: string): string {
  const clean = (email || '').trim().toLowerCase();
  if (!clean || clean === DEMO_EMAIL) return STORAGE_KEY;
  return `studyra-state-user:${clean}`;
}

function getInitialActiveKey(): string {
  try {
    return getAccountStorageKey(localStorage.getItem(ACTIVE_USER_KEY) || '');
  } catch {
    return STORAGE_KEY;
  }
}

export type NewModalKind = null | 'goal' | 'habit' | 'block' | 'entry';

interface CrestlyContextValue {
  state: CrestlyState;
  now: Date;
  todayIso: string;
  plannerDate: string;
  setPlannerDate: (d: string) => void;
  route: string;
  navigate: (path: string) => void;
  sidebarRail: boolean;
  toggleSidebarRail: () => void;
  resolvedTheme: 'dark' | 'light';
  setTheme: (t: AppearanceSettings['theme'], originEl?: HTMLElement | null) => void;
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
  customTracks: CustomTrackView[];
  addCustomTrack: (file: File) => Promise<void>;
  deleteCustomTrack: (id: string) => Promise<void>;
  youtubeTracks: YoutubeTrack[];
  playingYoutube: YoutubeTrack | null;
  addYoutubeTrack: (url: string) => Promise<void>;
  deleteYoutubeTrack: (id: string) => void;
  // Global modals
  searchOpen: boolean;
  setSearchOpen: (v: boolean) => void;
  shortcutsOpen: boolean;
  setShortcutsOpen: (v: boolean) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (v: boolean) => void;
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
  isAuthenticated: boolean;
  loginWithDemo: () => void;
  loginWithCredentials: (opts: {
    mode: 'signin' | 'signup';
    name?: string;
    email: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  loginWithProvider: (opts: {
    provider: 'Google' | 'GitHub' | 'LinkedIn';
    name: string;
    email: string;
  }) => void;
  startOAuthLogin: (provider: 'Google' | 'GitHub' | 'LinkedIn') => Promise<{ ok: boolean; error?: string }>;
  requestPasswordReset: (email: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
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

function normalizeHex(hex: string): string | null {
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(clean)) return null;
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  return `#${full.toLowerCase()}`;
}

function loadStateForKey(
  storageKey: string,
  profileOverride?: Partial<ProfileSettings>
): CrestlyState {
  const fresh = buildInitialState(getTodayIso());
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        ...fresh,
        ...parsed,
        profile: { ...fresh.profile, ...(parsed.profile || {}), ...(profileOverride || {}) },
        appearance: { ...fresh.appearance, ...(parsed.appearance || {}) },
        reminders: { ...fresh.reminders, ...(parsed.reminders || {}) },
      };
    }
    if (storageKey === STORAGE_KEY) {
      const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacy) {
        const parsed = JSON.parse(legacy);
        return {
          ...fresh,
          profile: { ...fresh.profile, ...(parsed.profile || {}), ...(profileOverride || {}) },
          appearance: { ...fresh.appearance, ...(parsed.appearance || {}) },
          reminders: { ...fresh.reminders, ...(parsed.reminders || {}) },
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return {
    ...fresh,
    profile: { ...fresh.profile, ...(profileOverride || {}) },
  };
}

function loadInitialState(): CrestlyState {
  return loadStateForKey(getInitialActiveKey());
}

export const CrestlyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [now, setNow] = useState<Date>(() => new Date());
  useEffect(() => {
    const tick = () => setNow(new Date());
    const id = window.setInterval(tick, 15000);
    const onVis = () => {
      if (document.visibilityState === 'visible') tick();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  const todayIso = useMemo(() => getTodayIso(now), [now]);
  const [plannerDate, setPlannerDate] = useState<string>(() => getTodayIso());

  const [state, setState] = useState<CrestlyState>(loadInitialState);
  const activeKeyRef = useRef<string>(getInitialActiveKey());

  const [route, setRoute] = useState<string>(() => normalizePath(window.location.pathname));
  const [sidebarRail, setSidebarRail] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return localStorage.getItem('studyra_auth_v1') === '1';
    } catch {
      return false;
    }
  });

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
  const [customTracks, setCustomTracks] = useState<CustomTrackView[]>([]);
  const [userYoutubeTracks, setUserYoutubeTracks] = useState<YoutubeTrack[]>(() => {
    try {
      const saved = localStorage.getItem(YT_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as YoutubeTrack[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(YT_STORAGE_KEY, JSON.stringify(userYoutubeTracks));
    } catch {
      // ignore
    }
  }, [userYoutubeTracks]);

  const youtubeTracks = useMemo(
    () => [...BUILTIN_YT_TRACKS, ...userYoutubeTracks],
    [userYoutubeTracks]
  );

  const playingYoutube = useMemo(
    () => youtubeTracks.find((t) => t.id === playingSound) ?? null,
    [youtubeTracks, playingSound]
  );

  useEffect(() => {
    let mounted = true;
    listCustomTracks().then((rows) => {
      if (!mounted) return;
      setCustomTracks(
        rows.map((r) => ({ id: r.id, title: r.title, url: URL.createObjectURL(r.blob) }))
      );
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Overlays
  const [searchOpen, setSearchOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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

  // Persist state strictly under the active user's account key
  useEffect(() => {
    try {
      localStorage.setItem(activeKeyRef.current, JSON.stringify(state));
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
    if (!isAuthenticated || route === '/login') {
      document.title = 'Sign in — Studyra';
      return;
    }
    const segs = route.split('/').filter(Boolean);
    const labelMap: Record<string, string> = {
      login: 'Sign in',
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
  }, [route, isAuthenticated]);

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
    const primary = normalizeHex(ap.primary) ?? '#3f9f5f';
    const secondary = normalizeHex(ap.secondary) ?? '#3a93c6';
    const tint = normalizeHex(ap.tint) ?? '#e9edea';

    root.style.setProperty('--accent', primary);
    root.style.setProperty('--accent-hi', lightenHex(primary, 15));
    root.style.setProperty('--accent-soft', hexToRgba(primary, resolvedTheme === 'dark' ? 0.2 : 0.18));
    root.style.setProperty('--accent-text', resolvedTheme === 'dark' ? lightenHex(primary, 40) : primary);
    root.style.setProperty('--accent-2', secondary);
    root.style.setProperty('--accent-2-soft', hexToRgba(secondary, 0.2));
    root.style.setProperty('--accent-2-text', resolvedTheme === 'dark' ? lightenHex(secondary, 45) : secondary);
    root.style.setProperty('--tint', tint);
    if (ap.style !== 'solid') {
      root.style.setProperty(
        '--glass',
        resolvedTheme === 'dark'
          ? `color-mix(in srgb, rgba(22, 31, 27, 0.46) 88%, ${hexToRgba(tint, 0.46)} 12%)`
          : `color-mix(in srgb, rgba(245, 247, 245, 0.7) 85%, ${hexToRgba(tint, 0.7)} 15%)`
      );
    } else {
      root.style.setProperty('--glass', 'var(--solid)');
    }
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
            const liveNow = new Date();
            setState((s) => ({
              ...s,
              focusSessions: [
                {
                  id: `fs-${Date.now()}`,
                  task: selectedTask,
                  area: 'work',
                  date: getTodayIso(liveNow),
                  time: formatTime24(liveNow),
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
    const yt = youtubeTracks.find((t) => t.id === id);
    if (yt) {
      soundEngine.stop();
      setPlayingSound((prev) => (prev === id ? null : id));
      return;
    }
    const custom = customTracks.find((t) => t.id === id);
    const next = custom ? soundEngine.playCustom(id, custom.url) : soundEngine.play(id);
    setPlayingSound(next);
  };

  const addCustomTrack = async (file: File) => {
    const id = `custom-${Date.now()}`;
    const title = file.name.replace(/\.[^.]+$/, '') || 'Custom audio';
    await saveCustomTrack({ id, title, blob: file, createdAt: Date.now() });
    const url = URL.createObjectURL(file);
    setCustomTracks((prev) => [...prev, { id, title, url }]);
    const next = soundEngine.playCustom(id, url);
    setPlayingSound(next);
    showToast(`Added "${title}"`);
  };

  const deleteCustomTrack = async (id: string) => {
    if (playingSound === id) {
      soundEngine.stop();
      setPlayingSound(null);
    }
    const target = customTracks.find((t) => t.id === id);
    if (target) URL.revokeObjectURL(target.url);
    await removeCustomTrack(id);
    setCustomTracks((prev) => prev.filter((t) => t.id !== id));
    showToast('Removed audio track');
  };

  const addYoutubeTrack = async (url: string) => {
    const videoId = extractYoutubeVideoId(url);
    if (!videoId) {
      showToast('Paste a valid YouTube link');
      return;
    }
    const existing = youtubeTracks.find((t) => t.videoId === videoId);
    if (existing) {
      soundEngine.stop();
      setPlayingSound(existing.id);
      showToast(`Playing "${existing.title}"`);
      return;
    }
    let title = 'YouTube focus audio';
    let subtitle = 'YouTube';
    try {
      const res = await fetch(
        `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}&format=json`
      );
      if (res.ok) {
        const data = await res.json();
        if (data?.title) title = String(data.title);
        if (data?.author_name) subtitle = String(data.author_name);
      }
    } catch {
      // fallback to default title
    }
    const track: YoutubeTrack = {
      id: `yt-${Date.now()}`,
      videoId,
      title,
      subtitle,
      thumb: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    };
    setUserYoutubeTracks((prev) => [...prev, track]);
    soundEngine.stop();
    setPlayingSound(track.id);
    showToast(`Added "${title}"`);
  };

  const deleteYoutubeTrack = (id: string) => {
    if (playingSound === id) setPlayingSound(null);
    setUserYoutubeTracks((prev) => prev.filter((t) => t.id !== id));
    showToast('Removed YouTube audio');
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
    setState((s) => {
      const exists = s.waterDays.some((wd) => wd.date === todayIso);
      const nextDays = exists
        ? s.waterDays.map((wd) =>
            wd.date === todayIso
              ? { ...wd, glasses: Math.max(0, Math.min(16, wd.glasses + delta)) }
              : wd
          )
        : [{ date: todayIso, glasses: Math.max(0, Math.min(16, delta)) }, ...s.waterDays];
      return { ...s, waterDays: nextDays };
    });

  const setWaterCount = (glasses: number) =>
    setState((s) => {
      const exists = s.waterDays.some((wd) => wd.date === todayIso);
      const nextDays = exists
        ? s.waterDays.map((wd) => (wd.date === todayIso ? { ...wd, glasses } : wd))
        : [{ date: todayIso, glasses }, ...s.waterDays];
      return { ...s, waterDays: nextDays };
    });

  const adjustWaterGoal = (delta: number) =>
    setState((s) => ({
      ...s,
      waterGoal: Math.max(4, Math.min(16, s.waterGoal + delta)),
    }));

  const saveSleepLog = (hours: number, bed: string, woke: string, rested: MoodLevel) => {
    setState((s) => {
      const rest = s.sleepLogs.filter((l) => l.date !== todayIso);
      return {
        ...s,
        sleepLogs: [{ date: todayIso, hours, bed, woke, rested }, ...rest],
      };
    });
    showToast('Sleep saved');
  };

  const logMood = (level: MoodLevel, note: string) => {
    setState((s) => {
      const rest = s.moodLogs.filter((m) => m.date !== todayIso);
      return {
        ...s,
        moodLogs: [{ date: todayIso, level, note: note.trim() || undefined }, ...rest],
      };
    });
    showToast('Mood logged');
  };

  const addJournalEntry = (
    entry: Omit<JournalEntry, 'id' | 'date' | 'dateLabel' | 'timeLabel'>
  ) => {
    const id = `j-${Date.now()}`;
    const liveNow = new Date();
    const dIso = getTodayIso(liveNow);
    const newItem: JournalEntry = {
      ...entry,
      id,
      date: dIso,
      dateLabel: formatShortDay(dIso).label,
      timeLabel: `Today, ${formatTime24(liveNow)}`,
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
          date: todayIso,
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
    const defaults = buildInitialState(todayIso).appearance;
    setState((s) => ({ ...s, appearance: defaults }));
    showToast('Appearance reset to defaults');
  };

  const setTheme = (t: AppearanceSettings['theme'], originEl?: HTMLElement | null) => {
    const nextResolved = t === 'system' ? (systemDark ? 'dark' : 'light') : t;
    const isCalm =
      state.appearance.motion === 'calm' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> };
    };
    if (resolvedTheme === nextResolved || !doc.startViewTransition || isCalm) {
      updateAppearance({ theme: t });
      return;
    }
    const rect = originEl?.getBoundingClientRect();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 40;
    const y = rect ? rect.top + rect.height / 2 : 40;
    const maxR = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );
    const vt = doc.startViewTransition(() => {
      flushSync(() => updateAppearance({ theme: t }));
    });
    vt.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${maxR}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 450,
            easing: 'cubic-bezier(0.65, 0, 0.35, 1)',
            pseudoElement: '::view-transition-new(root)',
          }
        );
      })
      .catch(() => {});
  };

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
      ...buildInitialState(getTodayIso()),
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
    a.download = 'studyra-focus-sessions.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported focus sessions CSV');
  };

  const exportAllJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'studyra-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported full backup JSON');
  };

  const persistAuth = (authed: boolean) => {
    setIsAuthenticated(authed);
    try {
      if (authed) {
        localStorage.setItem('studyra_auth_v1', '1');
      } else {
        localStorage.removeItem('studyra_auth_v1');
      }
    } catch {
      // ignore storage errors
    }
  };

  const activateUserWorkspace = (email: string, profileOverride?: Partial<ProfileSettings>) => {
    const cleanEmail = email.trim().toLowerCase() || DEMO_EMAIL;
    const nextKey = getAccountStorageKey(cleanEmail);
    activeKeyRef.current = nextKey;
    try {
      localStorage.setItem(ACTIVE_USER_KEY, cleanEmail);
    } catch {
      // ignore storage errors
    }
    setState(loadStateForKey(nextKey, profileOverride));
  };

  const loginWithDemo = () => {
    activateUserWorkspace(DEMO_EMAIL, {
      name: 'Vaibhav Tevatia',
      email: DEMO_EMAIL,
    });
    persistAuth(true);
    navigate('/today');
    showToast('Welcome back, Vaibhav');
  };

  useEffect(() => {
    if (!supabase) return;

    const applySession = (session: { user?: { email?: string; user_metadata?: Record<string, unknown> } } | null) => {
      const user = session?.user;
      if (!user?.email) return;
      const cleanEmail = user.email.trim().toLowerCase();
      const meta = user.user_metadata || {};
      const displayName =
        (typeof meta.full_name === 'string' && meta.full_name.trim()) ||
        (typeof meta.name === 'string' && meta.name.trim()) ||
        cleanEmail
          .split('@')[0]
          .replace(/[._-]+/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase());

      activateUserWorkspace(cleanEmail, {
        name: displayName,
        email: cleanEmail,
      });
      persistAuth(true);
      if (normalizePath(window.location.pathname) === '/login') {
        navigate('/today');
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      applySession(data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        applySession(session);
      } else if (event === 'SIGNED_OUT') {
        persistAuth(false);
        navigate('/login');
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const loginWithCredentials = async (opts: {
    mode: 'signin' | 'signup';
    name?: string;
    email: string;
    password: string;
  }): Promise<{ ok: boolean; error?: string }> => {
    const cleanEmail = opts.email.trim().toLowerCase();

    if (isSupabaseConfigured && supabase) {
      if (opts.mode === 'signup') {
        const displayName = (opts.name || '').trim() || cleanEmail.split('@')[0];
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password: opts.password,
          options: {
            data: { full_name: displayName },
            emailRedirectTo: `${window.location.origin}/today`,
          },
        });
        if (error) return { ok: false, error: error.message };
        if (!data.session) {
          showToast('Check your email to confirm your account');
          return { ok: true };
        }
        activateUserWorkspace(cleanEmail, { name: displayName, email: cleanEmail });
        persistAuth(true);
        navigate('/today');
        showToast(`Account created · Welcome, ${displayName}`);
        return { ok: true };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: opts.password,
      });
      if (error) return { ok: false, error: error.message };
      const meta = data.user?.user_metadata || {};
      const displayName =
        (typeof meta.full_name === 'string' && meta.full_name.trim()) ||
        (typeof meta.name === 'string' && meta.name.trim()) ||
        cleanEmail.split('@')[0];
      activateUserWorkspace(cleanEmail, { name: displayName, email: cleanEmail });
      persistAuth(true);
      navigate('/today');
      showToast(`Welcome back, ${displayName}`);
      return { ok: true };
    }

    const ACCOUNTS_KEY = 'studyra_accounts_v1';
    type StoredAccount = { name: string; email: string; password: string };
    let accounts: StoredAccount[] = [];
    try {
      const raw = localStorage.getItem(ACCOUNTS_KEY);
      if (raw) accounts = JSON.parse(raw);
    } catch {
      accounts = [];
    }

    if (opts.mode === 'signup') {
      const existing = accounts.find((a) => a.email === cleanEmail);
      if (existing) {
        return { ok: false, error: 'An account with this email already exists. Please sign in.' };
      }
      const displayName = (opts.name || '').trim() || cleanEmail.split('@')[0];
      accounts.push({ name: displayName, email: cleanEmail, password: opts.password });
      try {
        localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
      } catch {
        // ignore storage errors
      }
      activateUserWorkspace(cleanEmail, { name: displayName, email: cleanEmail });
      persistAuth(true);
      navigate('/today');
      showToast(`Account created · Welcome, ${displayName}`);
      return { ok: true };
    }

    const matched = accounts.find((a) => a.email === cleanEmail);
    if (matched && matched.password !== opts.password) {
      return { ok: false, error: 'Incorrect password for this account.' };
    }

    const inferredName =
      matched?.name ||
      (cleanEmail.includes('@')
        ? cleanEmail
            .split('@')[0]
            .replace(/[._-]+/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase())
        : cleanEmail) ||
      state.profile.name;

    activateUserWorkspace(cleanEmail, {
      name: inferredName,
      email: cleanEmail.includes('@') ? cleanEmail : undefined,
    });
    persistAuth(true);
    navigate('/today');
    showToast(`Welcome back, ${inferredName}`);
    return { ok: true };
  };

  const loginWithProvider = (opts: {
    provider: 'Google' | 'GitHub' | 'LinkedIn';
    name: string;
    email: string;
  }) => {
    const displayName = opts.name.trim() || 'Vaibhav Tevatia';
    const displayEmail = opts.email.trim().toLowerCase() || DEMO_EMAIL;
    activateUserWorkspace(displayEmail, {
      name: displayName,
      email: displayEmail,
    });
    persistAuth(true);
    navigate('/today');
    showToast(`Signed in with ${opts.provider} as ${displayName}`);
  };

  const startOAuthLogin = async (
    provider: 'Google' | 'GitHub' | 'LinkedIn'
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!isSupabaseConfigured || !supabase) {
      return { ok: false, error: 'OAuth is not configured yet.' };
    }
    const providerMap = {
      Google: 'google',
      GitHub: 'github',
      LinkedIn: 'linkedin_oidc',
    } as const;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: providerMap[provider],
      options: {
        redirectTo: `${window.location.origin}/today`,
        queryParams: provider === 'Google' ? { prompt: 'select_account' } : undefined,
      },
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  };

  const requestPasswordReset = async (email: string): Promise<{ ok: boolean; error?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    if (!isSupabaseConfigured || !supabase) {
      showToast('Use Demo login as Vaibhav or any social login to enter');
      return { ok: true };
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { ok: false, error: 'Enter your email address above first.' };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
      redirectTo: `${window.location.origin}/login`,
    });
    if (error) return { ok: false, error: error.message };
    showToast('Password reset link sent to your email');
    return { ok: true };
  };

  const logout = () => {
    if (isSupabaseConfigured && supabase) {
      void supabase.auth.signOut();
    }
    persistAuth(false);
    navigate('/login');
    showToast('Signed out');
  };

  const value: CrestlyContextValue = {
    state,
    now,
    todayIso,
    plannerDate,
    setPlannerDate,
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
    customTracks,
    addCustomTrack,
    deleteCustomTrack,
    youtubeTracks,
    playingYoutube,
    addYoutubeTrack,
    deleteYoutubeTrack,
    searchOpen,
    setSearchOpen,
    shortcutsOpen,
    setShortcutsOpen,
    mobileMenuOpen,
    setMobileMenuOpen,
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
    isAuthenticated,
    loginWithDemo,
    loginWithCredentials,
    loginWithProvider,
    startOAuthLogin,
    requestPasswordReset,
    logout,
  };

  return <CrestlyContext.Provider value={value}>{children}</CrestlyContext.Provider>;
};

export function useCrestly(): CrestlyContextValue {
  const ctx = useContext(CrestlyContext);
  if (!ctx) throw new Error('useCrestly must be used inside CrestlyProvider');
  return ctx;
}
