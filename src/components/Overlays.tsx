import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Home,
  Timer,
  Target,
  CheckSquare,
  Calendar,
  HeartPulse,
  BookOpen,
  TrendingUp,
  Settings,
  HelpCircle,
  ArrowRight,
  Plus,
  Play,
  Download,
  X,
} from 'lucide-react';
import { useCrestly } from '../context/CrestlyContext';
import { Area, MoodLevel } from '../types/crestly';
import { AREA_META, MOOD_LABELS } from '../data/seedData';

export const Overlays: React.FC = () => {
  const {
    state,
    todayIso,
    navigate,
    searchOpen,
    setSearchOpen,
    shortcutsOpen,
    setShortcutsOpen,
    newModal,
    setNewModal,
    toggleTimer,
    exportSessionsCsv,
    addGoal,
    addHabit,
    addPlannerBlock,
    addJournalEntry,
    toast,
  } = useCrestly();

  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);

  // Creation modal form state
  const [goalTitle, setGoalTitle] = useState('');
  const [goalScope, setGoalScope] = useState<'daily' | 'weekly'>('daily');
  const [goalArea, setGoalArea] = useState<Area>('work');
  const [goalTarget, setGoalTarget] = useState('');

  const [habitName, setHabitName] = useState('');
  const [blockTitle, setBlockTitle] = useState('');
  const [blockArea, setBlockArea] = useState<Area>('work');
  const [blockDate, setBlockDate] = useState(todayIso);
  const [blockStart, setBlockStart] = useState('15:00');
  const [blockDuration, setBlockDuration] = useState(60);

  useEffect(() => {
    if (newModal === 'block') {
      setBlockDate(todayIso);
    }
  }, [newModal, todayIso]);

  const [entryTitle, setEntryTitle] = useState('');
  const [entryBody, setEntryBody] = useState('');
  const [entryMood, setEntryMood] = useState<MoodLevel>(4);
  const [entryTags, setEntryTags] = useState('focus, reflection');

  useEffect(() => {
    if (searchOpen) {
      setQuery('');
      setSelectedIdx(0);
    }
  }, [searchOpen]);

  const commandItems = useMemo(() => {
    const pages = [
      { kind: 'Go to', title: 'Today', sub: 'Page', icon: Home, run: () => navigate('/today') },
      { kind: 'Go to', title: 'Focus', sub: 'Timer · Sessions · Soundscapes', icon: Timer, run: () => navigate('/focus/timer') },
      { kind: 'Go to', title: 'Goals', sub: 'Today · This week · Milestones', icon: Target, run: () => navigate('/goals/daily') },
      { kind: 'Go to', title: 'Habits', sub: 'Tracker · Streaks · Year view', icon: CheckSquare, run: () => navigate('/habits/tracker') },
      { kind: 'Go to', title: 'Planner', sub: 'Day · Week · Month', icon: Calendar, run: () => navigate('/planner/day') },
      { kind: 'Go to', title: 'Wellness', sub: 'Water · Sleep · Mood', icon: HeartPulse, run: () => navigate('/wellness/water') },
      { kind: 'Go to', title: 'Journal', sub: 'Entries · Gratitude', icon: BookOpen, run: () => navigate('/journal/entries') },
      { kind: 'Go to', title: 'Insights', sub: '7 days · 14 days · 28 days', icon: TrendingUp, run: () => navigate('/insights') },
      { kind: 'Go to', title: 'Settings', sub: 'Profile · Appearance · Reminders · Data', icon: Settings, run: () => navigate('/settings/profile') },
      { kind: 'Go to', title: 'Help', sub: 'Guides · Contact us', icon: HelpCircle, run: () => navigate('/help/guides') },
    ];
    const actions = [
      { kind: 'Actions', title: 'New goal', sub: 'Add a daily or weekly goal', icon: Plus, run: () => setNewModal('goal') },
      { kind: 'Actions', title: 'New habit', sub: 'Track a new daily habit', icon: Plus, run: () => setNewModal('habit') },
      { kind: 'Actions', title: 'Plan a block', sub: 'Schedule time on your planner', icon: Calendar, run: () => setNewModal('block') },
      { kind: 'Actions', title: 'New journal entry', sub: 'Write a few honest lines', icon: BookOpen, run: () => setNewModal('entry') },
      { kind: 'Actions', title: 'Start the timer', sub: 'Start or pause focus session', icon: Play, run: () => toggleTimer() },
      { kind: 'Actions', title: 'Export focus sessions', sub: 'Download CSV spreadsheet', icon: Download, run: () => exportSessionsCsv() },
    ];
    const dataMatches = query.trim()
      ? [
          ...state.dailyGoals.map((g) => ({
            kind: 'Goals',
            title: g.title,
            sub: `Daily · ${AREA_META[g.area].label}`,
            icon: Target,
            run: () => navigate('/goals/daily'),
          })),
          ...state.habits.map((h) => ({
            kind: 'Habits',
            title: h.name,
            sub: 'Habit tracker',
            icon: CheckSquare,
            run: () => navigate('/habits/tracker'),
          })),
          ...state.journalEntries.map((j) => ({
            kind: 'Journal',
            title: j.title,
            sub: j.dateLabel,
            icon: BookOpen,
            run: () => navigate(`/journal/entries/${j.id}`),
          })),
        ]
      : [];

    const all = [...pages, ...actions, ...dataMatches];
    if (!query.trim()) return all;
    const q = query.toLowerCase();
    return all.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.sub.toLowerCase().includes(q) ||
        item.kind.toLowerCase().includes(q)
    );
  }, [query, state.dailyGoals, state.habits, state.journalEntries]);

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx((i) => Math.min(commandItems.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && commandItems[selectedIdx]) {
      e.preventDefault();
      commandItems[selectedIdx].run();
      setSearchOpen(false);
    }
  };

  return (
    <>
      {/* Command Palette (⌘K) */}
      {searchOpen && (
        <div className="modal-backdrop" onClick={() => setSearchOpen(false)}>
          <div
            className="modal-panel popover-surface"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '14px 16px',
                borderBottom: '1px solid var(--line)',
              }}
            >
              <Search size={17} style={{ color: 'var(--muted)' }} />
              <input
                autoFocus
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIdx(0);
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search goals, habits, plans, entries…"
                style={{
                  flex: 1,
                  border: 0,
                  background: 'transparent',
                  outline: 'none',
                  fontSize: 'var(--fs-md)',
                }}
              />
              <button
                type="button"
                className="kbd"
                style={{ border: 0 }}
                onClick={() => setSearchOpen(false)}
              >
                esc
              </button>
            </div>

            <div style={{ overflowY: 'auto', padding: '10px', maxHeight: 420 }}>
              {(['Go to', 'Actions', 'Goals', 'Habits', 'Journal'] as const).map((group) => {
                const items = commandItems.filter((i) => i.kind === group);
                if (items.length === 0) return null;
                return (
                  <div key={group} style={{ marginBottom: 10 }}>
                    <div className="popover__head">{group}</div>
                    {items.map((item) => {
                      const globalIdx = commandItems.indexOf(item);
                      const Icon = item.icon;
                      const active = globalIdx === selectedIdx;
                      return (
                        <button
                          key={`${group}-${item.title}`}
                          type="button"
                          onMouseEnter={() => setSelectedIdx(globalIdx)}
                          onClick={() => {
                            item.run();
                            setSearchOpen(false);
                          }}
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 12,
                            padding: '9px 10px',
                            border: 0,
                            borderRadius: 12,
                            background: active ? 'var(--card-2)' : 'transparent',
                            textAlign: 'left',
                          }}
                        >
                          <div
                            style={{
                              width: 34,
                              height: 34,
                              borderRadius: 10,
                              background: 'var(--card-2)',
                              display: 'grid',
                              placeItems: 'center',
                              color: 'var(--ink-2)',
                              flexShrink: 0,
                            }}
                          >
                            <Icon size={16} />
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 'var(--fs-md)', fontWeight: 600 }}>
                              {item.title}
                            </div>
                            <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
                              {item.sub}
                            </div>
                          </div>
                          <ArrowRight size={15} style={{ color: 'var(--muted)' }} />
                        </button>
                      );
                    })}
                  </div>
                );
              })}
              {commandItems.length === 0 && (
                <div style={{ padding: 28, textAlign: 'center', color: 'var(--muted)' }}>
                  Nothing matched “{query}”.
                </div>
              )}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: '10px 16px',
                borderTop: '1px solid var(--line)',
                fontSize: 'var(--fs-xs)',
                color: 'var(--muted)',
              }}
            >
              <span>
                <span className="kbd">↑↓</span> move
              </span>
              <span>
                <span className="kbd">↵</span> open
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Keyboard Shortcuts Modal (?) */}
      {shortcutsOpen && (
        <div className="modal-backdrop" onClick={() => setShortcutsOpen(false)}>
          <div
            className="modal-panel popover-surface"
            style={{ maxWidth: 460, padding: 22 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="card-head">
              <strong style={{ fontSize: 'var(--fs-xl)' }}>Keyboard shortcuts</strong>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShortcutsOpen(false)}
              >
                <X size={16} />
              </button>
            </div>
            {[
              ['Search everything', '⌘ K'],
              ['Start or pause the timer', 'F'],
              ['New goal, habit, block or entry', 'N'],
              ['Back to Today', 'G then T'],
              ['Fold the sidebar', '['],
              ['All shortcuts', '?'],
            ].map(([label, key]) => (
              <div
                key={label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 0',
                  borderBottom: '1px solid var(--line)',
                }}
              >
                <span style={{ fontSize: 'var(--fs-md)' }}>{label}</span>
                <span className="kbd">{key}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* + New Creation Modal */}
      {newModal && (
        <div className="modal-backdrop" onClick={() => setNewModal(null)}>
          <div
            className="modal-panel popover-surface"
            style={{ maxWidth: 460, padding: 22 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="card-head">
              <strong style={{ fontSize: 'var(--fs-xl)' }}>
                {newModal === 'goal' && 'New goal'}
                {newModal === 'habit' && 'New habit'}
                {newModal === 'block' && 'Plan a block'}
                {newModal === 'entry' && 'New journal entry'}
              </strong>
              <button type="button" className="icon-btn" onClick={() => setNewModal(null)}>
                <X size={16} />
              </button>
            </div>

            {newModal === 'goal' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!goalTitle.trim()) return;
                  const tNum = Number(goalTarget);
                  addGoal({
                    title: goalTitle.trim(),
                    scope: goalScope,
                    area: goalArea,
                    done: false,
                    current: tNum > 0 ? 0 : undefined,
                    target: tNum > 0 ? tNum : undefined,
                    unit: tNum > 0 ? 'steps' : undefined,
                  });
                  setGoalTitle('');
                  setGoalTarget('');
                  setNewModal(null);
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
              >
                <div>
                  <label style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>Title</label>
                  <input
                    autoFocus
                    className="input"
                    value={goalTitle}
                    onChange={(e) => setGoalTitle(e.target.value)}
                    placeholder="e.g. Finish onboarding prototypes"
                    style={{ marginTop: 6 }}
                  />
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {(['daily', 'weekly'] as const).map((sc) => (
                    <button
                      key={sc}
                      type="button"
                      className={`chip ${goalScope === sc ? 'is-active' : ''}`}
                      onClick={() => setGoalScope(sc)}
                    >
                      {sc === 'daily' ? 'Today' : 'This week'}
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {(Object.keys(AREA_META) as Area[]).map((a) => (
                    <button
                      key={a}
                      type="button"
                      className={`chip ${goalArea === a ? 'is-active' : ''}`}
                      onClick={() => setGoalArea(a)}
                    >
                      <span
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: '50%',
                          background: AREA_META[a].color,
                        }}
                      />
                      {AREA_META[a].label}
                    </button>
                  ))}
                </div>
                <div>
                  <label style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
                    Optional step count (leave blank for checkbox)
                  </label>
                  <input
                    className="input"
                    type="number"
                    min={1}
                    value={goalTarget}
                    onChange={(e) => setGoalTarget(e.target.value)}
                    placeholder="e.g. 5"
                    style={{ marginTop: 6 }}
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                  <button type="button" className="btn" onClick={() => setNewModal(null)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn--primary">
                    Add goal
                  </button>
                </div>
              </form>
            )}

            {newModal === 'habit' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!habitName.trim()) return;
                  addHabit(habitName.trim());
                  setHabitName('');
                  setNewModal(null);
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
              >
                <div>
                  <label style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
                    Habit name
                  </label>
                  <input
                    autoFocus
                    className="input"
                    value={habitName}
                    onChange={(e) => setHabitName(e.target.value)}
                    placeholder="e.g. Evening walk"
                    style={{ marginTop: 6 }}
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                  <button type="button" className="btn" onClick={() => setNewModal(null)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn--primary">
                    Create habit
                  </button>
                </div>
              </form>
            )}

            {newModal === 'block' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!blockTitle.trim()) return;
                  const [hh, mm] = blockStart.split(':').map(Number);
                  addPlannerBlock({
                    date: blockDate,
                    startHour: hh + (mm || 0) / 60,
                    durationMinutes: blockDuration,
                    title: blockTitle.trim(),
                    area: blockArea,
                  });
                  setBlockTitle('');
                  setNewModal(null);
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
              >
                <div>
                  <label style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
                    Block title
                  </label>
                  <input
                    autoFocus
                    className="input"
                    value={blockTitle}
                    onChange={(e) => setBlockTitle(e.target.value)}
                    placeholder="e.g. Focused writing"
                    style={{ marginTop: 6 }}
                  />
                </div>
                <div className="grid-3">
                  <div>
                    <label style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>Date</label>
                    <input
                      type="date"
                      className="input"
                      value={blockDate}
                      onChange={(e) => setBlockDate(e.target.value)}
                      style={{ marginTop: 6 }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>Start</label>
                    <input
                      type="time"
                      className="input"
                      value={blockStart}
                      onChange={(e) => setBlockStart(e.target.value)}
                      style={{ marginTop: 6 }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
                      Minutes
                    </label>
                    <input
                      type="number"
                      min={15}
                      step={15}
                      className="input"
                      value={blockDuration}
                      onChange={(e) => setBlockDuration(Number(e.target.value) || 30)}
                      style={{ marginTop: 6 }}
                    />
                  </div>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {(Object.keys(AREA_META) as Area[]).map((a) => (
                    <button
                      key={a}
                      type="button"
                      className={`chip ${blockArea === a ? 'is-active' : ''}`}
                      onClick={() => setBlockArea(a)}
                    >
                      <span
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: '50%',
                          background: AREA_META[a].color,
                        }}
                      />
                      {AREA_META[a].label}
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                  <button type="button" className="btn" onClick={() => setNewModal(null)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn--primary">
                    Save block
                  </button>
                </div>
              </form>
            )}

            {newModal === 'entry' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!entryTitle.trim() && !entryBody.trim()) return;
                  const tags = entryTags
                    .split(',')
                    .map((t) => t.trim().replace(/^#/, ''))
                    .filter(Boolean);
                  const id = addJournalEntry({
                    title: entryTitle.trim() || 'Untitled reflection',
                    body: entryBody.trim(),
                    mood: entryMood,
                    tags: tags.length ? tags : ['focus'],
                  });
                  setEntryTitle('');
                  setEntryBody('');
                  setNewModal(null);
                  navigate(`/journal/entries/${id}`);
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
              >
                <div>
                  <label style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>Title</label>
                  <input
                    autoFocus
                    className="input"
                    value={entryTitle}
                    onChange={(e) => setEntryTitle(e.target.value)}
                    placeholder="What stayed with you today?"
                    style={{ marginTop: 6 }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>Mood</label>
                  <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                    {([1, 2, 3, 4, 5] as MoodLevel[]).map((m) => (
                      <button
                        key={m}
                        type="button"
                        className={`chip ${entryMood === m ? 'is-active' : ''}`}
                        onClick={() => setEntryMood(m)}
                      >
                        {MOOD_LABELS[m]}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
                    Reflection
                  </label>
                  <textarea
                    rows={4}
                    className="textarea"
                    value={entryBody}
                    onChange={(e) => setEntryBody(e.target.value)}
                    placeholder="Two honest lines are enough…"
                    style={{ marginTop: 6 }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
                    Tags (comma-separated)
                  </label>
                  <input
                    className="input"
                    value={entryTags}
                    onChange={(e) => setEntryTags(e.target.value)}
                    style={{ marginTop: 6 }}
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                  <button type="button" className="btn" onClick={() => setNewModal(null)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn--primary">
                    Save entry
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </>
  );
};
