import { Area, CrestlyState, MoodLevel, PaletteName } from '../types/crestly';
import { addDays, formatDueDate, formatShortDay, getTodayIso } from '../utils/date';

export const AREA_META: Record<Area, { label: string; color: string }> = {
  work: { label: 'Work', color: '#7594e3' },
  health: { label: 'Health', color: '#66c289' },
  mind: { label: 'Mind', color: '#d4a259' },
  learning: { label: 'Learning', color: '#59b5c9' },
  home: { label: 'Home', color: '#d98d73' },
};

export const MOOD_LABELS: Record<MoodLevel, string> = {
  1: 'Low',
  2: 'Meh',
  3: 'Okay',
  4: 'Good',
  5: 'Great',
};

export const PALETTES: Record<
  PaletteName,
  { primary: string; secondary: string; tint: string }
> = {
  Pine: { primary: '#3f9f5f', secondary: '#3a93c6', tint: '#e9edea' },
  Fjord: { primary: '#2f9e8f', secondary: '#c97a30', tint: '#e8eef2' },
  Alpenglow: { primary: '#c97a30', secondary: '#4f9478', tint: '#f0ebe8' },
  Glacier: { primary: '#4a8fd6', secondary: '#5a9a78', tint: '#e7eff2' },
  Clay: { primary: '#d4704a', secondary: '#2f9e8f', tint: '#efeae7' },
};

export const QUOTES = [
  {
    text: 'What you do every day matters more than what you do once in a while.',
    author: 'Gretchen Rubin',
  },
  {
    text: 'How we spend our days is, of course, how we spend our lives.',
    author: 'Annie Dillard',
  },
  {
    text: 'Simplicity is about subtracting the obvious and adding the meaningful.',
    author: 'John Maeda',
  },
  {
    text: 'Almost everything will work again if you unplug it for a few minutes, including you.',
    author: 'Anne Lamott',
  },
  {
    text: 'Small daily improvements over time lead to stunning results.',
    author: 'Robin Sharma',
  },
  {
    text: 'Do less, then obsess.',
    author: 'Morten Hansen',
  },
  {
    text: 'Calm mind brings inner strength and self-confidence.',
    author: 'Dalai Lama',
  },
];

export const FOCUS_TASKS = [
  'Onboarding screens',
  'Budget review',
  'Inbox zero',
  'Portfolio case study',
  'Design system tokens',
  'Client deck edits',
  'DSA & system design notes',
  'Weekly review & planning',
  'Typography pass',
  'Deep work: research',
  'Accessibility audit',
  'Morning routine',
  'Read 20 pages',
  'Prototype micro-interactions',
  'Documentation cleanup',
  'Newsletter draft',
  'Code review',
  'Reflection notes',
];

function buildHabitHistory(todayIso: string, streakDays: number, pattern: number[]): Record<string, boolean> {
  const map: Record<string, boolean> = {};
  for (let i = 0; i < 84; i++) {
    const dt = addDays(todayIso, -i);
    if (i === 0) {
      map[dt] = streakDays >= 42 || streakDays === 12; // Meditation & Reading done today (2 of 6)
    } else if (i <= streakDays) {
      map[dt] = true;
    } else {
      map[dt] = pattern[i % pattern.length] === 1;
    }
  }
  return map;
}

function buildWaterDays(todayIso: string) {
  const counts = [2, 5, 6, 4, 8, 7, 5, 8, 6, 5, 8, 4, 7, 6];
  return counts.map((glasses, idx) => ({
    date: addDays(todayIso, -idx),
    glasses,
  }));
}

function buildSleepLogs(todayIso: string) {
  const hoursArr = [7.4, 7.1, 7.6, 6.8, 7.8, 7.2, 7.5, 8.1, 6.6, 7.3, 7.7, 6.9, 7.4, 7.0, 7.9, 6.7, 7.5, 7.2, 7.8, 6.5, 7.3, 7.6, 7.1, 6.9, 7.4, 7.2, 7.6, 6.8, 7.1, 7.5];
  const restedArr: MoodLevel[] = [4, 4, 4, 3, 5, 4, 4, 5, 3, 4, 4, 3, 4, 4, 5, 3, 4, 4, 5, 3, 4, 4, 4, 3, 4, 4, 4, 3, 4, 4];
  return hoursArr.map((hours, idx) => ({
    date: addDays(todayIso, -idx),
    hours,
    bed: idx === 0 ? '23:05' : idx % 2 === 0 ? '23:10' : '22:55',
    woke: idx === 0 ? '06:29' : idx % 2 === 0 ? '06:30' : '06:25',
    rested: restedArr[idx],
  }));
}

