import React, { useMemo, useState } from 'react';
import { BarChart2, Droplet, GlassWater, Minus, Moon, Plus, RotateCcw, Smile } from 'lucide-react';
import { useCrestly } from '../context/CrestlyContext';
import { PageHeader } from '../components/PageHeader';
import { DEMO_TODAY, MOOD_LABELS } from '../data/seedData';
import { MoodLevel } from '../types/crestly';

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

function formatHoursMinutes(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${h} h ${m} min`;
}

export const WellnessPage: React.FC = () => {
  const {
    state,
    route,
    navigate,
    addWaterGlass,
    setWaterCount,
    adjustWaterGoal,
    saveSleepLog,
    logMood,
  } = useCrestly();

  const activeTab = useMemo(() => {
    if (route.startsWith('/wellness/sleep')) return 'sleep';
    if (route.startsWith('/wellness/mood')) return 'mood';
    return 'water';
  }, [route]);

  const tabs = [
    { id: 'water', label: 'Water', path: '/wellness/water' },
    { id: 'sleep', label: 'Sleep', path: '/wellness/sleep' },
    { id: 'mood', label: 'Mood', path: '/wellness/mood' },
  ];

  // Water data
  const todayWater = state.waterDays.find((w) => w.date === DEMO_TODAY)?.glasses ?? 0;
  const waterGoal = state.waterGoal;
  const waterSeries = useMemo(() => [...state.waterDays].slice(0, 14).reverse(), [state.waterDays]);
  const waterGoalMetCount = useMemo(
    () => waterSeries.filter((w) => w.glasses >= waterGoal).length,
    [waterSeries, waterGoal],
  );
  const [selectedWaterDay, setSelectedWaterDay] = useState<string | null>(null);

  const waterPct = Math.min(1, waterGoal > 0 ? todayWater / waterGoal : 0);
  const ringR = 54;
  const ringCirc = 2 * Math.PI * ringR;
  const yMax = Math.max(waterGoal, 8);
  const yTicks = [yMax, Math.round(yMax * 0.75), Math.round(yMax * 0.5), Math.round(yMax * 0.25), 0];

  // Sleep state
  const latestSleep = state.sleepLogs[0] ?? {
    date: DEMO_TODAY,
    hours: 7.4,
    bed: '23:05',
    woke: '06:29',
    rested: 4 as MoodLevel,
  };
  const [sleepHours, setSleepHours] = useState(String(latestSleep.hours));
  const [sleepBed, setSleepBed] = useState(latestSleep.bed);
  const [sleepWoke, setSleepWoke] = useState(latestSleep.woke);
  const [sleepRested, setSleepRested] = useState<MoodLevel>(latestSleep.rested);
  const [sleepChartMode, setSleepChartMode] = useState<'hours' | 'rested'>('hours');

  const sleepSeries = useMemo(() => [...state.sleepLogs].slice(0, 30).reverse(), [state.sleepLogs]);
  const sleepAvg7 = useMemo(() => {
    const slice = state.sleepLogs.slice(0, 7);
    if (!slice.length) return 0;
    return slice.reduce((acc, s) => acc + s.hours, 0) / slice.length;
  }, [state.sleepLogs]);
  const sleepAvg30 = useMemo(() => {
    const slice = state.sleepLogs.slice(0, 30);
    if (!slice.length) return 0;
    return slice.reduce((acc, s) => acc + s.hours, 0) / slice.length;
  }, [state.sleepLogs]);
  const bestSleepDay = useMemo(() => {
    if (!state.sleepLogs.length) return null;
    return state.sleepLogs.reduce((best, cur) => (cur.hours > best.hours ? cur : best), state.sleepLogs[0]);
  }, [state.sleepLogs]);

  // Mood state
  const todayMood = state.moodLogs.find((m) => m.date === DEMO_TODAY);
  const [moodPick, setMoodPick] = useState<MoodLevel>(todayMood?.level ?? 4);
  const [moodNote, setMoodNote] = useState(todayMood?.note ?? '');

  const moodSeries = useMemo(() => [...state.moodLogs].slice(0, 30).reverse(), [state.moodLogs]);
  const moodAvg = useMemo(() => {
    if (!state.moodLogs.length) return 0;
    return state.moodLogs.reduce((acc, m) => acc + m.level, 0) / state.moodLogs.length;
  }, [state.moodLogs]);
  const moodGoodPct = useMemo(() => {
    if (!state.moodLogs.length) return 0;
    const good = state.moodLogs.filter((m) => m.level >= 4).length;
    return Math.round((good / state.moodLogs.length) * 100);
  }, [state.moodLogs]);

  return (
    <>
      <PageHeader
        title="Wellness"
        subtitle="Water, sleep and mood — the quiet things that decide how the day goes."
        tabs={tabs}
        activeTab={activeTab}
        onTabClick={(path) => navigate(path)}
      />

      {activeTab === 'water' && (
        <div className="grid-2" style={{ alignItems: 'stretch' }}>
          <section className="card glass" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 18 }}>
            <div className="card-head" style={{ marginBottom: 0 }}>
              <span className="card-kicker">
                <Droplet size={13} />
                TODAY
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 22, flexWrap: 'wrap' }}>
              <div className="ring-wrap" style={{ width: 132, height: 132, flexShrink: 0 }}>
                <svg width="132" height="132" viewBox="0 0 132 132">
                  <circle cx="66" cy="66" r={ringR} fill="none" stroke="var(--card-3)" strokeWidth="10" />
                  <circle
                    cx="66"
                    cy="66"
                    r={ringR}
                    fill="none"
                    stroke="var(--accent-2)"
                    strokeWidth="10"
                    strokeDasharray={ringCirc}
                    strokeDashoffset={ringCirc * (1 - waterPct)}
                    strokeLinecap="round"
                    transform="rotate(-90 66 66)"
                    style={{ transition: 'stroke-dashoffset 0.35s var(--ease)' }}
                  />
                </svg>
                <div className="ring-center">
                  <div style={{ fontFamily: 'var(--font-head)', fontSize: 'var(--fs-3xl)', fontWeight: 700, lineHeight: 1 }}>
                    {todayWater}
                    <span style={{ fontSize: 'var(--fs-sm)', fontWeight: 500, color: 'var(--muted)' }}> / {waterGoal}</span>
                  </div>
                  <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)', marginTop: 4 }}>glasses</div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1, minWidth: 180 }}>
                <div style={{ fontFamily: 'var(--font-head)', fontSize: 'var(--fs-3xl)', fontWeight: 700, lineHeight: 1.1 }}>
                  {todayWater * 250} ml
                </div>
                <div style={{ fontSize: 'var(--fs-sm)', color: 'var(--muted)' }}>
                  {todayWater >= waterGoal
                    ? 'Daily hydration goal reached.'
                    : `${waterGoal - todayWater} more glasses to go.`}
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn--primary" onClick={() => addWaterGlass(1)}>
                    <Plus size={15} />
                    Add a glass
                  </button>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => addWaterGlass(-1)}
                    disabled={todayWater <= 0}
                  >
                    <RotateCcw size={14} />
                    Undo
                  </button>
                </div>
              </div>
            </div>

            <div
              role="group"
              aria-label={`${todayWater} of ${waterGoal} glasses today`}
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${Math.min(waterGoal, 8)}, minmax(0, 1fr))`,
                gap: 8,
              }}
            >
              {Array.from({ length: waterGoal }).map((_, idx) => {
                const filled = idx < todayWater;
                return (
                  <button
                    key={idx}
                    type="button"
                    className={`glass-btn ${filled ? 'is-full' : ''}`}
                    aria-label={filled ? `Glass ${idx + 1}, drunk` : `Glass ${idx + 1}`}
                    aria-pressed={filled}
                    onClick={() => setWaterCount(idx + 1 === todayWater ? idx : idx + 1)}
                  >
                    <GlassWater size={18} />
                  </button>
                );
              })}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingTop: 12,
                borderTop: '1px solid var(--line)',
              }}
            >
              <span style={{ fontSize: 'var(--fs-sm)', color: 'var(--muted)' }}>Daily goal</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }} role="group" aria-label="glasses">
                <button
                  type="button"
                  className="stepper-btn"
                  aria-label="One fewer glasses"
                  onClick={() => adjustWaterGoal(-1)}
                  disabled={waterGoal <= 4}
                >
                  <Minus size={13} />
                </button>
                <span style={{ fontSize: 'var(--fs-sm)', fontWeight: 600, minWidth: 66, textAlign: 'center' }}>
                  {waterGoal} glasses
                </span>
                <button
                  type="button"
                  className="stepper-btn"
                  aria-label="One more glasses"
                  onClick={() => adjustWaterGoal(1)}
                  disabled={waterGoal >= 14}
                  style={{
                    background: 'var(--accent)',
                    borderColor: 'var(--accent)',
                    color: 'var(--on-accent)',
                  }}
                >
                  <Plus size={13} />
                </button>
              </div>
            </div>
          </section>

          <section className="card glass" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12 }}>
            <div>
              <div className="card-head" style={{ marginBottom: 4 }}>
                <span className="card-kicker">
                  <BarChart2 size={13} />
                  TWO WEEKS
                </span>
                {selectedWaterDay && (
                  <span className="pill" style={{ fontSize: 'var(--fs-2xs)', color: 'var(--accent-2-text)' }}>
                    {formatShortDay(selectedWaterDay).label}:{' '}
                    {waterSeries.find((w) => w.date === selectedWaterDay)?.glasses ?? 0} glasses
                  </span>
                )}
              </div>
              <div style={{ fontSize: 'var(--fs-sm)', color: 'var(--muted)' }}>
                Goal met on {waterGoalMetCount} of {waterSeries.length} days.
              </div>
            </div>

            <div style={{ position: 'relative', height: 220, display: 'flex', gap: 10, paddingTop: 10 }}>
              {/* Y Axis labels */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  paddingBottom: 22,
                  fontSize: 'var(--fs-2xs)',
                  color: 'var(--muted)',
                  textAlign: 'right',
                  width: 16,
                }}
              >
                {yTicks.map((t, i) => (
                  <span key={i}>{t}</span>
                ))}
              </div>

              {/* Bars + horizontal gridlines */}
              <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div style={{ position: 'relative', flex: 1 }}>
                  {yTicks.map((_, i) => (
                    <div
                      key={i}
                      style={{
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        top: `${(i / (yTicks.length - 1)) * 100}%`,
                        borderTop: i === 0 ? '1px dashed var(--accent-2)' : '1px dashed var(--line)',
                        opacity: i === 0 ? 0.65 : 0.7,
                        pointerEvents: 'none',
                      }}
                    />
                  ))}

                  <div
                    role="group"
                    aria-label="Glasses per day, last 14 days"
                    style={{
                      position: 'relative',
                      zIndex: 1,
                      height: '100%',
                      display: 'grid',
                      gridTemplateColumns: `repeat(${waterSeries.length}, minmax(0, 1fr))`,
                      gap: 8,
                      alignItems: 'end',
                      padding: '0 4px',
                    }}
                  >
                    {waterSeries.map((day) => {
                      const { label } = formatShortDay(day.date);
                      const pct = Math.min(100, Math.round((day.glasses / yMax) * 100));
                      const met = day.glasses >= waterGoal;
                      const isSelected = selectedWaterDay === day.date;
                      return (
                        <button
                          key={day.date}
                          type="button"
                          aria-label={`${label}: ${day.glasses}`}
                          title={`${label}: ${day.glasses} glasses`}
                          onClick={() => setSelectedWaterDay(isSelected ? null : day.date)}
                          style={{
                            height: '100%',
                            display: 'flex',
                            alignItems: 'flex-end',
                            justifyContent: 'center',
                            background: 'transparent',
                            border: 0,
                            padding: 0,
                          }}
                        >
                          <div
                            style={{
                              width: '100%',
                              maxWidth: 22,
                              height: `${Math.max(8, pct)}%`,
                              borderRadius: '6px 6px 2px 2px',
                              background: 'var(--accent-2)',
                              opacity: isSelected ? 1 : met ? 0.96 : 0.78,
                              boxShadow: isSelected ? '0 0 0 2px var(--ink)' : 'none',
                              transition: 'height 0.25s var(--ease), opacity 0.15s ease',
                            }}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* X axis labels */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: `repeat(${waterSeries.length}, minmax(0, 1fr))`,
                    gap: 8,
                    padding: '6px 4px 0',
                    textAlign: 'center',
                    fontSize: 'var(--fs-2xs)',
                    color: 'var(--muted)',
                  }}
                >
                  {waterSeries.map((day) => {
                    const { dow } = formatShortDay(day.date);
                    return (
                      <span
                        key={day.date}
                        style={{
                          color: day.date === DEMO_TODAY ? 'var(--ink)' : 'var(--muted)',
                          fontWeight: day.date === DEMO_TODAY ? 700 : 500,
                        }}
                      >
                        {dow}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {activeTab === 'sleep' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--gap)' }}>
          <div className="grid-2">
            <section className="card glass">
              <div className="card-head">
                <span className="card-kicker">
                  <Moon size={13} />
                  LAST NIGHT
                </span>
              </div>
              <div style={{ fontSize: 'var(--fs-3xl)', fontWeight: 700, fontFamily: 'var(--font-head)', marginBottom: 4 }}>
                {formatHoursMinutes(latestSleep.hours)}
              </div>
              <div style={{ fontSize: 'var(--fs-sm)', color: 'var(--muted)', marginBottom: 16 }}>
                {latestSleep.bed} → {latestSleep.woke} · Rested: {MOOD_LABELS[latestSleep.rested]}
              </div>
              <div className="grid-2" style={{ gap: 10 }}>
                <div style={{ padding: 12, borderRadius: 'var(--r-md)', background: 'var(--card-2)' }}>
                  <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>7-night average</div>
                  <div style={{ fontSize: 'var(--fs-xl)', fontWeight: 700 }}>{sleepAvg7.toFixed(1)} h</div>
                </div>
                <div style={{ padding: 12, borderRadius: 'var(--r-md)', background: 'var(--card-2)' }}>
                  <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>30 nights</div>
                  <div style={{ fontSize: 'var(--fs-xl)', fontWeight: 700 }}>{sleepAvg30.toFixed(1)} h</div>
                </div>
              </div>
            </section>

            <section className="card glass">
              <div className="card-head">
                <span className="card-kicker">LOG LAST NIGHT</span>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const h = parseFloat(sleepHours);
                  if (!Number.isFinite(h) || h <= 0) return;
                  saveSleepLog(h, sleepBed, sleepWoke, sleepRested);
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
              >
                <div className="grid-3" style={{ gap: 10 }}>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
                    <span>Hours</span>
                    <input
                      className="input"
                      type="number"
                      step="0.1"
                      min="1"
                      max="16"
                      value={sleepHours}
                      onChange={(e) => setSleepHours(e.target.value)}
                    />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
                    <span>Bed</span>
                    <input
                      className="input"
                      type="text"
                      value={sleepBed}
                      onChange={(e) => setSleepBed(e.target.value)}
                    />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
                    <span>Woke</span>
                    <input
                      className="input"
                      type="text"
                      value={sleepWoke}
                      onChange={(e) => setSleepWoke(e.target.value)}
                    />
                  </label>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>How rested?</span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {([1, 2, 3, 4, 5] as MoodLevel[]).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        className={`chip ${sleepRested === lvl ? 'is-active' : ''}`}
                        onClick={() => setSleepRested(lvl)}
                      >
                        {MOOD_LABELS[lvl]}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button type="submit" className="btn btn--primary">
                    Save
                  </button>
                </div>
              </form>
            </section>
          </div>

          <section className="card glass">
            <div className="card-head">
              <span className="card-kicker">THIRTY NIGHTS</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                {bestSleepDay && (
                  <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
                    Best: {formatShortDay(bestSleepDay.date).label} ({bestSleepDay.hours.toFixed(1)} h)
                  </span>
                )}
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className={`chip ${sleepChartMode === 'hours' ? 'is-active' : ''}`}
                    onClick={() => setSleepChartMode('hours')}
                  >
                    Hours
                  </button>
                  <button
                    type="button"
                    className={`chip ${sleepChartMode === 'rested' ? 'is-active' : ''}`}
                    onClick={() => setSleepChartMode('rested')}
                  >
                    Rested
                  </button>
                </div>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${sleepSeries.length}, minmax(0, 1fr))`,
                gap: 4,
                alignItems: 'end',
                height: 150,
                paddingTop: 12,
              }}
            >
              {sleepSeries.map((s) => {
                const pct =
                  sleepChartMode === 'hours'
                    ? Math.min(100, Math.round((s.hours / 9.5) * 100))
                    : Math.round((s.rested / 5) * 100);
                const info = formatShortDay(s.date);
                return (
                  <div
                    key={s.date}
                    title={`${info.label}: ${s.hours} h · ${MOOD_LABELS[s.rested]}`}
                    style={{
                      height: `${Math.max(12, pct)}%`,
                      borderRadius: '4px 4px 2px 2px',
                      background:
                        sleepChartMode === 'hours'
                          ? s.hours >= 7.5
                            ? 'var(--accent)'
                            : 'var(--accent-2)'
                          : 'var(--accent)',
                      opacity: s.date === DEMO_TODAY ? 1 : 0.78,
                    }}
                  />
                );
              })}
            </div>
          </section>
        </div>
      )}

      {activeTab === 'mood' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--gap)' }}>
          <div className="grid-2">
            <section className="card glass">
              <div className="card-head">
                <span className="card-kicker">
                  <Smile size={13} />
                  HOW ARE YOU TODAY?
                </span>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
                {([1, 2, 3, 4, 5] as MoodLevel[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    className={`chip ${moodPick === lvl ? 'is-active' : ''}`}
                    onClick={() => setMoodPick(lvl)}
                  >
                    {MOOD_LABELS[lvl]}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  logMood(moodPick, moodNote);
                }}
                style={{ display: 'flex', gap: 10 }}
              >
                <input
                  className="input"
                  type="text"
                  placeholder="A line about it (optional)"
                  value={moodNote}
                  onChange={(e) => setMoodNote(e.target.value)}
                />
                <button type="submit" className="btn btn--primary" style={{ whiteSpace: 'nowrap' }}>
                  Log mood
                </button>
              </form>
            </section>

            <section className="card glass">
              <div className="card-head">
                <span className="card-kicker">THIRTY DAYS</span>
              </div>
              <div className="grid-3" style={{ gap: 10, marginBottom: 14 }}>
                <div style={{ padding: 10, borderRadius: 'var(--r-md)', background: 'var(--card-2)' }}>
                  <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>30-day average</div>
                  <div style={{ fontSize: 'var(--fs-lg)', fontWeight: 700 }}>{moodAvg.toFixed(1)} / 5</div>
                </div>
                <div style={{ padding: 10, borderRadius: 'var(--r-md)', background: 'var(--card-2)' }}>
                  <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>Good or great</div>
                  <div style={{ fontSize: 'var(--fs-lg)', fontWeight: 700 }}>{moodGoodPct}%</div>
                </div>
                <div style={{ padding: 10, borderRadius: 'var(--r-md)', background: 'var(--card-2)' }}>
                  <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>Logged</div>
                  <div style={{ fontSize: 'var(--fs-lg)', fontWeight: 700 }}>{state.moodLogs.length} days</div>
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: `repeat(${moodSeries.length}, minmax(0, 1fr))`,
                  gap: 4,
                  alignItems: 'end',
                  height: 70,
                }}
              >
                {moodSeries.map((m) => (
                  <div
                    key={m.date}
                    title={`${formatShortDay(m.date).label}: ${MOOD_LABELS[m.level]}`}
                    style={{
                      height: `${(m.level / 5) * 100}%`,
                      borderRadius: '4px 4px 2px 2px',
                      background: m.level >= 4 ? 'var(--accent)' : 'var(--accent-2)',
                      opacity: m.date === DEMO_TODAY ? 1 : 0.78,
                    }}
                  />
                ))}
              </div>
            </section>
          </div>

          <section className="card glass">
            <div className="card-head">
              <span className="card-kicker">NOTES</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {state.moodLogs
                .filter((m) => m.note && m.note.trim().length > 0)
                .slice(0, 10)
                .map((m) => (
                  <div
                    key={m.date}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 12px',
                      borderRadius: 'var(--r-md)',
                      background: 'var(--card-2)',
                      gap: 12,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span className="chip">{MOOD_LABELS[m.level]}</span>
                      <span style={{ fontSize: 'var(--fs-sm)' }}>{m.note}</span>
                    </div>
                    <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)', whiteSpace: 'nowrap' }}>
                      {formatShortDay(m.date).label}
                    </span>
                  </div>
                ))}
            </div>
          </section>
        </div>
      )}
    </>
  );
};
