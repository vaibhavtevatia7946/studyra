import React, { useMemo, useState } from 'react';
import {
  Plus,
  Check,
  Flame,
  TrendingUp,
  CheckSquare,
  Calendar,
  BarChart2,
  X,
  Trash2,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { useCrestly } from '../context/CrestlyContext';
import { HabitItem } from '../types/crestly';
import { addDays } from '../utils/date';

function getCurrentStreak(h: HabitItem, todayIso: string): number {
  let streak = 0;
  let offset = h.history[todayIso] ? 0 : -1;
  while (offset >= -83) {
    const dt = addDays(todayIso, offset);
    if (h.history[dt]) {
      streak++;
      offset--;
    } else {
      break;
    }
  }
  return streak;
}

function getRate(h: HabitItem, todayIso: string, days = 30): number {
  let on = 0;
  for (let i = 0; i < days; i++) {
    if (h.history[addDays(todayIso, -i)]) on++;
  }
  return Math.round((on / days) * 100);
}

export const HabitsPage: React.FC = () => {
  const { state, todayIso, route, navigate, toggleHabitDay, deleteHabit, setNewModal } = useCrestly();

  const tab = route.endsWith('/streaks')
    ? 'streaks'
    : route.endsWith('/year')
    ? 'year'
    : 'tracker';

  const [drawerHabitId, setDrawerHabitId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'current' | 'best' | 'name'>('current');
  const [hoverDay, setHoverDay] = useState<{ date: string; count: number } | null>(null);

  const days14 = useMemo(() => {
    const letters = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const arr: Array<{ date: string; dow: string; isToday: boolean }> = [];
    for (let i = -13; i <= 0; i++) {
      const date = addDays(todayIso, i);
      const dObj = new Date(`${date}T00:00:00Z`);
      arr.push({ date, dow: letters[dObj.getUTCDay()], isToday: i === 0 });
    }
    return arr;
  }, [todayIso]);

  const days28 = useMemo(() => {
    const arr: string[] = [];
    for (let i = -27; i <= 0; i++) arr.push(addDays(todayIso, i));
    return arr;
  }, [todayIso]);

  const days84 = useMemo(() => {
    const arr: string[] = [];
    for (let i = -83; i <= 0; i++) arr.push(addDays(todayIso, i));
    return arr;
  }, [todayIso]);

  const doneToday = state.habits.filter((h) => h.history[todayIso]).length;
  const topHabit = state.habits.reduce((best, h) =>
    getCurrentStreak(h, todayIso) > getCurrentStreak(best, todayIso) ? h : best
  , state.habits[0]);

  const rate7 = useMemo(() => {
    if (state.habits.length === 0) return 0;
    let total = 0;
    let hits = 0;
    for (let i = 0; i < 7; i++) {
      const dt = addDays(todayIso, -i);
      state.habits.forEach((h) => {
        total++;
        if (h.history[dt]) hits++;
      });
    }
    return Math.round((hits / total) * 100);
  }, [state.habits, todayIso]);

  const sortedHabits = useMemo(() => {
    const list = [...state.habits];
    if (sortBy === 'current') list.sort((a, b) => getCurrentStreak(b, todayIso) - getCurrentStreak(a, todayIso));
    else if (sortBy === 'best') list.sort((a, b) => b.bestStreak - a.bestStreak);
    else list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [state.habits, sortBy, todayIso]);

  const drawerHabit = state.habits.find((h) => h.id === drawerHabitId) || null;

  const perfectDays = useMemo(() => {
    if (state.habits.length === 0) return 0;
    return days84.filter((d) => state.habits.every((h) => h.history[d])).length;
  }, [days84, state.habits]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--gap)' }}>
      <PageHeader
        title="Habits"
        subtitle="Tiny things, done often. Miss a day? Never miss two."
        action={
          <button type="button" className="btn btn--primary" onClick={() => setNewModal('habit')}>
            <Plus size={15} />
            <span>New habit</span>
          </button>
        }
        tabs={[
          { id: 'tracker', label: 'Tracker', path: '/habits/tracker' },
          { id: 'streaks', label: 'Streaks', path: '/habits/streaks' },
          { id: 'year', label: 'Year view', path: '/habits/year' },
        ]}
        activeTab={tab}
        onTabClick={navigate}
      />

      {tab === 'tracker' && (
        <>
          <div className="grid-3">
            <div className="card glass">
              <div className="card-kicker" style={{ marginBottom: 8 }}>
                <Check size={13} style={{ color: 'var(--accent)' }} />
                Today
              </div>
              <div style={{ fontFamily: 'var(--font-head)', fontSize: 'var(--fs-3xl)', fontWeight: 600 }}>
                {doneToday} of {state.habits.length}
              </div>
              <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)', marginTop: 4 }}>ticked so far</div>
            </div>

            <div className="card glass">
              <div className="card-kicker" style={{ marginBottom: 8 }}>
                <Flame size={13} style={{ color: 'var(--warn)' }} />
                Longest run now
              </div>
              <div style={{ fontFamily: 'var(--font-head)', fontSize: 'var(--fs-3xl)', fontWeight: 600 }}>
                {topHabit ? getCurrentStreak(topHabit, todayIso) : 0} days
              </div>
              <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)', marginTop: 4 }}>
                {topHabit?.name}
              </div>
            </div>

            <div className="card glass">
              <div className="card-kicker" style={{ marginBottom: 8 }}>
                <TrendingUp size={13} style={{ color: 'var(--accent)' }} />
                Last 7 days
              </div>
              <div style={{ fontFamily: 'var(--font-head)', fontSize: 'var(--fs-3xl)', fontWeight: 600 }}>
                {rate7}%
              </div>
              <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)', marginTop: 4 }}>of habits kept</div>
            </div>
          </div>

          <div className="card glass">
            <div className="card-head">
              <span className="card-kicker">
                <CheckSquare size={14} style={{ color: 'var(--accent)' }} />
                LAST TWO WEEKS
              </span>
              <button type="button" className="btn btn--primary btn--sm" onClick={() => setNewModal('habit')}>
                <Plus size={14} />
                <span>New habit</span>
              </button>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <div style={{ minWidth: 680, display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '160px repeat(14, 1fr)', alignItems: 'center', textAlign: 'center' }}>
                  <span />
                  {days14.map((d) => (
                    <span key={d.date} style={{ fontSize: 11, fontWeight: 700, color: d.isToday ? 'var(--accent-text)' : 'var(--muted)' }}>
                      {d.dow}
                    </span>
                  ))}
                </div>

                {state.habits.map((h) => (
                  <div
                    key={h.id}
                    style={{ display: 'grid', gridTemplateColumns: '160px repeat(14, 1fr)', alignItems: 'center', justifyItems: 'center' }}
                  >
                    <button
                      type="button"
                      onClick={() => setDrawerHabitId(h.id)}
                      style={{
                        justifySelf: 'start',
                        border: 0,
                        background: 'transparent',
                        padding: 0,
                        fontSize: 'var(--fs-sm)',
                        fontWeight: 500,
                        color: 'var(--ink)',
                        textAlign: 'left',
                      }}
                    >
                      {h.name}
                    </button>
                    {days14.map((d) => {
                      const on = Boolean(h.history[d.date]);
                      return (
                        <button
                          key={d.date}
                          type="button"
                          className={`hdot ${on ? 'is-on' : ''} ${d.isToday ? 'is-today' : ''}`}
                          onClick={() => toggleHabitDay(h.id, d.date)}
                          aria-label={`${h.name} on ${d.date}`}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            <div style={{ marginTop: 14, fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
              Tap a dot to tick or clear that day. Tap a name for its history.
            </div>
          </div>

          <div className="card glass">
            <div className="card-kicker" style={{ marginBottom: 14 }}>
              <BarChart2 size={14} style={{ color: 'var(--accent)' }} />
              HOW EACH ONE IS GOING
            </div>
            <div className="grid-2">
              {state.habits.map((h) => {
                const st = getCurrentStreak(h, todayIso);
                const r30 = getRate(h, todayIso, 30);
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => setDrawerHabitId(h.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: 14,
                      borderRadius: 12,
                      border: '1px solid var(--line)',
                      background: 'var(--card-2)',
                      textAlign: 'left',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600 }}>{h.name}</div>
                      <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)', marginTop: 2 }}>
                        Best run {h.bestStreak} days
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 600 }}>{st} days</div>
                      <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--accent-text)' }}>{r30}%</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}

      {tab === 'streaks' && (
        <>
          <div className="card glass" style={{ padding: '10px 14px', display: 'inline-flex', gap: 6, width: 'fit-content' }}>
            {(
              [
                ['current', 'Current run'],
                ['best', 'Best run'],
                ['name', 'Name'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`chip ${sortBy === id ? 'is-active' : ''}`}
                onClick={() => setSortBy(id)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="grid-3">
            {sortedHabits.map((h) => {
              const st = getCurrentStreak(h, todayIso);
              const r30 = getRate(h, todayIso, 30);
              return (
                <div key={h.id} className="card glass" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 10,
                        background: 'var(--accent-soft)',
                        color: 'var(--accent-text)',
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      <CheckSquare size={16} />
                    </div>
                    <span style={{ fontWeight: 600 }}>{h.name}</span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                    <Flame size={18} style={{ color: 'var(--warn)' }} />
                    <span style={{ fontFamily: 'var(--font-head)', fontSize: 34, fontWeight: 600, lineHeight: 1 }}>
                      {st}
                    </span>
                    <span style={{ color: 'var(--muted)', fontSize: 'var(--fs-sm)' }}>days</span>
                  </div>

                  <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
                    Best run {h.bestStreak} days · {r30}% of the last 30 days
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(14, 1fr)', gap: 5 }}>
                    {days28.map((d) => (
                      <span
                        key={d}
                        style={{
                          width: 11,
                          height: 11,
                          borderRadius: '50%',
                          background: h.history[d] ? 'var(--accent)' : 'transparent',
                          border: h.history[d] ? '1px solid var(--accent)' : '1px solid var(--line-2)',
                        }}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {tab === 'year' && (
        <>
          <div className="card glass">
            <div className="card-kicker" style={{ marginBottom: 6 }}>
              <Calendar size={14} style={{ color: 'var(--accent)' }} />
              TWELVE WEEKS
            </div>
            <div style={{ fontSize: 'var(--fs-sm)', color: 'var(--muted)', marginBottom: 18 }}>
              Deeper green means more of your habits kept that day. {perfectDays} perfect days since{' '}
              {new Date(`${days84[0]}T00:00:00Z`).toLocaleDateString('en-US', {
                day: 'numeric',
                month: 'long',
                timeZone: 'UTC',
              })}
              .
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '40px repeat(12, 24px)', gap: 6, alignItems: 'center' }}>
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((rowLabel, rowIdx) => (
                <React.Fragment key={rowLabel}>
                  <span style={{ fontSize: 11, color: 'var(--muted)' }}>
                    {rowIdx % 2 === 0 ? rowLabel : ''}
                  </span>
                  {Array.from({ length: 12 }).map((_, colIdx) => {
                    const idx = colIdx * 7 + rowIdx;
                    const date = days84[idx];
                    const count = date ? state.habits.filter((h) => h.history[date]).length : 0;
                    const ratio = state.habits.length ? count / state.habits.length : 0;
                    const opacity = count === 0 ? 0.14 : 0.35 + ratio * 0.65;
                    return (
                      <div
                        key={colIdx}
                        onMouseEnter={() => date && setHoverDay({ date, count })}
                        onMouseLeave={() => setHoverDay(null)}
                        style={{
                          width: 22,
                          height: 22,
                          borderRadius: 6,
                          background: count > 0 ? 'var(--accent)' : 'var(--card-3)',
                          opacity,
                        }}
                      />
                    );
                  })}
                </React.Fragment>
              ))}
            </div>

            <div style={{ marginTop: 14, fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
              {hoverDay
                ? `${hoverDay.date}: ${hoverDay.count} of ${state.habits.length} habits kept`
                : 'Point at a day to see it.'}
            </div>
          </div>

          <div className="card glass">
            <div className="card-kicker" style={{ marginBottom: 14 }}>
              <BarChart2 size={14} style={{ color: 'var(--accent)' }} />
              RATE OVER TWELVE WEEKS
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {state.habits.map((h) => {
                const r84 = getRate(h, todayIso, 84);
                return (
                  <div key={h.id} style={{ display: 'grid', gridTemplateColumns: '150px 1fr 44px', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontSize: 'var(--fs-sm)' }}>{h.name}</span>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${r84}%` }} />
                    </div>
                    <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)', textAlign: 'right' }}>{r84}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* 28-Day Habit Drawer */}
      {drawerHabit && (
        <div className="drawer-backdrop" onClick={() => setDrawerHabitId(null)}>
          <div className="drawer-panel popover-surface" onClick={(e) => e.stopPropagation()}>
            <div className="card-head">
              <div>
                <h2 style={{ margin: 0, fontFamily: 'var(--font-head)', fontSize: 'var(--fs-2xl)' }}>
                  {drawerHabit.name}
                </h2>
                <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)', marginTop: 4 }}>
                  Current streak: {getCurrentStreak(drawerHabit, todayIso)} days · Best: {drawerHabit.bestStreak} days
                </div>
              </div>
              <button type="button" className="icon-btn" onClick={() => setDrawerHabitId(null)}>
                <X size={16} />
              </button>
            </div>

            <div className="card-kicker">LAST 28 DAYS (TAP TO TOGGLE)</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8 }}>
              {days28.map((d) => {
                const on = Boolean(drawerHabit.history[d]);
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleHabitDay(drawerHabit.id, d)}
                    style={{
                      height: 44,
                      borderRadius: 10,
                      border: on ? '1px solid var(--accent)' : '1px solid var(--line)',
                      background: on ? 'var(--accent-soft)' : 'var(--card-2)',
                      color: on ? 'var(--accent-text)' : 'var(--muted)',
                      fontSize: 11,
                      fontWeight: 600,
                    }}
                  >
                    {d.slice(8)}
                  </button>
                );
              })}
            </div>

            <div style={{ marginTop: 'auto', paddingTop: 16, borderTop: '1px solid var(--line)' }}>
              <button
                type="button"
                className="btn"
                style={{ color: 'var(--bad)' }}
                onClick={() => {
                  deleteHabit(drawerHabit.id);
                  setDrawerHabitId(null);
                }}
              >
                <Trash2 size={14} />
                <span>Stop tracking</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