function buildMoodLogs(todayIso: string) {
  const levels: MoodLevel[] = [4, 3, 4, 4, 3, 4, 5, 3, 4, 3, 4, 2, 4, 5, 3, 4, 3, 3, 4, 4, 3, 4, 3, 2, 4, 3, 3, 4, 3];
  const notes: Record<number, string> = {
    2: 'Lovely dinner with friends',
    3: 'Great run by the river',
    5: 'Calm, cosy evening',
    6: 'Workshop went really smoothly',
    11: 'Too many meetings back to back',
  };
  return levels.map((level, idx) => ({
    date: addDays(todayIso, -(idx + 1)),
    level,
    note: notes[idx + 1],
  }));
}

function buildFocusSessions(todayIso: string) {
  const sample: Array<{ daysAgo: number; time: string; task: string; area: Area; durationMinutes: number }> = [
    { daysAgo: 1, time: '10:24', task: 'Budget review', area: 'home', durationMinutes: 50 },
    { daysAgo: 1, time: '09:06', task: 'Inbox zero', area: 'work', durationMinutes: 25 },
    { daysAgo: 1, time: '08:12', task: 'Onboarding screens', area: 'work', durationMinutes: 50 },
    { daysAgo: 2, time: '16:15', task: 'DSA & system design notes', area: 'learning', durationMinutes: 25 },
    { daysAgo: 2, time: '10:40', task: 'Portfolio case study', area: 'work', durationMinutes: 50 },
    { daysAgo: 3, time: '14:20', task: 'Design system tokens', area: 'work', durationMinutes: 50 },
    { daysAgo: 4, time: '11:00', task: 'Client deck edits', area: 'work', durationMinutes: 25 },
    { daysAgo: 5, time: '09:30', task: 'DSA & system design notes', area: 'learning', durationMinutes: 50 },
    { daysAgo: 5, time: '15:10', task: 'Prototype micro-interactions', area: 'work', durationMinutes: 50 },
    { daysAgo: 6, time: '10:05', task: 'Documentation cleanup', area: 'home', durationMinutes: 25 },
    { daysAgo: 11, time: '11:30', task: 'Deep work: research', area: 'work', durationMinutes: 50 },
    { daysAgo: 11, time: '14:00', task: 'Typography pass', area: 'work', durationMinutes: 50 },
    { daysAgo: 12, time: '08:30', task: 'Onboarding screens', area: 'work', durationMinutes: 50 },
    { daysAgo: 12, time: '09:45', task: 'Accessibility audit', area: 'work', durationMinutes: 50 },
    { daysAgo: 12, time: '14:15', task: 'DSA & system design notes', area: 'learning', durationMinutes: 25 },
  ];
  const tasksPool: Array<{ task: string; area: Area; dur: number }> = [
    { task: 'Onboarding screens', area: 'work', dur: 50 },
    { task: 'Design system tokens', area: 'work', dur: 25 },
    { task: 'DSA & system design notes', area: 'learning', dur: 25 },
    { task: 'Budget review', area: 'home', dur: 25 },
    { task: 'Portfolio case study', area: 'work', dur: 50 },
  ];
  const full = [...sample];
  for (let i = sample.length; i < 56; i++) {
    const pick = tasksPool[i % tasksPool.length];
    const daysAgo = 12 + ((i - sample.length) % 16) + 1;
    full.push({
      daysAgo,
      time: `${String(8 + (i % 9)).padStart(2, '0')}:${i % 2 === 0 ? '15' : '40'}`,
      task: pick.task,
      area: pick.area,
      durationMinutes: pick.dur,
    });
  }
  return full.map((s, idx) => ({
    id: `fs-${idx + 1}`,
    task: s.task,
    area: s.area,
    date: addDays(todayIso, -s.daysAgo),
    time: s.time,
    durationMinutes: s.durationMinutes,
  }));
}

