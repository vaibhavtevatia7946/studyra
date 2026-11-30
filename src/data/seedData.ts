import { Area, CrestlyState, MoodLevel, PaletteName } from '../types/crestly';

export const DEMO_TODAY = '2026-11-24';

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
  Fjord: { primary: '#3a93c6', secondary: '#c48a4e', tint: '#e8eef2' },
  Alpenglow: { primary: '#c87a53', secondary: '#4a9375', tint: '#f0ebe8' },
  Glacier: { primary: '#4b9eb5', secondary: '#5980c4', tint: '#e7eff2' },
  Clay: { primary: '#b86b58', secondary: '#3b8779', tint: '#efeae7' },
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

function addDays(dateStr: string, delta: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return dt.toISOString().slice(0, 10);
}

function buildHabitHistory(streakDays: number, pattern: number[]): Record<string, boolean> {
  const map: Record<string, boolean> = {};
  for (let i = 0; i < 84; i++) {
    const dt = addDays(DEMO_TODAY, -i);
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

function buildWaterDays() {
  const counts = [2, 5, 6, 4, 8, 7, 5, 8, 6, 5, 8, 4, 7, 6];
  return counts.map((glasses, idx) => ({
    date: addDays(DEMO_TODAY, -idx),
    glasses,
  }));
}

function buildSleepLogs() {
  const hoursArr = [7.4, 7.1, 7.6, 6.8, 7.8, 7.2, 7.5, 8.1, 6.6, 7.3, 7.7, 6.9, 7.4, 7.0, 7.9, 6.7, 7.5, 7.2, 7.8, 6.5, 7.3, 7.6, 7.1, 6.9, 7.4, 7.2, 7.6, 6.8, 7.1, 7.5];
  const restedArr: MoodLevel[] = [4, 4, 4, 3, 5, 4, 4, 5, 3, 4, 4, 3, 4, 4, 5, 3, 4, 4, 5, 3, 4, 4, 4, 3, 4, 4, 4, 3, 4, 4];
  return hoursArr.map((hours, idx) => ({
    date: addDays(DEMO_TODAY, -idx),
    hours,
    bed: idx === 0 ? '23:05' : idx % 2 === 0 ? '23:10' : '22:55',
    woke: idx === 0 ? '06:29' : idx % 2 === 0 ? '06:30' : '06:25',
    rested: restedArr[idx],
  }));
}

function buildMoodLogs() {
  const levels: MoodLevel[] = [4, 3, 4, 4, 3, 4, 5, 3, 4, 3, 4, 2, 4, 5, 3, 4, 3, 3, 4, 4, 3, 4, 3, 2, 4, 3, 3, 4, 3];
  const notes: Record<number, string> = {
    2: 'Lovely dinner with friends',
    3: 'Great run by the river',
    5: 'Calm, cosy evening',
    6: 'Workshop went really smoothly',
    11: 'Too many meetings back to back',
  };
  return levels.map((level, idx) => ({
    date: addDays(DEMO_TODAY, -(idx + 1)),
    level,
    note: notes[idx + 1],
  }));
}

function buildFocusSessions() {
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
  // Pad to 56 historical sessions across 28 days for exact KPI & CSV count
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
    date: addDays(DEMO_TODAY, -s.daysAgo),
    time: s.time,
    durationMinutes: s.durationMinutes,
  }));
}

