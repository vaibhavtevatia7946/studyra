import React, { useMemo, useState } from 'react';
import {
  Plus,
  ChevronLeft,
  ChevronRight,
  Calendar,
  List,
  Layers,
  Check,
  Trash2,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { useCrestly } from '../context/CrestlyContext';
import { AREA_META } from '../data/seedData';
import { Area } from '../types/crestly';
import { addDays, formatTime24 } from '../utils/date';

function formatHourRange(startHour: number, durationMinutes: number): string {
  const startTotal = Math.round(startHour * 60);
  const endTotal = startTotal + durationMinutes;
  const fmt = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  return `${fmt(startTotal)}–${fmt(endTotal)}`;
}

export const PlannerPage: React.FC = () => {
  const {
    state,
    now,
    todayIso,
    plannerDate: selectedDate,
    setPlannerDate: setSelectedDate,
    route,
    navigate,
    setNewModal,
    updatePlannerBlock,
    deletePlannerBlock,
  } = useCrestly();

  const tab = route.endsWith('/week')
    ? 'week'
    : route.endsWith('/month')
    ? 'month'
    : 'day';

  const [monthCursor, setMonthCursor] = useState(() => ({
    year: now.getFullYear(),
    month: now.getMonth(),
  }));
  const [dragState, setDragState] = useState<{
    id: string;
    startY: number;
    originHour: number;
    previewHour: number;
  } | null>(null);
  const nowHour = now.getHours() + now.getMinutes() / 60;
  const nowLabel = formatTime24(now);

  const dayBlocks = useMemo(
    () =>
      state.blocks
        .filter((b) => b.date === selectedDate)
        .sort((a, b) => a.startHour - b.startHour),
    [state.blocks, selectedDate]
  );

  const totalHours = (dayBlocks.reduce((s, b) => s + b.durationMinutes, 0) / 60).toFixed(1);
  const doneBlocks = dayBlocks.filter((b) => b.done).length;

  const dayEvents = state.events.filter((e) => e.date === selectedDate);

  const byArea = useMemo(() => {
    const map: Partial<Record<Area, number>> = {};
    dayBlocks.forEach((b) => {
      map[b.area] = (map[b.area] || 0) + b.durationMinutes;
    });
    return (Object.keys(map) as Area[]).map((a) => ({
      area: a,
      hours: ((map[a] || 0) / 60).toFixed(1),
    }));
  }, [dayBlocks]);

  const weekDates = useMemo(() => {
    const dt = new Date(`${selectedDate}T00:00:00Z`);
    const offsetMon = (dt.getUTCDay() + 6) % 7;
    const mon = addDays(selectedDate, -offsetMon);
    return Array.from({ length: 7 }).map((_, i) => {
      const iso = addDays(mon, i);
      const dObj = new Date(`${iso}T00:00:00Z`);
      return {
        iso,
        dow: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'][i],
        dayNum: dObj.getUTCDate(),
      };
    });
  }, [selectedDate]);

  const monthCells = useMemo(() => {
    const first = new Date(Date.UTC(monthCursor.year, monthCursor.month, 1));
    const offset = (first.getUTCDay() + 6) % 7;
    const start = new Date(Date.UTC(monthCursor.year, monthCursor.month, 1 - offset));
    return Array.from({ length: 35 }).map((_, i) => {
      const dt = new Date(start.getTime() + i * 86400000);
      const iso = dt.toISOString().slice(0, 10);
      return {
        iso,
        num: dt.getUTCDate(),
        inMonth: dt.getUTCMonth() === monthCursor.month,
        events: state.events.filter((e) => e.date === iso),
      };
    });
  }, [monthCursor, state.events]);

  const formattedDayTitle = new Date(`${selectedDate}T00:00:00Z`).toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

  const hoursList = Array.from({ length: 18 }).map((_, i) => i + 5); // 05:00..22:00
  const pxPerHour = 48;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--gap)' }}>
      <PageHeader
        title="Planner"
        subtitle="Give each hour a job — and leave a few empty on purpose."
        action={
          <button type="button" className="btn btn--primary" onClick={() => setNewModal('block')}>
            <Plus size={15} />
            <span>Plan a block</span>
          </button>
        }
        tabs={[
          { id: 'day', label: 'Day', path: '/planner/day' },
          { id: 'week', label: 'Week', path: '/planner/week' },
          { id: 'month', label: 'Month', path: '/planner/month' },
        ]}
        activeTab={tab}
        onTabClick={navigate}
      />

      {tab === 'day' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.5fr) 360px', gap: 'var(--gap)', alignItems: 'start' }}>
          {/* Time Grid */}
          <div className="card glass">
            <div className="card-head">
              <span className="card-kicker">
                <Calendar size={14} style={{ color: 'var(--accent)' }} />
                TIME GRID
              </span>
              <button type="button" className="btn btn--primary btn--sm" onClick={() => setNewModal('block')}>
                <Plus size={14} />
                <span>Block</span>
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <button type="button" className="icon-btn" onClick={() => setSelectedDate(addDays(selectedDate, -1))}>
                <ChevronLeft size={16} />
              </button>
              <strong style={{ fontSize: 'var(--fs-md)' }}>{formattedDayTitle}</strong>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className="icon-btn" onClick={() => setSelectedDate(addDays(selectedDate, 1))}>
                  <ChevronRight size={16} />
                </button>
                <button type="button" className="btn btn--sm" onClick={() => setSelectedDate(todayIso)}>
                  Today
                </button>
              </div>
            </div>

            <div style={{ position: 'relative', height: hoursList.length * pxPerHour, borderTop: '1px solid var(--line)' }}>
              {hoursList.map((h, i) => (
                <div
                  key={h}
                  style={{
                    position: 'absolute',
                    top: i * pxPerHour,
                    left: 0,
                    right: 0,
                    height: pxPerHour,
                    borderBottom: '1px solid var(--line)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    paddingTop: 4,
                  }}
                >
                  <span style={{ width: 52, fontSize: 11, color: 'var(--muted)' }}>
                    {String(h).padStart(2, '0')}:00
                  </span>
                </div>
              ))}

              {/* Live Now line */}
              {selectedDate === todayIso && nowHour >= 5 && nowHour <= 22.5 && (
                <div
                  style={{
                    position: 'absolute',
                    left: 52,
                    right: 0,
                    top: (nowHour - 5) * pxPerHour,
                    borderTop: '2px solid var(--accent)',
                    zIndex: 5,
                    pointerEvents: 'none',
                  }}
                >
                  <span
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: -22,
                      padding: '2px 7px',
                      borderRadius: 6,
                      background: 'var(--accent)',
                      color: 'var(--on-accent)',
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  >
                    {nowLabel}
                  </span>
                </div>
              )}

              {/* Blocks (drag vertically or use ArrowUp/ArrowDown to nudge by 15 min) */}
              {dayBlocks.map((b) => {
                const effectiveHour = dragState?.id === b.id ? dragState.previewHour : b.startHour;
                const top = Math.max(0, (effectiveHour - 5) * pxPerHour + 2);
                const height = Math.max(28, (b.durationMinutes / 60) * pxPerHour - 4);
                const areaColor = AREA_META[b.area].color;
                return (
                  <div
                    key={b.id}
                    tabIndex={0}
                    role="group"
                    aria-label={`${b.title}, ${formatHourRange(effectiveHour, b.durationMinutes)}. Use arrow keys or drag to move.`}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                        e.preventDefault();
                        const delta = e.key === 'ArrowUp' ? -0.25 : 0.25;
                        const next = Math.max(5, Math.min(21.75, Math.round((b.startHour + delta) * 4) / 4));
                        updatePlannerBlock(b.id, { startHour: next });
                      }
                    }}
                    onPointerDown={(e) => {
                      if ((e.target as HTMLElement).closest('button')) return;
                      e.currentTarget.setPointerCapture(e.pointerId);
                      setDragState({
                        id: b.id,
                        startY: e.clientY,
                        originHour: b.startHour,
                        previewHour: b.startHour,
                      });
                    }}
                    onPointerMove={(e) => {
                      if (!dragState || dragState.id !== b.id) return;
                      const deltaHours = (e.clientY - dragState.startY) / pxPerHour;
                      const snapped = Math.max(
                        5,
                        Math.min(21.75, Math.round((dragState.originHour + deltaHours) * 4) / 4)
                      );
                      setDragState((prev) => (prev ? { ...prev, previewHour: snapped } : null));
                    }}
                    onPointerUp={() => {
                      if (!dragState || dragState.id !== b.id) return;
                      if (dragState.previewHour !== b.startHour) {
                        updatePlannerBlock(b.id, { startHour: dragState.previewHour });
                      }
                      setDragState(null);
                    }}
                    onPointerCancel={() => setDragState(null)}
                    style={{
                      position: 'absolute',
                      left: 56,
                      right: 6,
                      top,
                      height,
                      borderRadius: 10,
                      padding: '6px 12px',
                      background: 'var(--card-2)',
                      borderLeft: `3px solid ${areaColor}`,
                      boxShadow: dragState?.id === b.id ? '0 8px 20px rgba(0,0,0,0.35), inset 0 0 0 1px var(--accent)' : 'inset 0 0 0 1px var(--line)',
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      gap: 8,
                      cursor: dragState?.id === b.id ? 'grabbing' : 'grab',
                      userSelect: 'none',
                      touchAction: 'none',
                      zIndex: dragState?.id === b.id ? 6 : 2,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 'var(--fs-sm)', fontWeight: 600 }}>{b.title}</div>
                      {height >= 44 && (
                        <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                          {formatHourRange(effectiveHour, b.durationMinutes)}
                        </div>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ width: 24, height: 24, background: 'transparent' }}
                        onClick={() => updatePlannerBlock(b.id, { done: !b.done })}
                        aria-label="Toggle block done"
                      >
                        <Check size={13} style={{ color: b.done ? 'var(--accent)' : 'var(--muted)' }} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ width: 24, height: 24, background: 'transparent' }}
                        onClick={() => deletePlannerBlock(b.id)}
                        aria-label="Remove block"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Summary */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--gap)' }}>
            <div className="card glass">
              <div className="card-kicker" style={{ marginBottom: 6 }}>
                <List size={14} style={{ color: 'var(--accent)' }} />
                THE DAY
              </div>
              <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)', marginBottom: 14 }}>
                {dayBlocks.length} blocks · {totalHours} h planned · {doneBlocks} done
              </div>
              <div className="plan-list">
                {dayBlocks.map((b, idx) => (
                  <div key={b.id} className="plan-row">
                    <span className="plan-time">
                      {String(Math.floor(b.startHour)).padStart(2, '0')}:
                      {String(Math.round((b.startHour % 1) * 60)).padStart(2, '0')}
                    </span>
                    <span className="plan-dot" style={{ background: AREA_META[b.area].color }} />
                    <div>
                      <div style={{ fontSize: 'var(--fs-sm)', fontWeight: 600 }}>{b.title}</div>
                      <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                        {formatHourRange(b.startHour, b.durationMinutes)} · {b.durationMinutes} min
                      </div>
                    </div>
                    {idx === 0 && selectedDate === todayIso && <span className="now-pill">Now</span>}
                  </div>
                ))}
              </div>
            </div>

            <div className="card glass">
              <div className="card-kicker" style={{ marginBottom: 10 }}>
                <Calendar size={14} style={{ color: 'var(--accent)' }} />
                EVENTS
              </div>
              {dayEvents.length === 0 ? (
                <div style={{ fontSize: 'var(--fs-sm)', color: 'var(--muted)' }}>No events today</div>
              ) : (
                dayEvents.map((ev) => (
                  <div key={ev.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 0' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 7, height: 7, borderRadius: '50%', background: AREA_META[ev.area].color }} />
                      <span style={{ fontSize: 'var(--fs-sm)', color: 'var(--muted)' }}>{ev.time || 'All day'}</span>
                    </div>
                    <strong style={{ fontSize: 'var(--fs-sm)' }}>{ev.title}</strong>
                  </div>
                ))
              )}
            </div>

            <div className="card glass">
              <div className="card-kicker" style={{ marginBottom: 10 }}>
                <Layers size={14} style={{ color: 'var(--accent)' }} />
                BY AREA
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {byArea.map((a) => (
                  <div key={a.area} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 7, height: 7, borderRadius: '50%', background: AREA_META[a.area].color }} />
                      <span style={{ fontSize: 'var(--fs-sm)' }}>{AREA_META[a.area].label}</span>
                    </div>
                    <span style={{ fontSize: 'var(--fs-sm)', color: 'var(--muted)' }}>{a.hours} h</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'week' && (
        <div className="card glass">
          <div className="card-head">
            <span className="card-kicker">
              <Calendar size={14} style={{ color: 'var(--accent)' }} />
              THE WEEK
            </span>
            <button type="button" className="btn btn--primary btn--sm" onClick={() => setNewModal('block')}>
              <Plus size={14} />
              <span>Block</span>
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <button type="button" className="icon-btn" onClick={() => setSelectedDate(addDays(selectedDate, -7))}>
              <ChevronLeft size={16} />
            </button>
            <strong style={{ fontSize: 'var(--fs-md)' }}>
              Week of{' '}
              {new Date(`${weekDates[0].iso}T00:00:00Z`).toLocaleDateString('en-US', {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
                timeZone: 'UTC',
              })}
            </strong>
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="button" className="icon-btn" onClick={() => setSelectedDate(addDays(selectedDate, 7))}>
                <ChevronRight size={16} />
              </button>
              <button type="button" className="btn btn--sm" onClick={() => setSelectedDate(todayIso)}>
                Today
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(120px, 1fr))', gap: 10, overflowX: 'auto' }}>
            {weekDates.map((wd) => {
              const isToday = wd.iso === todayIso;
              const list = state.blocks
                .filter((b) => b.date === wd.iso)
                .sort((a, b) => a.startHour - b.startHour);
              return (
                <div key={wd.iso} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDate(wd.iso);
                      navigate('/planner/day');
                    }}
                    style={{
                      padding: '8px 6px',
                      borderRadius: 10,
                      border: 0,
                      background: isToday ? 'var(--accent)' : 'var(--card-2)',
                      color: isToday ? 'var(--on-accent)' : 'var(--ink)',
                      textAlign: 'center',
                    }}
                  >
                    <div style={{ fontSize: 10, fontWeight: 700 }}>{wd.dow}</div>
                    <div style={{ fontSize: 16, fontWeight: 700 }}>{wd.dayNum}</div>
                  </button>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minHeight: 280 }}>
                    {list.map((b) => (
                      <div
                        key={b.id}
                        style={{
                          padding: '8px 10px',
                          borderRadius: 10,
                          background: 'var(--card-2)',
                          borderLeft: `3px solid ${AREA_META[b.area].color}`,
                          boxShadow: 'inset 0 0 0 1px var(--line)',
                        }}
                      >
                        <div style={{ fontSize: 'var(--fs-xs)', fontWeight: 600 }}>{b.title}</div>
                        <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>
                          {String(Math.floor(b.startHour)).padStart(2, '0')}:
                          {String(Math.round((b.startHour % 1) * 60)).padStart(2, '0')}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'month' && (
        <div className="card glass">
          <div className="card-head">
            <span className="card-kicker">
              <Calendar size={14} style={{ color: 'var(--accent)' }} />
              THE MONTH
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <button
              type="button"
              className="icon-btn"
              onClick={() =>
                setMonthCursor((c) => (c.month === 0 ? { year: c.year - 1, month: 11 } : { ...c, month: c.month - 1 }))
              }
            >
              <ChevronLeft size={16} />
            </button>
            <strong style={{ letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              {new Date(Date.UTC(monthCursor.year, monthCursor.month, 1)).toLocaleDateString('en-US', {
                month: 'long',
                year: 'numeric',
                timeZone: 'UTC',
              })}
            </strong>
            <button
              type="button"
              className="icon-btn"
              onClick={() =>
                setMonthCursor((c) => (c.month === 11 ? { year: c.year + 1, month: 0 } : { ...c, month: c.month + 1 }))
              }
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 8 }}>
            {['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map((d) => (
              <div key={d} className="cal-dow" style={{ textAlign: 'center' }}>
                {d}
              </div>
            ))}
            {monthCells.map((cell) => {
              const isToday = cell.iso === todayIso;
              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => {
                    setSelectedDate(cell.iso);
                    navigate('/planner/day');
                  }}
                  style={{
                    minHeight: 86,
                    padding: 8,
                    borderRadius: 12,
                    border: isToday ? '1px solid var(--accent)' : '1px solid var(--line)',
                    background: 'var(--card-2)',
                    opacity: cell.inMonth ? 1 : 0.45,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    gap: 6,
                    textAlign: 'left',
                  }}
                >
                  <span
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      background: isToday ? 'var(--accent)' : 'transparent',
                      color: isToday ? 'var(--on-accent)' : 'var(--ink)',
                      fontSize: 'var(--fs-xs)',
                      fontWeight: 700,
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    {cell.num}
                  </span>
                  {cell.events.slice(0, 2).map((ev) => (
                    <span
                      key={ev.id}
                      style={{
                        width: '100%',
                        padding: '2px 6px',
                        borderRadius: 6,
                        background: 'var(--card-3)',
                        borderLeft: `2px solid ${AREA_META[ev.area].color}`,
                        fontSize: 11,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {ev.time ? `${ev.time} ` : ''}
                      {ev.title}
                    </span>
                  ))}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