export function buildInitialState(todayIso: string = getTodayIso()): CrestlyState {
  const ym = todayIso.slice(0, 7);
  const dMinus1 = addDays(todayIso, -1);
  const dPlus1 = addDays(todayIso, 1);
  const dPlus2 = addDays(todayIso, 2);
  const dPlus3 = addDays(todayIso, 3);
  const dPlus4 = addDays(todayIso, 4);
  const dPlus5 = addDays(todayIso, 5);

  const j1Date = addDays(todayIso, -1);
  const j2Date = addDays(todayIso, -3);
  const j3Date = addDays(todayIso, -6);
  const j4Date = addDays(todayIso, -8);
  const j5Date = addDays(todayIso, -12);

  const g2Date = addDays(todayIso, -1);
  const g4Date = addDays(todayIso, -2);
  const g5Date = addDays(todayIso, -4);

  const ms1Due = addDays(todayIso, 236);
  const ms2Due = addDays(todayIso, 68);
  const ms3Due = addDays(todayIso, 111);
  const ms4Due = addDays(todayIso, 58);

  return {
    dailyGoals: [
      { id: 'dg-1', title: 'Plan my day', scope: 'daily', area: 'mind', done: true },
      { id: 'dg-2', title: 'Deep work sessions', scope: 'daily', area: 'work', done: false, current: 0, target: 2, unit: 'sessions' },
      { id: 'dg-3', title: 'Workout', scope: 'daily', area: 'health', done: false, subtitle: 'Leg day at 17:00' },
      { id: 'dg-4', title: 'Read 20 pages', scope: 'daily', area: 'learning', done: false, current: 8, target: 20, unit: 'pages' },
      { id: 'dg-5', title: 'Learn something new', scope: 'daily', area: 'learning', done: false },
      { id: 'dg-6', title: 'Morning pages', scope: 'daily', area: 'mind', done: true },
    ],
    weeklyGoals: [
      { id: 'wg-1', title: 'Ship the onboarding draft', scope: 'weekly', area: 'work', done: false, current: 2, target: 5, unit: 'screens', dueLabel: formatShortDay(dPlus3).label },
      { id: 'wg-2', title: 'Run 15 km', scope: 'weekly', area: 'health', done: false, current: 6.4, target: 15, unit: 'km', dueLabel: formatShortDay(dPlus5).label },
      { id: 'wg-3', title: 'Stretch 3 times', scope: 'weekly', area: 'health', done: true, dueLabel: 'Done' },
      { id: 'wg-4', title: 'Finish Design Systems book', scope: 'weekly', area: 'learning', done: false, current: 21, target: 34, unit: 'pages', dueLabel: formatShortDay(dPlus5).label },
      { id: 'wg-5', title: 'Organise studio desk', scope: 'weekly', area: 'home', done: false, current: 1, target: 2, unit: 'steps', dueLabel: formatShortDay(dPlus4).label },
    ],
    milestones: [
      {
        id: 'ms-1',
        title: 'Trek the Triund ridge trail',
        area: 'health',
        description: 'Training: three long walks a month.',
        current: 35,
        target: 100,
        unit: 'percent',
        dueDate: formatDueDate(ms1Due),
        paceLabel: '236 days left · ≈ 2 points a week',
      },
      {
        id: 'ms-2',
        title: 'Launch the portfolio site',
        area: 'work',
        current: 60,
        target: 100,
        unit: 'percent',
        dueDate: formatDueDate(ms2Due),
        paceLabel: '68 days left · ≈ 4 points a week',
      },
      {
        id: 'ms-3',
        title: 'Ship the full-stack capstone',
        area: 'learning',
        current: 45,
        target: 100,
        unit: 'percent',
        dueDate: formatDueDate(ms3Due),
        paceLabel: '111 days left · ≈ 3 points a week',
      },
      {
        id: 'ms-4',
        title: 'Meditate 100 days in a row',
        area: 'mind',
        current: 42,
        target: 100,
        unit: 'days',
        dueDate: formatDueDate(ms4Due),
        paceLabel: '58 days left · 1 day at a time',
      },
    ],
    habits: [
      { id: 'hb-1', name: 'Meditation', icon: 'meditation', history: buildHabitHistory(todayIso, 42, [1, 1, 1, 1, 1, 1, 1]), bestStreak: 42 },
      { id: 'hb-2', name: 'Exercise', icon: 'exercise', history: buildHabitHistory(todayIso, 6, [1, 0, 1, 1, 0, 1, 1]), bestStreak: 10 },
      { id: 'hb-3', name: 'Reading', icon: 'reading', history: buildHabitHistory(todayIso, 12, [1, 1, 1, 1, 0, 1, 1]), bestStreak: 12 },
      { id: 'hb-4', name: 'No phone before 9', icon: 'phone', history: buildHabitHistory(todayIso, 3, [1, 1, 0, 1, 1, 1, 0]), bestStreak: 10 },
      { id: 'hb-5', name: 'Wake up early', icon: 'sunrise', history: buildHabitHistory(todayIso, 10, [1, 1, 1, 1, 0, 1, 1]), bestStreak: 17 },
      { id: 'hb-6', name: 'Water intake', icon: 'water', history: buildHabitHistory(todayIso, 4, [1, 1, 0, 1, 1, 0, 1]), bestStreak: 14 },
    ],
    blocks: [
      // Today
      { id: 'bl-1', date: todayIso, startHour: 6.0, durationMinutes: 50, title: 'Morning routine', area: 'health', done: true },
      { id: 'bl-2', date: todayIso, startHour: 7.0, durationMinutes: 40, title: 'Planning & review', area: 'mind' },
      { id: 'bl-3', date: todayIso, startHour: 9.0, durationMinutes: 120, title: 'Deep work: onboarding', area: 'work' },
      { id: 'bl-4', date: todayIso, startHour: 12.0, durationMinutes: 60, title: 'Lunch walk', area: 'health' },
      { id: 'bl-5', date: todayIso, startHour: 13.0, durationMinutes: 210, title: 'Project work', area: 'work' },
      { id: 'bl-6', date: todayIso, startHour: 17.0, durationMinutes: 60, title: 'Exercise: legs', area: 'health' },
      { id: 'bl-7', date: todayIso, startHour: 19.0, durationMinutes: 60, title: 'Reading time', area: 'learning' },
      { id: 'bl-8', date: todayIso, startHour: 21.0, durationMinutes: 30, title: 'Reflect & plan', area: 'mind' },
      // Yesterday
      { id: 'bl-9', date: dMinus1, startHour: 6.25, durationMinutes: 45, title: 'Morning stretch', area: 'health', done: true },
      { id: 'bl-10', date: dMinus1, startHour: 9.0, durationMinutes: 150, title: 'Client workshop', area: 'work', done: true },
      { id: 'bl-11', date: dMinus1, startHour: 14.0, durationMinutes: 90, title: 'DSA practice', area: 'learning', done: true },
      // +1
      { id: 'bl-12', date: dPlus1, startHour: 6.5, durationMinutes: 40, title: 'Quiet coffee & pages', area: 'mind' },
      { id: 'bl-13', date: dPlus1, startHour: 9.0, durationMinutes: 120, title: 'Deep work: case study', area: 'work' },
      { id: 'bl-14', date: dPlus1, startHour: 15.0, durationMinutes: 60, title: 'Dentist', area: 'health' },
      // +2
      { id: 'bl-15', date: dPlus2, startHour: 8.0, durationMinutes: 45, title: 'Team stand-up', area: 'work' },
      { id: 'bl-16', date: dPlus2, startHour: 10.0, durationMinutes: 90, title: 'Design review', area: 'work' },
      { id: 'bl-17', date: dPlus2, startHour: 16.5, durationMinutes: 50, title: 'Run: 6 km', area: 'health' },
      // +3
      { id: 'bl-18', date: dPlus3, startHour: 9.0, durationMinutes: 120, title: 'Deep work: onboarding', area: 'work' },
      { id: 'bl-19', date: dPlus3, startHour: 14.0, durationMinutes: 90, title: 'DSA practice', area: 'learning' },
      // +4
      { id: 'bl-20', date: dPlus4, startHour: 8.0, durationMinutes: 240, title: 'Trek: Triund', area: 'health' },
      // +5
      { id: 'bl-21', date: dPlus5, startHour: 10.0, durationMinutes: 60, title: 'Weekly review', area: 'mind' },
    ],
    events: [
      { id: 'ev-0', date: addDays(`${ym}-01`, -2), title: 'Monthly retreat', area: 'mind' },
      { id: 'ev-1', date: `${ym}-03`, time: '14:00', title: 'DSA practice', area: 'learning' },
      { id: 'ev-2', date: `${ym}-06`, time: '18:00', title: 'Yoga workshop', area: 'health' },
      { id: 'ev-3', date: `${ym}-10`, time: '14:00', title: 'DSA practice', area: 'learning' },
      { id: 'ev-4', date: `${ym}-12`, time: '10:00', title: 'Portfolio review', area: 'work' },
      { id: 'ev-5', date: `${ym}-14`, title: "Mira's birthday", area: 'home' },
      { id: 'ev-6', date: `${ym}-17`, time: '14:00', title: 'DSA practice', area: 'learning' },
      { id: 'ev-7', date: `${ym}-19`, time: '09:00', title: 'Quarterly check-in', area: 'work' },
      { id: 'ev-8', date: dMinus1, time: '09:00', title: 'Client workshop', area: 'work' },
      { id: 'ev-9', date: todayIso, time: '17:00', title: 'Leg day', area: 'health' },
      { id: 'ev-10', date: dPlus1, time: '15:00', title: 'Dentist', area: 'health' },
      { id: 'ev-11', date: dPlus2, time: '10:00', title: 'Design review', area: 'work' },
      { id: 'ev-12', date: dPlus3, time: '14:00', title: 'DSA practice', area: 'learning' },
      { id: 'ev-13', date: dPlus4, time: '08:00', title: 'Triund trek', area: 'health' },
      { id: 'ev-14', date: dPlus5, time: '10:00', title: 'Weekly review', area: 'mind' },
      { id: 'ev-15', date: `${ym}-28`, time: '14:00', title: 'DSA practice', area: 'learning' },
    ],
    focusSessions: buildFocusSessions(todayIso),
    waterGoal: 8,
    waterDays: buildWaterDays(todayIso),
    sleepLogs: buildSleepLogs(todayIso),
    moodLogs: buildMoodLogs(todayIso),
    journalEntries: [
      {
        id: 'j1',
        date: j1Date,
        dateLabel: formatShortDay(j1Date).label,
        timeLabel: 'Yesterday, 21:40',
        title: 'The workshop went well',
        body: 'Presented the onboarding flow to the client team. They liked the calmer first screen. Two questions about the progress bar I should think about tomorrow. Called grandma after dinner, she is planting bulbs for spring.',
        mood: 4,
        tags: ['work', 'family'],
      },
      {
        id: 'j2',
        date: j2Date,
        dateLabel: formatShortDay(j2Date).label,
        timeLabel: `${formatShortDay(j2Date).label}, 19:15`,
        title: 'A slower weekend morning',
        body: 'Skipped the alarm on purpose. Long breakfast by the window, then batch-cooked lentil soup and two trays of vegetables for the week. Felt guilty about not working for about an hour, then let it go.',
        mood: 4,
        tags: ['rest', 'home'],
      },
      {
        id: 'j3',
        date: j3Date,
        dateLabel: formatShortDay(j3Date).label,
        timeLabel: `${formatShortDay(j3Date).label}, 22:05`,
        title: 'Too many tabs',
        body: 'Scattered day. I kept switching between the case study and email. Tomorrow: two focus blocks before opening the inbox, phone in the hall.',
        mood: 2,
        tags: ['focus'],
      },
      {
        id: 'j4',
        date: j4Date,
        dateLabel: formatShortDay(j4Date).label,
        timeLabel: `${formatShortDay(j4Date).label}, 20:30`,
        title: 'System design breakthrough',
        body: 'Solved three tricky architecture problems without peeking at hints. Small, but it felt like crossing a milestone.',
        mood: 5,
        tags: ['learning'],
      },
      {
        id: 'j5',
        date: j5Date,
        dateLabel: formatShortDay(j5Date).label,
        timeLabel: `${formatShortDay(j5Date).label}, 21:10`,
        title: 'Evening air after rain',
        body: 'Walked through Lodhi Garden after finishing the project review. Crisp evening breeze and warm path lights.',
        mood: 4,
        tags: ['outdoors', 'health'],
      },
    ],
    gratitudeItems: [
      { id: 'gr-1', date: todayIso, dateLabel: 'TODAY', timeLabel: '11 min ago', text: 'The first coffee and the light on the mountains' },
      { id: 'gr-2', date: g2Date, dateLabel: formatShortDay(g2Date).label.toUpperCase(), timeLabel: 'Yesterday, 21:45', text: "Grandma's voice on the phone" },
      { id: 'gr-3', date: g2Date, dateLabel: formatShortDay(g2Date).label.toUpperCase(), timeLabel: 'Yesterday, 21:46', text: 'A client who listens' },
      { id: 'gr-4', date: g4Date, dateLabel: formatShortDay(g4Date).label.toUpperCase(), timeLabel: `${formatShortDay(g4Date).label}, 20:15`, text: 'Quiet trail up above Hungerburg' },
      { id: 'gr-5', date: g5Date, dateLabel: formatShortDay(g5Date).label.toUpperCase(), timeLabel: `${formatShortDay(g5Date).label}, 18:40`, text: 'Warm soup waiting at home' },
    ],
    notifications: [
      {
        id: 'n-1',
        icon: 'flame',
        title: 'Meditation streak: 41 days',
        body: 'Fifty-nine more and the milestone is yours.',
        time: '12 min ago',
        unread: true,
      },
      {
        id: 'n-2',
        icon: 'moon',
        title: 'Sleep: 7 h 24 min',
        body: 'Above your 30-day average. Nice.',
        time: '50 min ago',
        unread: true,
      },
      {
        id: 'n-3',
        icon: 'target',
        title: 'Weekly goal halfway',
        body: '“Ship the onboarding draft” is at 2 of 5 screens.',
        time: 'Yesterday, 20:00',
        unread: true,
      },
      {
        id: 'n-4',
        icon: 'droplet',
        title: 'Water reminder',
        body: 'You were two glasses short yesterday.',
        time: 'Yesterday, 16:10',
        unread: false,
      },
      {
        id: 'n-5',
        icon: 'chart',
        title: 'Your week in review is ready',
        body: 'Focus time is up 18% on last week.',
        time: 'Sun, 09:00',
        unread: false,
      },
    ],
    profile: {
      name: 'Vaibhav Tevatia',
      email: 'vaibhav@studyra.app',
      city: 'Delhi',
      wakeTime: '06:30',
      bedTime: '23:00',
      bio: 'Focused learner. Building daily momentum.',
    },
    appearance: {
      theme: 'dark',
      palette: 'Pine',
      primary: '#3f9f5f',
      secondary: '#3a93c6',
      tint: '#e9edea',
      textSize: 'M',
      glow: 0,
      headingFont: 'Urbanist',
      style: 'glass',
      roundness: 16,
      density: 'comfortable',
      focusRing: 2,
      motion: 'full',
    },
    reminders: {
      drinkWater: true,
      waterIntervalMin: 45,
      focusFinished: true,
      habitsLeft: true,
      eveningReflection: true,
      weeklyReview: false,
    },
    contactMessages: [],
    quoteIndex: 0,
  };
}