export const INITIAL_STATE: CrestlyState = {
  dailyGoals: [
    { id: 'dg-1', title: 'Plan my day', scope: 'daily', area: 'mind', done: true },
    { id: 'dg-2', title: 'Deep work sessions', scope: 'daily', area: 'work', done: false, current: 0, target: 2, unit: 'sessions' },
    { id: 'dg-3', title: 'Workout', scope: 'daily', area: 'health', done: false, subtitle: 'Leg day at 17:00' },
    { id: 'dg-4', title: 'Read 20 pages', scope: 'daily', area: 'learning', done: false, current: 8, target: 20, unit: 'pages' },
    { id: 'dg-5', title: 'Learn something new', scope: 'daily', area: 'learning', done: false },
    { id: 'dg-6', title: 'Morning pages', scope: 'daily', area: 'mind', done: true },
  ],
  weeklyGoals: [
    { id: 'wg-1', title: 'Ship the onboarding draft', scope: 'weekly', area: 'work', done: false, current: 2, target: 5, unit: 'screens', dueLabel: 'Fri 27 Nov' },
    { id: 'wg-2', title: 'Run 15 km', scope: 'weekly', area: 'health', done: false, current: 6.4, target: 15, unit: 'km', dueLabel: 'Sun 29 Nov' },
    { id: 'wg-3', title: 'Stretch 3 times', scope: 'weekly', area: 'health', done: true, dueLabel: 'Done' },
    { id: 'wg-4', title: 'Finish Design Systems book', scope: 'weekly', area: 'learning', done: false, current: 21, target: 34, unit: 'pages', dueLabel: 'Sun 29 Nov' },
    { id: 'wg-5', title: 'Organise studio desk', scope: 'weekly', area: 'home', done: false, current: 1, target: 2, unit: 'steps', dueLabel: 'Sat 28 Nov' },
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
      dueDate: '18 Jul 2027',
      paceLabel: '236 days left · ≈ 2 points a week',
    },
    {
      id: 'ms-2',
      title: 'Launch the portfolio site',
      area: 'work',
      current: 60,
      target: 100,
      unit: 'percent',
      dueDate: '31 Jan 2027',
      paceLabel: '68 days left · ≈ 4 points a week',
    },
    {
      id: 'ms-3',
      title: 'Ship the full-stack capstone',
      area: 'learning',
      current: 45,
      target: 100,
      unit: 'percent',
      dueDate: '15 Mar 2027',
      paceLabel: '111 days left · ≈ 3 points a week',
    },
    {
      id: 'ms-4',
      title: 'Meditate 100 days in a row',
      area: 'mind',
      current: 42,
      target: 100,
      unit: 'days',
      dueDate: '22 Feb 2027',
      paceLabel: '58 days left · 1 day at a time',
    },
  ],
  habits: [
    { id: 'hb-1', name: 'Meditation', icon: 'meditation', history: buildHabitHistory(42, [1, 1, 1, 1, 1, 1, 1]), bestStreak: 42 },
    { id: 'hb-2', name: 'Exercise', icon: 'exercise', history: buildHabitHistory(6, [1, 0, 1, 1, 0, 1, 1]), bestStreak: 10 },
    { id: 'hb-3', name: 'Reading', icon: 'reading', history: buildHabitHistory(12, [1, 1, 1, 1, 0, 1, 1]), bestStreak: 12 },
    { id: 'hb-4', name: 'No phone before 9', icon: 'phone', history: buildHabitHistory(3, [1, 1, 0, 1, 1, 1, 0]), bestStreak: 10 },
    { id: 'hb-5', name: 'Wake up early', icon: 'sunrise', history: buildHabitHistory(10, [1, 1, 1, 1, 0, 1, 1]), bestStreak: 17 },
    { id: 'hb-6', name: 'Water intake', icon: 'water', history: buildHabitHistory(4, [1, 1, 0, 1, 1, 0, 1]), bestStreak: 14 },
  ],
  blocks: [
    // Today (Tue 24 Nov)
    { id: 'bl-1', date: '2026-11-24', startHour: 6.0, durationMinutes: 50, title: 'Morning routine', area: 'health', done: true },
    { id: 'bl-2', date: '2026-11-24', startHour: 7.0, durationMinutes: 40, title: 'Planning & review', area: 'mind' },
    { id: 'bl-3', date: '2026-11-24', startHour: 9.0, durationMinutes: 120, title: 'Deep work: onboarding', area: 'work' },
    { id: 'bl-4', date: '2026-11-24', startHour: 12.0, durationMinutes: 60, title: 'Lunch walk', area: 'health' },
    { id: 'bl-5', date: '2026-11-24', startHour: 13.0, durationMinutes: 210, title: 'Project work', area: 'work' },
    { id: 'bl-6', date: '2026-11-24', startHour: 17.0, durationMinutes: 60, title: 'Exercise: legs', area: 'health' },
    { id: 'bl-7', date: '2026-11-24', startHour: 19.0, durationMinutes: 60, title: 'Reading time', area: 'learning' },
    { id: 'bl-8', date: '2026-11-24', startHour: 21.0, durationMinutes: 30, title: 'Reflect & plan', area: 'mind' },
    // Mon 23 Nov
    { id: 'bl-9', date: '2026-11-23', startHour: 6.25, durationMinutes: 45, title: 'Morning stretch', area: 'health', done: true },
    { id: 'bl-10', date: '2026-11-23', startHour: 9.0, durationMinutes: 150, title: 'Client workshop', area: 'work', done: true },
    { id: 'bl-11', date: '2026-11-23', startHour: 14.0, durationMinutes: 90, title: 'DSA practice', area: 'learning', done: true },
    // Wed 25 Nov
    { id: 'bl-12', date: '2026-11-25', startHour: 6.5, durationMinutes: 40, title: 'Quiet coffee & pages', area: 'mind' },
    { id: 'bl-13', date: '2026-11-25', startHour: 9.0, durationMinutes: 120, title: 'Deep work: case study', area: 'work' },
    { id: 'bl-14', date: '2026-11-25', startHour: 15.0, durationMinutes: 60, title: 'Dentist', area: 'health' },
    // Thu 26 Nov
    { id: 'bl-15', date: '2026-11-26', startHour: 8.0, durationMinutes: 45, title: 'Team stand-up', area: 'work' },
    { id: 'bl-16', date: '2026-11-26', startHour: 10.0, durationMinutes: 90, title: 'Design review', area: 'work' },
    { id: 'bl-17', date: '2026-11-26', startHour: 16.5, durationMinutes: 50, title: 'Run: 6 km', area: 'health' },
    // Fri 27 Nov
    { id: 'bl-18', date: '2026-11-27', startHour: 9.0, durationMinutes: 120, title: 'Deep work: onboarding', area: 'work' },
    { id: 'bl-19', date: '2026-11-27', startHour: 14.0, durationMinutes: 90, title: 'DSA practice', area: 'learning' },
    // Sat 28 Nov
    { id: 'bl-20', date: '2026-11-28', startHour: 8.0, durationMinutes: 240, title: 'Trek: Triund', area: 'health' },
    // Sun 29 Nov
    { id: 'bl-21', date: '2026-11-29', startHour: 10.0, durationMinutes: 60, title: 'Weekly review', area: 'mind' },
  ],
  events: [
    { id: 'ev-0', date: '2026-10-29', title: 'Autumn retreat', area: 'mind' },
    { id: 'ev-1', date: '2026-11-03', time: '14:00', title: 'DSA practice', area: 'learning' },
    { id: 'ev-2', date: '2026-11-06', time: '18:00', title: 'Yoga workshop', area: 'health' },
    { id: 'ev-3', date: '2026-11-10', time: '14:00', title: 'DSA practice', area: 'learning' },
    { id: 'ev-4', date: '2026-11-12', time: '10:00', title: 'Portfolio review', area: 'work' },
    { id: 'ev-5', date: '2026-11-14', title: "Mira's birthday", area: 'home' },
    { id: 'ev-6', date: '2026-11-17', time: '14:00', title: 'DSA practice', area: 'learning' },
    { id: 'ev-7', date: '2026-11-19', time: '09:00', title: 'Quarterly check-in', area: 'work' },
    { id: 'ev-8', date: '2026-11-23', time: '09:00', title: 'Client workshop', area: 'work' },
    { id: 'ev-9', date: '2026-11-24', time: '17:00', title: 'Leg day', area: 'health' },
    { id: 'ev-10', date: '2026-11-25', time: '15:00', title: 'Dentist', area: 'health' },
    { id: 'ev-11', date: '2026-11-26', time: '10:00', title: 'Design review', area: 'work' },
    { id: 'ev-12', date: '2026-11-27', time: '14:00', title: 'DSA practice', area: 'learning' },
    { id: 'ev-13', date: '2026-11-28', time: '08:00', title: 'Triund trek', area: 'health' },
    { id: 'ev-14', date: '2026-11-29', time: '10:00', title: 'Weekly review', area: 'mind' },
    { id: 'ev-15', date: '2026-12-01', time: '14:00', title: 'DSA practice', area: 'learning' },
  ],
  focusSessions: buildFocusSessions(),
  waterGoal: 8,
  waterDays: buildWaterDays(),
  sleepLogs: buildSleepLogs(),
  moodLogs: buildMoodLogs(),
  journalEntries: [
    {
      id: 'j1',
      date: '2026-11-23',
      dateLabel: 'Mon 23 Nov',
      timeLabel: 'Yesterday, 21:40',
      title: 'The workshop went well',
      body: 'Presented the onboarding flow to the client team. They liked the calmer first screen. Two questions about the progress bar I should think about tomorrow. Called grandma after dinner, she is planting bulbs for spring.',
      mood: 4,
      tags: ['work', 'family'],
    },
    {
      id: 'j2',
      date: '2026-11-21',
      dateLabel: 'Sat 21 Nov',
      timeLabel: 'Saturday, 19:15',
      title: 'A slower Saturday',
      body: 'Skipped the alarm on purpose. Long breakfast by the window, then batch-cooked lentil soup and two trays of vegetables for the week. Felt guilty about not working for about an hour, then let it go.',
      mood: 4,
      tags: ['rest', 'home'],
    },
    {
      id: 'j3',
      date: '2026-11-18',
      dateLabel: 'Wed 18 Nov',
      timeLabel: 'Wed 18 Nov, 22:05',
      title: 'Too many tabs',
      body: 'Scattered day. I kept switching between the case study and email. Tomorrow: two focus blocks before opening the inbox, phone in the hall.',
      mood: 2,
      tags: ['focus'],
    },
    {
      id: 'j4',
      date: '2026-11-16',
      dateLabel: 'Mon 16 Nov',
      timeLabel: 'Mon 16 Nov, 20:30',
      title: 'System design breakthrough',
      body: 'Solved three tricky architecture problems without peeking at hints. Small, but it felt like crossing a milestone.',
      mood: 5,
      tags: ['learning'],
    },
    {
      id: 'j5',
      date: '2026-11-12',
      dateLabel: 'Thu 12 Nov',
      timeLabel: 'Thu 12 Nov, 21:10',
      title: 'Evening air after rain',
      body: 'Walked through Lodhi Garden after finishing the project review. Crisp November breeze and warm path lights.',
      mood: 4,
      tags: ['outdoors', 'health'],
    },
  ],
  gratitudeItems: [
    { id: 'gr-1', date: '2026-11-24', dateLabel: 'TODAY', timeLabel: '11 min ago', text: 'The first coffee and the light on the mountains' },
    { id: 'gr-2', date: '2026-11-23', dateLabel: 'MON 23 NOV', timeLabel: 'Yesterday, 21:45', text: "Grandma's voice on the phone" },
    { id: 'gr-3', date: '2026-11-23', dateLabel: 'MON 23 NOV', timeLabel: 'Yesterday, 21:46', text: 'A client who listens' },
    { id: 'gr-4', date: '2026-11-22', dateLabel: 'SUN 22 NOV', timeLabel: 'Sun, 20:15', text: 'Quiet trail up above Hungerburg' },
    { id: 'gr-5', date: '2026-11-20', dateLabel: 'FRI 20 NOV', timeLabel: 'Fri, 18:40', text: 'Warm soup waiting at home' },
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
