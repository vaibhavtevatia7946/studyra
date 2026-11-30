import React, { useMemo, useState } from 'react';
import { BarChart2, Download, Layers, Sparkles, TrendingUp } from 'lucide-react';
import { useCrestly } from '../context/CrestlyContext';
import { PageHeader } from '../components/PageHeader';
import { AREA_META, DEMO_TODAY } from '../data/seedData';
import { Area } from '../types/crestly';

function addDays(dateStr: string, delta: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return dt.toISOString().slice(0, 10);
}

function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

function formatShortDay(dateStr: string): { dow: string; label: string } {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const dows = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  const fullDows = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return {
    dow: dows[dt.getUTCDay()],
    label: `${fullDows[dt.getUTCDay()]} ${d} ${months[m - 1]}`,
  };
}

/** Build a smooth cubic bezier SVG path through points */
function smoothPath(pts: Array<{ x: number; y: number }>): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const cx = ((p0.x + p1.x) / 2).toFixed(1);
    d += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

export const InsightsPage: React.FC = () => {
  const { state, navigate, exportAllJson } = useCrestly();
  const [range, setRange] = useState<7 | 14 | 28>(7);
  const [hoveredFocusDate, setHoveredFocusDate] = useState<string | null>(null);

  const dateList = useMemo(
    () => Array.from({ length: range }, (_, idx) => addDays(DEMO_TODAY, -(range - 1 - idx))),
    [range],
  );
  const prevDateList = useMemo(
    () => Array.from({ length: range }, (_, idx) => addDays(DEMO_TODAY, -(range * 2 - 1 - idx))),
    [range],
  );

  const focusPerDay = useMemo(() => {
    return dateList.map((date) => {
      const mins = state.focusSessions
        .filter((s) => s.date === date)
        .reduce((acc, s) => acc + s.durationMinutes, 0);
      return { date, mins };
    });
  }, [dateList, state.focusSessions]);

  const totalFocusMins = useMemo(
    () => focusPerDay.reduce((acc, d) => acc + d.mins, 0),
    [focusPerDay],
  );

  const prevFocusMins = useMemo(() => {
    const set = new Set(prevDateList);
    return state.focusSessions
      .filter((s) => set.has(s.date))
      .reduce((acc, s) => acc + s.durationMinutes, 0);
  }, [prevDateList, state.focusSessions]);

  const focusDeltaPct = useMemo(() => {
    if (prevFocusMins === 0) return 0;
    return Math.round(((totalFocusMins - prevFocusMins) / prevFocusMins) * 100);
  }, [totalFocusMins, prevFocusMins]);

  const bestFocusDay = useMemo(() => {
    return focusPerDay.reduce((best, cur) => (cur.mins > best.mins ? cur : best), focusPerDay[0]);
  }, [focusPerDay]);

  const focusByArea = useMemo(() => {
    const set = new Set(dateList);
    const sums: Record<Area, number> = { work: 0, learning: 0, home: 0, health: 0, mind: 0 };
    state.focusSessions.forEach((s) => {
      if (set.has(s.date)) sums[s.area] += s.durationMinutes;
    });
    return (Object.keys(sums) as Area[])
      .map((area) => ({ area, mins: sums[area] }))
      .sort((a, b) => b.mins - a.mins);
  }, [dateList, state.focusSessions]);

  const habitsPerDay = useMemo(() => {
    return dateList.map((date, idx) => {
      const total = state.habits.length || 1;
      const done = state.habits.filter((h) => h.history[date]).length;
      const prevDate = prevDateList[idx];
      const prevDone = state.habits.filter((h) => h.history[prevDate]).length;
      return {
        date,
        pct: Math.round((done / total) * 100),
        prevPct: Math.round((prevDone / total) * 100),
      };
    });
  }, [dateList, prevDateList, state.habits]);

  const habitsKeptPct = useMemo(() => {
    if (!habitsPerDay.length) return 0;
    return Math.round(habitsPerDay.reduce((acc, d) => acc + d.pct, 0) / habitsPerDay.length);
  }, [habitsPerDay]);

  const prevHabitsKeptPct = useMemo(() => {
    if (!habitsPerDay.length) return 0;
    return Math.round(habitsPerDay.reduce((acc, d) => acc + d.prevPct, 0) / habitsPerDay.length);
  }, [habitsPerDay]);

  const habitsDelta = habitsKeptPct - prevHabitsKeptPct;

  const sleepAvg = useMemo(() => {
    const slice = state.sleepLogs.slice(0, range);
    if (!slice.length) return 0;
    return slice.reduce((acc, s) => acc + s.hours, 0) / slice.length;
  }, [state.sleepLogs, range]);

  const dailyDone = state.dailyGoals.filter((g) => g.done).length;
  const weeklyDone = state.weeklyGoals.filter((g) => g.done).length;
  const topArea = focusByArea[0]?.area ?? 'work';

  // Focus chart scale (Y-axis: 2h, 1h 30m, 1h, 30m, 0)
  const yMaxMins = Math.max(120, ...focusPerDay.map((d) => Math.ceil(d.mins / 30) * 30));
  const yFocusTicks = [yMaxMins, Math.round(yMaxMins * 0.75), Math.round(yMaxMins * 0.5), Math.round(yMaxMins * 0.25), 0];
  const goalLineMins = 100;
  const goalLineTopPct = Math.max(0, Math.min(100, ((yMaxMins - goalLineMins) / yMaxMins) * 100));

  // Habits SVG area & line paths
  const svgW = 900;
  const svgH = 170;
  const curPts = useMemo(
    () =>
      habitsPerDay.map((d, i) => ({
        x: habitsPerDay.length <= 1 ? svgW / 2 : (i / (habitsPerDay.length - 1)) * svgW,
        y: svgH - (d.pct / 100) * (svgH - 12) - 6,
      })),
    [habitsPerDay],
  );
  const prevPts = useMemo(
    () =>
      habitsPerDay.map((d, i) => ({
        x: habitsPerDay.length <= 1 ? svgW / 2 : (i / (habitsPerDay.length - 1)) * svgW,
        y: svgH - (d.prevPct / 100) * (svgH - 12) - 6,
      })),
    [habitsPerDay],
  );
  const curLinePath = smoothPath(curPts);
  const curAreaPath = curPts.length
    ? `${curLinePath} L ${curPts[curPts.length - 1].x.toFixed(1)} ${svgH} L ${curPts[0].x.toFixed(1)} ${svgH} Z`
    : '';
  const prevLinePath = smoothPath(prevPts);

  return (
    <>
      <PageHeader
        title="Insights"
        subtitle="How the days added up — so next week can be a little better."
        action={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ display: 'flex', gap: 6 }}>
              {([7, 14, 28] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  className={`chip ${range === r ? 'is-active' : ''}`}
                  onClick={() => setRange(r)}
                >
                  {r} days
                </button>
              ))}
            </div>
            <button type="button" className="btn" onClick={exportAllJson}>
              <Download size={14} />
              Export
            </button>
          </div>
        }
      />

      <div className="grid-4">
        <section className="card glass">
          <div className="card-kicker" style={{ marginBottom: 8 }}>FOCUS</div>
          <div style={{ fontSize: 'var(--fs-3xl)', fontWeight: 700, fontFamily: 'var(--font-head)' }}>
            {formatDuration(totalFocusMins)}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
            <span className="pill" style={{ padding: '2px 7px', fontSize: 11, color: focusDeltaPct >= 0 ? 'var(--good)' : 'var(--bad)' }}>
              {focusDeltaPct >= 0 ? `↑ ${focusDeltaPct}%` : `↓ ${Math.abs(focusDeltaPct)}%`}
            </span>
            <span>vs the {range} days before</span>
          </div>
        </section>

        <section className="card glass">
          <div className="card-kicker" style={{ marginBottom: 8 }}>HABITS KEPT</div>
          <div style={{ fontSize: 'var(--fs-3xl)', fontWeight: 700, fontFamily: 'var(--font-head)' }}>
            {habitsKeptPct}%
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
            <span className="pill" style={{ padding: '2px 7px', fontSize: 11, color: habitsDelta >= 0 ? 'var(--good)' : 'var(--bad)' }}>
              {habitsDelta >= 0 ? `↑ ${habitsDelta}%` : `↓ ${Math.abs(habitsDelta)}%`}
            </span>
            <span>vs before</span>
          </div>
        </section>

        <section className="card glass">
          <div className="card-kicker" style={{ marginBottom: 8 }}>WEEKLY GOALS</div>
          <div style={{ fontSize: 'var(--fs-3xl)', fontWeight: 700, fontFamily: 'var(--font-head)' }}>
            {weeklyDone} of {state.weeklyGoals.length}
          </div>
          <div style={{ marginTop: 8, fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
            {dailyDone} of {state.dailyGoals.length} done today
          </div>
        </section>

        <section className="card glass">
          <div className="card-kicker" style={{ marginBottom: 8 }}>SLEEP</div>
          <div style={{ fontSize: 'var(--fs-3xl)', fontWeight: 700, fontFamily: 'var(--font-head)' }}>
            {sleepAvg.toFixed(1)} h
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
            <span className="pill" style={{ padding: '2px 7px', fontSize: 11, color: 'var(--good)' }}>
              ↑ 2.0%
            </span>
            <span>a night on average</span>
          </div>
        </section>
      </div>

      <section className="card glass" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Sparkles size={15} style={{ color: 'var(--accent-text)', flexShrink: 0 }} />
        <p style={{ margin: 0, fontSize: 'var(--fs-sm)', lineHeight: 1.55, color: 'var(--ink-2)' }}>
          In the last {range} days you focused for <strong style={{ color: 'var(--ink)' }}>{formatDuration(totalFocusMins)}</strong>, mostly on{' '}
          <strong style={{ color: 'var(--ink)' }}>{AREA_META[topArea].label.toLowerCase()}</strong>
          {bestFocusDay && (
            <>
              ; your best day was <strong style={{ color: 'var(--ink)' }}>{formatShortDay(bestFocusDay.date).label}</strong> with{' '}
              <strong style={{ color: 'var(--ink)' }}>{formatDuration(bestFocusDay.mins)}</strong>
            </>
          )}
          . You kept <strong style={{ color: 'var(--ink)' }}>{habitsKeptPct}%</strong> of your habits and slept{' '}
          <strong style={{ color: 'var(--ink)' }}>{sleepAvg.toFixed(1)} h</strong> a night.
        </p>
      </section>

      <div className="grid-2" style={{ alignItems: 'stretch' }}>
        <section className="card glass" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div className="card-head">
            <span className="card-kicker">
              <BarChart2 size={13} />
              FOCUS PER DAY
            </span>
          </div>

          <div style={{ position: 'relative', height: 185, display: 'flex', gap: 10, paddingTop: 14 }}>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                paddingBottom: 22,
                fontSize: 'var(--fs-2xs)',
                color: 'var(--muted)',
                textAlign: 'right',
                width: 40,
              }}
            >
              {yFocusTicks.map((t, i) => (
                <span key={i}>{t === 0 ? '0' : formatDuration(t)}</span>
              ))}
            </div>

            <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column' }}>
              <div style={{ position: 'relative', flex: 1 }}>
                {yFocusTicks.map((_, i) => (
                  <div
                    key={i}
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      top: `${(i / (yFocusTicks.length - 1)) * 100}%`,
                      borderTop: '1px dashed var(--line)',
                      pointerEvents: 'none',
                    }}
                  />
                ))}

                {/* Goal dashed line */}
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: `${goalLineTopPct}%`,
                    borderTop: '1.5px dashed var(--accent-2)',
                    opacity: 0.75,
                    pointerEvents: 'none',
                  }}
                />

                <div
                  style={{
                    position: 'relative',
                    zIndex: 1,
                    height: '100%',
                    display: 'grid',
                    gridTemplateColumns: `repeat(${focusPerDay.length}, minmax(0, 1fr))`,
                    gap: range <= 14 ? 10 : 4,
                    alignItems: 'end',
                    padding: '0 6px',
                  }}
                >
                  {focusPerDay.map((d) => {
                    const pct = Math.min(100, Math.round((d.mins / yMaxMins) * 100));
                    const { label } = formatShortDay(d.date);
                    const isHovered = hoveredFocusDate === d.date;
                    return (
                      <div
                        key={d.date}
                        onMouseEnter={() => setHoveredFocusDate(d.date)}
                        onMouseLeave={() => setHoveredFocusDate(null)}
                        style={{
                          position: 'relative',
                          height: '100%',
                          display: 'flex',
                          alignItems: 'flex-end',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        {isHovered && (
                          <div
                            style={{
                              position: 'absolute',
                              bottom: `calc(${Math.max(4, pct)}% + 8px)`,
                              left: '50%',
                              transform: 'translateX(-50%)',
                              background: '#ffffff',
                              color: '#17201b',
                              padding: '5px 10px',
                              borderRadius: 10,
                              fontSize: 11,
                              lineHeight: 1.25,
                              whiteSpace: 'nowrap',
                              boxShadow: '0 8px 20px rgba(0,0,0,0.35)',
                              zIndex: 10,
                              pointerEvents: 'none',
                            }}
                          >
                            <div style={{ fontWeight: 700 }}>{formatDuration(d.mins)}</div>
                            <div style={{ fontSize: 10, opacity: 0.7 }}>{label}</div>
                          </div>
                        )}
                        <div
                          style={{
                            width: '100%',
                            maxWidth: range <= 7 ? 24 : 14,
                            height: `${Math.max(d.mins > 0 ? 6 : 2, pct)}%`,
                            borderRadius: '6px 6px 2px 2px',
                            background: d.mins > 0 ? 'var(--accent)' : 'var(--card-3)',
                            opacity: isHovered ? 1 : 0.9,
                            transition: 'height 0.25s var(--ease), opacity 0.12s ease',
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {range <= 14 && (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: `repeat(${focusPerDay.length}, minmax(0, 1fr))`,
                    gap: range <= 14 ? 10 : 4,
                    padding: '6px 6px 0',
                    textAlign: 'center',
                    fontSize: 'var(--fs-2xs)',
                    color: 'var(--muted)',
                  }}
                >
                  {focusPerDay.map((d) => {
                    const { dow } = formatShortDay(d.date);
                    return (
                      <span
                        key={d.date}
                        style={{
                          color: d.date === DEMO_TODAY ? 'var(--ink)' : 'var(--muted)',
                          fontWeight: d.date === DEMO_TODAY ? 700 : 500,
                        }}
                      >
                        {dow}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="card glass" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}>
          <div className="card-head" style={{ marginBottom: 0 }}>
            <span className="card-kicker">
              <Layers size={13} />
              FOCUS BY AREA
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {focusByArea.map(({ area, mins }) => {
              const pct = totalFocusMins > 0 ? Math.round((mins / totalFocusMins) * 100) : 0;
              return (
                <div
                  key={area}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '94px 1fr 56px',
                    alignItems: 'center',
                    gap: 12,
                    fontSize: 'var(--fs-sm)',
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: '50%',
                        background: AREA_META[area].color,
                        flexShrink: 0,
                      }}
                    />
                    {AREA_META[area].label}
                  </span>
                  <div className="progress-track" style={{ height: 7 }}>
                    <div
                      className="progress-fill"
                      style={{
                        width: `${pct}%`,
                        background: 'var(--accent)',
                      }}
                    />
                  </div>
                  <span style={{ textAlign: 'right', color: 'var(--muted)', fontSize: 'var(--fs-xs)' }}>
                    {formatDuration(mins)}
                  </span>
                </div>
              );
            })}
          </div>

          <div>
            <button
              type="button"
              onClick={() => navigate('/focus/sessions')}
              style={{
                background: 'transparent',
                border: 0,
                padding: 0,
                fontSize: 'var(--fs-xs)',
                fontWeight: 600,
                color: 'var(--accent-text)',
              }}
            >
              Every session →
            </button>
          </div>
        </section>
      </div>

      <section className="card glass">
        <div className="card-head">
          <span className="card-kicker">
            <TrendingUp size={13} />
            HABITS KEPT PER DAY
          </span>
          <div style={{ display: 'flex', gap: 14, fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 12, height: 2, background: 'var(--accent)', display: 'inline-block' }} />
              Last {range} days
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 12, borderTop: '2px dashed rgba(255,255,255,0.55)', display: 'inline-block' }} />
              The {range} before
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'stretch' }}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              fontSize: 'var(--fs-2xs)',
              color: 'var(--muted)',
              paddingBottom: 20,
              width: 32,
              textAlign: 'right',
            }}
          >
            <span>100%</span>
            <span>50%</span>
            <span>0%</span>
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <svg viewBox={`0 0 ${svgW} ${svgH}`} style={{ width: '100%', height: 170, overflow: 'visible' }} preserveAspectRatio="none">
              <defs>
                <linearGradient id="habitsAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <line x1="0" y1="6" x2={svgW} y2="6" stroke="var(--line)" strokeDasharray="4 4" />
              <line x1="0" y1={svgH / 2} x2={svgW} y2={svgH / 2} stroke="var(--line)" strokeDasharray="4 4" />
              <line x1="0" y1={svgH - 2} x2={svgW} y2={svgH - 2} stroke="var(--line)" strokeDasharray="4 4" />

              {curAreaPath && <path d={curAreaPath} fill="url(#habitsAreaGrad)" />}
              {prevLinePath && (
                <path
                  d={prevLinePath}
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.5)"
                  strokeWidth="2"
                  strokeDasharray="5 5"
                />
              )}
              {curLinePath && (
                <path d={curLinePath} fill="none" stroke="var(--accent)" strokeWidth="2.5" />
              )}
            </svg>

            {range <= 14 && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  paddingTop: 6,
                  fontSize: 'var(--fs-2xs)',
                  color: 'var(--muted)',
                }}
              >
                {habitsPerDay.map((d) => (
                  <span key={d.date}>{formatShortDay(d.date).dow}</span>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
};
