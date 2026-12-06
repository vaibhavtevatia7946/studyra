import React, { useMemo, useRef, useState } from 'react';
import {
  Calendar,
  Play,
  Pause,
  RotateCcw,
  List,
  Download,
  Volume2,
  Timer,
  Flame,
  Clock,
  Sliders,
  Plus,
  Music,
  Trash2,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { useCrestly } from '../context/CrestlyContext';
import { AREA_META, FOCUS_TASKS } from '../data/seedData';
import { Area, TimerMode } from '../types/crestly';
import { SoundId } from '../audio/soundscapes';
import { addDays } from '../utils/date';

function formatMMSS(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatHm(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

const SOUNDS: Array<{ id: SoundId; title: string; img: string }> = [
  { id: 'rain', title: 'Soft rain', img: '/photos/sound-rain.jpg' },
  { id: 'forest', title: 'Pine forest', img: '/photos/sound-forest.jpg' },
  { id: 'stream', title: 'Alpine stream', img: '/photos/sound-stream.jpg' },
  { id: 'fire', title: 'Cabin fire', img: '/photos/sound-fire.svg' },
  { id: 'waves', title: 'Ocean waves', img: '/photos/sound-waves.svg' },
  { id: 'wind', title: 'Alpine wind', img: '/photos/sound-wind.svg' },
  { id: 'night', title: 'Night crickets', img: '/photos/sound-night.svg' },
  { id: 'brown', title: 'Brown noise', img: '/photos/sound-brown.svg' },
  { id: 'space', title: 'Deep space', img: '/photos/sound-space.svg' },
];

export const FocusPage: React.FC = () => {
  const {
    state,
    todayIso,
    route,
    navigate,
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
    addYoutubeTrack,
    deleteYoutubeTrack,
    exportSessionsCsv,
  } = useCrestly();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [ytInput, setYtInput] = useState('');

  const tab = route.endsWith('/sessions')
    ? 'sessions'
    : route.endsWith('/sounds')
    ? 'sounds'
    : 'timer';

  const [rangeDays, setRangeDays] = useState<7 | 14 | 28>(14);
  const [areaFilter, setAreaFilter] = useState<'all' | Area>('all');

  const totalSec = focusLengths[timerMode] * 60;
  const pct = totalSec > 0 ? 1 - secondsLeft / totalSec : 0;
  const ringR = 112;
  const ringCirc = 2 * Math.PI * ringR;

  const weekMins = useMemo(() => {
    const cutoff = addDays(todayIso, -7);
    return state.focusSessions
      .filter((s) => s.date >= cutoff)
      .reduce((sum, s) => sum + s.durationMinutes, 0);
  }, [state.focusSessions, todayIso]);

  const upNext = state.blocks
    .filter((b) => b.date === todayIso)
    .sort((a, b) => a.startHour - b.startHour)[0];

  const chartDays = useMemo(() => {
    const out: Array<{ date: string; dow: string; mins: number }> = [];
    const dowNames = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
    for (let i = rangeDays - 1; i >= 0; i--) {
      const dt = addDays(todayIso, -i);
      const mins = state.focusSessions
        .filter((s) => s.date === dt)
        .reduce((acc, s) => acc + s.durationMinutes, 0);
      const dObj = new Date(`${dt}T00:00:00Z`);
      out.push({ date: dt, dow: dowNames[dObj.getUTCDay()], mins });
    }
    return out;
  }, [rangeDays, state.focusSessions, todayIso]);

  const totalRangeMins = chartDays.reduce((a, b) => a + b.mins, 0);
  const maxDay = chartDays.reduce(
    (best, cur) => (cur.mins > best.mins ? cur : best),
    chartDays[0] || { date: todayIso, dow: 'Tu', mins: 0 }
  );

  const filteredSessions = useMemo(() => {
    if (areaFilter === 'all') return state.focusSessions;
    return state.focusSessions.filter((s) => s.area === areaFilter);
  }, [areaFilter, state.focusSessions]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--gap)' }}>
      <PageHeader
        title="Focus"
        subtitle="One task, one timer. Breaks are part of the work."
        action={
          <button type="button" className="btn" onClick={() => navigate('/planner/day')}>
            <Calendar size={15} />
            <span>Today's plan</span>
          </button>
        }
        tabs={[
          { id: 'timer', label: 'Timer', path: '/focus/timer' },
          { id: 'sessions', label: 'Sessions', path: '/focus/sessions' },
          { id: 'sounds', label: 'Soundscapes', path: '/focus/sounds' },
        ]}
        activeTab={tab}
        onTabClick={navigate}
      />

      {tab === 'timer' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.35fr) minmax(300px, 1fr)', gap: 'var(--gap)' }}>
          {/* Big Timer Card */}
          <div className="card glass" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', minHeight: 520, padding: 26 }}>
            <div className="card-head" style={{ width: '100%', marginBottom: 0 }}>
              <span className="card-kicker">
                <Timer size={14} style={{ color: 'var(--accent)' }} />
                {timerMode === 'pomodoro' ? 'POMODORO' : timerMode === 'short' ? 'SHORT BREAK' : 'LONG BREAK'}
              </span>
            </div>

            <div className="ring-wrap" style={{ margin: '18px 0' }}>
              <svg width="260" height="260" viewBox="0 0 260 260">
                <circle cx="130" cy="130" r={ringR} fill="none" stroke="var(--card-3)" strokeWidth="8" />
                <circle
                  cx="130"
                  cy="130"
                  r={ringR}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="8"
                  strokeDasharray={ringCirc}
                  strokeDashoffset={ringCirc * (1 - (timerRunning ? pct : 0.72))}
                  strokeLinecap="round"
                  transform="rotate(-90 130 130)"
                />
              </svg>
              <div className="ring-center">
                <span style={{ fontFamily: 'var(--font-head)', fontSize: 56, fontWeight: 600, letterSpacing: '-0.03em' }}>
                  {formatMMSS(secondsLeft)}
                </span>
                <span style={{ fontSize: 'var(--fs-sm)', color: 'var(--muted)' }}>
                  {timerMode === 'pomodoro' ? 'Focus time' : timerMode === 'short' ? 'Short break' : 'Long break'}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <button type="button" className="top__icon" aria-label="Reset timer" onClick={resetTimer}>
                <RotateCcw size={16} />
              </button>
              <button
                type="button"
                className="btn btn--primary"
                style={{ width: 150, height: 44, borderRadius: 999 }}
                onClick={toggleTimer}
              >
                {timerRunning ? <Pause size={16} /> : <Play size={16} />}
                <span>{timerRunning ? 'Pause' : 'Start'}</span>
              </button>
              <button
                type="button"
                className="top__icon"
                aria-label="Past sessions"
                onClick={() => navigate('/focus/sessions')}
              >
                <List size={16} />
              </button>
            </div>

            <div className="pill-tabs" role="radiogroup" style={{ marginBottom: 22 }}>
              {(
                [
                  ['pomodoro', 'Pomodoro'],
                  ['short', 'Short break'],
                  ['long', 'Long break'],
                ] as Array<[TimerMode, string]>
              ).map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={timerMode === m}
                  className={`pill-btn ${timerMode === m ? 'is-active' : ''}`}
                  onClick={() => setTimerMode(m)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div style={{ width: '100%' }}>
              <label style={{ display: 'block', fontSize: 'var(--fs-xs)', color: 'var(--muted)', marginBottom: 6 }}>
                What are you working on?
              </label>
              <select
                className="input"
                value={selectedTask}
                onChange={(e) => setSelectedTask(e.target.value)}
              >
                {FOCUS_TASKS.map((t) => (
                  <option key={t} value={t} style={{ background: 'var(--solid)', color: 'var(--ink)' }}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Right side metrics */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--gap)' }}>
            <div className="grid-2">
              <div className="card glass">
                <div className="card-kicker" style={{ marginBottom: 8 }}>
                  <Timer size={13} style={{ color: 'var(--accent)' }} />
                  Focus today
                </div>
                <div style={{ fontFamily: 'var(--font-head)', fontSize: 'var(--fs-3xl)', fontWeight: 600 }}>
                  {focusMinutesToday} min
                </div>
                <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)', marginTop: 4 }}>
                  {roundsFinishedToday} rounds finished
                </div>
              </div>

              <div className="card glass">
                <div className="card-kicker" style={{ marginBottom: 8 }}>
                  <Flame size={13} style={{ color: 'var(--accent)' }} />
                  This week
                </div>
                <div style={{ fontFamily: 'var(--font-head)', fontSize: 'var(--fs-3xl)', fontWeight: 600 }}>
                  {formatHm(weekMins + focusMinutesToday)}
                </div>
                <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)', marginTop: 4 }}>
                  last 7 days
                </div>
              </div>
            </div>

            <div className="card glass">
              <div className="card-kicker" style={{ marginBottom: 10 }}>
                <Clock size={13} style={{ color: 'var(--accent)' }} />
                ROUNDS
              </div>
              <div style={{ fontSize: 'var(--fs-sm)', color: 'var(--ink-2)', marginBottom: 12 }}>
                Round {roundNumber} of 4 — a long break after the fourth.
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                {[1, 2, 3, 4].map((r) => (
                  <div
                    key={r}
                    style={{
                      height: 8,
                      borderRadius: 999,
                      border: r <= roundNumber ? '1px solid var(--accent)' : '1px solid var(--line)',
                      background: r < roundNumber ? 'var(--accent)' : r === roundNumber ? 'var(--accent-soft)' : 'transparent',
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="card glass">
              <div className="card-kicker" style={{ marginBottom: 10 }}>
                <Sliders size={13} style={{ color: 'var(--accent)' }} />
                LENGTHS
              </div>
              {(
                [
                  ['pomodoro', 'Focus'],
                  ['short', 'Short break'],
                  ['long', 'Long break'],
                ] as Array<[TimerMode, string]>
              ).map(([kind, label]) => (
                <div
                  key={kind}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 0',
                    borderBottom: kind !== 'long' ? '1px solid var(--line)' : 0,
                  }}
                >
                  <span style={{ fontSize: 'var(--fs-sm)' }}>{label}</span>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '4px 6px',
                      borderRadius: 999,
                      background: 'var(--card-2)',
                      border: '1px solid var(--line)',
                    }}
                  >
                    <button
                      type="button"
                      className="stepper-btn"
                      onClick={() => adjustFocusLength(kind, -5)}
                    >
                      −
                    </button>
                    <span style={{ fontSize: 'var(--fs-xs)', fontWeight: 600, minWidth: 42, textAlign: 'center' }}>
                      {focusLengths[kind]} min
                    </span>
                    <button
                      type="button"
                      className="stepper-btn"
                      style={{ background: 'var(--accent-soft)', color: 'var(--accent-text)', borderColor: 'transparent' }}
                      onClick={() => adjustFocusLength(kind, 5)}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {upNext && (
              <div className="card glass">
                <div className="card-kicker" style={{ marginBottom: 8 }}>
                  <Calendar size={13} style={{ color: 'var(--accent)' }} />
                  UP NEXT
                </div>
                <div style={{ fontSize: 'var(--fs-md)', fontWeight: 600 }}>{upNext.title}</div>
                <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)', marginTop: 4 }}>
                  06:00 – 06:50 · {upNext.durationMinutes} min
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'sessions' && (
        <>
          <div className="card glass">
            <div className="card-head">
              <div>
                <div className="card-kicker">MINUTES OF FOCUS</div>
                <div style={{ fontSize: 'var(--fs-sm)', color: 'var(--muted)', marginTop: 6 }}>
                  {formatHm(totalRangeMins)} in {rangeDays} days · best day {maxDay.date} ({formatHm(maxDay.mins)}) · goal line 100 min
                </div>
              </div>
              <div style={{ display: 'flex', gap: 4, padding: 3, borderRadius: 999, background: 'var(--card-2)' }}>
                {([7, 14, 28] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    className={`pill-btn ${rangeDays === r ? 'is-active' : ''}`}
                    style={{ border: 0 }}
                    onClick={() => setRangeDays(r)}
                  >
                    {r} days
                  </button>
                ))}
              </div>
            </div>

            {/* Bar Chart */}
            <div style={{ position: 'relative', height: 190, display: 'flex', alignItems: 'flex-end', gap: 8, paddingTop: 22, paddingLeft: 28 }}>
              <div style={{ position: 'absolute', left: 0, top: 20, fontSize: 11, color: 'var(--muted)' }}>3h</div>
              <div style={{ position: 'absolute', left: 0, top: 75, fontSize: 11, color: 'var(--muted)' }}>2h</div>
              <div style={{ position: 'absolute', left: 0, top: 130, fontSize: 11, color: 'var(--muted)' }}>1h</div>
              <div style={{ position: 'absolute', left: 0, bottom: 20, fontSize: 11, color: 'var(--muted)' }}>0</div>

              {chartDays.map((d) => {
                const barH = Math.min(145, Math.round((d.mins / 180) * 145));
                return (
                  <div
                    key={d.date}
                    title={`${d.date}: ${d.mins} min`}
                    style={{
                      flex: 1,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <div
                      className="anim-bar-y"
                      style={{
                        width: '100%',
                        maxWidth: 34,
                        height: Math.max(barH, d.mins > 0 ? 8 : 2),
                        borderRadius: '6px 6px 2px 2px',
                        background: d.mins > 0 ? 'var(--accent)' : 'var(--card-2)',
                        opacity: d.mins > 0 ? 0.85 : 0.45,
                        transformOrigin: '50% 100%',
                        transition: 'height 0.25s var(--ease)',
                      }}
                    />
                    <span style={{ fontSize: 11, color: d.date === todayIso ? 'var(--ink)' : 'var(--muted)' }}>
                      {d.dow}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card glass">
            <div className="card-head">
              <span className="card-kicker">EVERY SESSION</span>
              <button type="button" className="btn btn--sm" onClick={exportSessionsCsv}>
                <Download size={14} />
                <span>Export CSV</span>
              </button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
              <button
                type="button"
                className={`chip ${areaFilter === 'all' ? 'is-active' : ''}`}
                onClick={() => setAreaFilter('all')}
              >
                All areas
              </button>
              {(Object.keys(AREA_META) as Area[]).map((a) => (
                <button
                  key={a}
                  type="button"
                  className={`chip ${areaFilter === a ? 'is-active' : ''}`}
                  onClick={() => setAreaFilter(a)}
                >
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: AREA_META[a].color }} />
                  {AREA_META[a].label}
                </button>
              ))}
            </div>

            <div>
              {filteredSessions.slice(0, 20).map((s) => (
                <div key={s.id} className="goal-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: AREA_META[s.area].color }} />
                    <div>
                      <div style={{ fontSize: 'var(--fs-md)', fontWeight: 600 }}>{s.task}</div>
                      <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
                        {s.date} · {s.time}
                      </div>
                    </div>
                  </div>
                  <span style={{ fontSize: 'var(--fs-sm)', color: 'var(--muted)' }}>{s.durationMinutes} min</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {tab === 'sounds' && (
        <>
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            style={{ display: 'none' }}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void addCustomTrack(f);
              e.target.value = '';
            }}
          />
          <div className="grid-4">
            {SOUNDS.map((snd) => {
              const active = playingSound === snd.id;
              return (
                <button
                  key={snd.id}
                  type="button"
                  onClick={() => toggleSound(snd.id)}
                  className="card glass"
                  style={{
                    padding: 0,
                    overflow: 'hidden',
                    minHeight: 205,
                    border: active ? '2px solid var(--accent)' : '0',
                    textAlign: 'left',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                  }}
                >
                  <img
                    src={snd.img}
                    alt={snd.title}
                    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'linear-gradient(rgba(8,14,11,0.08) 35%, rgba(8,14,11,0.84))',
                    }}
                  />
                  <div style={{ position: 'relative', zIndex: 1, padding: 16, color: '#f3f6f2' }}>
                    <div style={{ fontSize: 'var(--fs-lg)', fontWeight: 600 }}>{snd.title}</div>
                    <div style={{ fontSize: 'var(--fs-xs)', color: active ? '#7fd89c' : 'rgba(243,246,242,0.75)', marginTop: 2 }}>
                      {active ? 'Playing · Tap to pause' : 'Tap to play'}
                    </div>
                  </div>
                </button>
              );
            })}

            {youtubeTracks.map((yt) => {
              const active = playingSound === yt.id;
              return (
                <div
                  key={yt.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => toggleSound(yt.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleSound(yt.id);
                    }
                  }}
                  className="card glass"
                  style={{
                    padding: 0,
                    overflow: 'hidden',
                    minHeight: 205,
                    border: active ? '2px solid var(--accent)' : '0',
                    textAlign: 'left',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    background: 'radial-gradient(circle at 70% 25%, rgba(58, 147, 198, 0.25), rgba(10, 15, 22, 0.92))',
                  }}
                >
                  <img
                    src={yt.thumb}
                    alt={yt.title}
                    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'linear-gradient(rgba(8,14,11,0.18) 28%, rgba(8,14,11,0.88))',
                    }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 14, position: 'relative', zIndex: 1 }}>
                    <span className="pill" style={{ fontSize: 10, padding: '3px 8px', background: 'rgba(10,16,13,0.55)', color: '#f3f6f2' }}>
                      <Music size={11} style={{ marginRight: 4 }} />
                      YOUTUBE
                    </span>
                    {!yt.builtin && (
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Remove ${yt.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteYoutubeTrack(yt.id);
                        }}
                        style={{ width: 28, height: 28, background: 'rgba(0,0,0,0.45)', color: '#f3f6f2' }}
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                  <div style={{ position: 'relative', zIndex: 1, padding: 16, color: '#f3f6f2' }}>
                    <div style={{ fontSize: 'var(--fs-lg)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {yt.title}
                    </div>
                    <div style={{ fontSize: 'var(--fs-xs)', color: active ? '#7fd89c' : 'rgba(243,246,242,0.75)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {active ? `Playing · ${yt.subtitle}` : `${yt.subtitle} · Tap to play`}
                    </div>
                  </div>
                </div>
              );
            })}

            {customTracks.map((trk) => {
              const active = playingSound === trk.id;
              return (
                <div
                  key={trk.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => toggleSound(trk.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleSound(trk.id);
                    }
                  }}
                  className="card glass"
                  style={{
                    padding: 0,
                    overflow: 'hidden',
                    minHeight: 205,
                    border: active ? '2px solid var(--accent)' : '0',
                    textAlign: 'left',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    background: 'radial-gradient(circle at 70% 25%, rgba(242, 192, 114, 0.25), rgba(10, 15, 22, 0.92))',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 14, position: 'relative', zIndex: 1 }}>
                    <span className="pill" style={{ fontSize: 10, padding: '3px 8px', background: 'rgba(255,255,255,0.1)', color: '#f3f6f2' }}>
                      <Music size={11} style={{ marginRight: 4 }} />
                      CUSTOM
                    </span>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={`Remove ${trk.title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        void deleteCustomTrack(trk.id);
                      }}
                      style={{ width: 28, height: 28, background: 'rgba(0,0,0,0.4)', color: '#f3f6f2' }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                  <div style={{ position: 'relative', zIndex: 1, padding: 16, color: '#f3f6f2' }}>
                    <div style={{ fontSize: 'var(--fs-lg)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {trk.title}
                    </div>
                    <div style={{ fontSize: 'var(--fs-xs)', color: active ? '#7fd89c' : 'rgba(243,246,242,0.75)', marginTop: 2 }}>
                      {active ? 'Playing · Tap to pause' : 'Tap to play'}
                    </div>
                  </div>
                </div>
              );
            })}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="card glass"
              style={{
                minHeight: 205,
                border: '1.5px dashed var(--line-2)',
                background: 'var(--card-2)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                textAlign: 'center',
                cursor: 'pointer',
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: '50%',
                  background: 'var(--accent-soft)',
                  color: 'var(--accent-text)',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <Plus size={18} />
              </div>
              <div style={{ fontSize: 'var(--fs-md)', fontWeight: 600 }}>Add custom audio</div>
              <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
                MP3, WAV, M4A · Saved locally
              </div>
            </button>
          </div>

          <div className="card glass">
            <div className="card-kicker" style={{ marginBottom: 14 }}>
              <Volume2 size={14} style={{ color: 'var(--accent)' }} />
              VOLUME
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <input
                type="range"
                className="range-slider"
                min={0}
                max={100}
                value={Math.round(soundVolume * 100)}
                onChange={(e) => setSoundVolume(Number(e.target.value) / 100)}
                style={{
                  flex: 1,
                  background: `linear-gradient(to right, var(--accent) 0%, var(--accent) ${Math.round(soundVolume * 100)}%, var(--well) ${Math.round(soundVolume * 100)}%, var(--well) 100%)`,
                }}
              />
              <span style={{ fontSize: 'var(--fs-sm)', fontWeight: 600, minWidth: 38 }}>
                {Math.round(soundVolume * 100)}%
              </span>
            </div>
            <p style={{ margin: '14px 0 0', fontSize: 'var(--fs-sm)', color: 'var(--muted)' }}>
              Made live in your browser from filtered noise — nothing to download. It keeps playing while you move between pages.
            </p>
          </div>

          <div className="card glass">
            <div className="card-kicker" style={{ marginBottom: 12 }}>
              <Music size={14} style={{ color: 'var(--accent)' }} />
              ADD YOUTUBE FOCUS AUDIO
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!ytInput.trim()) return;
                void addYoutubeTrack(ytInput);
                setYtInput('');
              }}
              style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}
            >
              <input
                type="url"
                className="input"
                placeholder="Paste any YouTube link (e.g. https://www.youtube.com/watch?v=...)"
                value={ytInput}
                onChange={(e) => setYtInput(e.target.value)}
                style={{ flex: '1 1 260px' }}
              />
              <button type="submit" className="btn btn--primary">
                <Plus size={15} />
                <span>Add & play</span>
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  );
};