export const INITIAL_STATE: CrestlyState = buildInitialState();

export const GUIDE_ITEMS = [
  {
    id: 'g-1',
    tag: 'FOCUS',
    question: 'How does the focus timer work?',
    answer:
      'Pick a task, press Start. A round is 25 minutes by default, then a 5-minute break; after four rounds you get a 15-minute long break. Change the lengths on Focus › Timer. Finished rounds land in Focus › Sessions and count towards your “Deep work sessions” goal.',
  },
  {
    id: 'g-2',
    tag: 'FOCUS',
    question: 'Can I keep the timer running while I use other pages?',
    answer:
      'Yes. The timer stays alive across every route in Studyra and shows live progress in the mini focus bar at the bottom of the sidebar.',
  },
  {
    id: 'g-3',
    tag: 'HABITS',
    question: 'I forgot to tick a habit yesterday. Can I fix it?',
    answer:
      'Open Habits › Tracker and tap any dot across the last 14 days (or click a habit name to open its 28-day history drawer) to toggle past days.',
  },
  {
    id: 'g-4',
    tag: 'HABITS',
    question: 'What counts as a streak?',
    answer:
      'Consecutive completed days up to yesterday or today. If today is still open, yesterday’s streak remains active until midnight.',
  },
  {
    id: 'g-5',
    tag: 'PLANNER',
    question: 'How do I move a block on the planner?',
    answer:
      'Drag any block vertically on the Day time grid, or click a block to mark it done, shift its time, or remove it.',
  },
  {
    id: 'g-6',
    tag: 'WELLNESS',
    question: 'Why are my water reminders every 45 minutes?',
    answer:
      'Small sips spread across your waking hours keep hydration steady without overwhelming you. Adjust the cadence in Settings › Reminders.',
  },
  {
    id: 'g-7',
    tag: 'APPEARANCE',
    question: 'Can I change the colours?',
    answer:
      'Yes — head to Settings › Appearance to pick between Pine, Fjord, Alpenglow, Glacier, and Clay palettes or set any custom Primary, Secondary, and Tint hex colours.',
  },
  {
    id: 'g-8',
    tag: 'DATA',
    question: 'Where is my data kept?',
    answer:
      'Everything lives locally in your browser’s localStorage. Export a CSV of focus sessions or a full JSON backup anytime in Settings › Data.',
  },
];
