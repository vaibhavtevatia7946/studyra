import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  MoreHorizontal,
  Sunrise,
  Shuffle,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Plus,
  Check,
  Play,
  Pause,
  Thermometer,
  Settings,
  Mountain,
  GlassWater,
  Quote,
} from 'lucide-react';
import { useCrestly } from '../context/CrestlyContext';
import { AREA_META, QUOTES } from '../data/seedData';
import { TimerMode } from '../types/crestly';
import {
  addDays,
  formatLongDate,
  formatTime12,
  getGreeting,
  getWakingProgressPct,
} from '../utils/date';

function formatMMSS(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function getLast7Days(todayIso: string): Array<{ date: string; dow: string; isToday: boolean }> {
  const letters = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const res: Array<{ date: string; dow: string; isToday: boolean }> = [];
  for (let offset = -6; offset <= 0; offset++) {
    const date = addDays(todayIso, offset);
    const [y, m, d] = date.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    res.push({
      date,
      dow: letters[dt.getUTCDay()],
      isToday: offset === 0,
    });
  }
  return res;
}

export const TodayPage: React.FC = () => {
  const {
    state,
    now,
    todayIso,
    setPlannerDate,
    navigate,
    nextQuote,
    toggleGoalDone,
    stepGoalProgress,
    setNewModal,
    secondsLeft,
    timerRunning,
    toggleTimer,
    timerMode,
    setTimerMode,
    focusLengths,
    toggleHabitDay,
    setWaterCount,
  } = useCrestly();

  // +ml floating popup state
  const [mlPopup, setMlPopup] = useState<{ x: number; y: number; id: number } | null>(null);
  const mlTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const quoteBodyRef = useRef<HTMLDivElement>(null);
  const quoteFirstMount = useRef(true);
  const photoImgRef = useRef<HTMLImageElement>(null);

  function handleGlassClick(idx: number, waterToday: number, e: React.MouseEvent<HTMLButtonElement>) {
    const newCount = idx + 1 === waterToday ? idx : idx + 1;
    // only show +ml if adding a glass
    if (newCount > waterToday) {
      const rect = e.currentTarget.getBoundingClientRect();
      if (mlTimerRef.current) clearTimeout(mlTimerRef.current);
      setMlPopup({ x: rect.left + rect.width / 2, y: rect.top - 8, id: Date.now() });
      mlTimerRef.current = setTimeout(() => setMlPopup(null), 900);
    }
    setWaterCount(newCount);
  }

  // Live clock, date, greeting & waking progress
  const { time: clockDisplay, ampm } = formatTime12(now);
  const longDate = formatLongDate(todayIso);
  const greeting = getGreeting(now.getHours());
  const wakingPct = getWakingProgressPct(now, state.profile.wakeTime, state.profile.bedTime);
  const nowHour = now.getHours() + now.getMinutes() / 60;

  // Weather popover & live weather for profile city
  const [weatherOpen, setWeatherOpen] = useState(false);
  const [weather, setWeather] = useState<{
    temp: number;
    high: number;
    low: number;
    desc: string;
    sunLabel: string;
  }>({
    temp: 18,
    high: 22,
    low: 11,
    desc: 'Clear',
    sunLabel: 'Sunrise in 46 min',
  });
  const weatherRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (weatherRef.current && !weatherRef.current.contains(e.target as Node)) {
        setWeatherOpen(false);
      }
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  useEffect(() => {
    const city = state.profile.city.trim() || 'Delhi';
    let cancelled = false;

    const codeToLabel = (code: number): string => {
      if (code === 0) return 'Clear';
      if (code <= 3) return 'Partly cloudy';
      if (code <= 48) return 'Foggy';
      if (code <= 67) return 'Rain';
      if (code <= 77) return 'Snow';
      if (code <= 82) return 'Showers';
      return 'Stormy';
    };

    const formatSunCountdown = (sunriseIso?: string, sunsetIso?: string): string => {
      if (!sunriseIso || !sunsetIso) return 'Clear skies';
      const nowMs = Date.now();
      const sr = new Date(sunriseIso).getTime();
      const ss = new Date(sunsetIso).getTime();
      const diffLabel = (ms: number, prefix: string) => {
        const mins = Math.max(1, Math.round(ms / 60000));
        if (mins < 60) return `${prefix} in ${mins} min`;
        const h = Math.floor(mins / 60);
        const m = mins % 60;
        return m > 0 ? `${prefix} in ${h}h ${m}m` : `${prefix} in ${h}h`;
      };
      if (nowMs < sr) return diffLabel(sr - nowMs, 'Sunrise');
      if (nowMs < ss) return diffLabel(ss - nowMs, 'Sunset');
      return diffLabel(sr + 86400000 - nowMs, 'Sunrise');
    };

    (async () => {
      try {
        const geoRes = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`
        );
        const geo = await geoRes.json();
        const loc = geo?.results?.[0];
        if (!loc || cancelled) return;
        const wxRes = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=auto&forecast_days=1`
        );
        const wx = await wxRes.json();
        if (cancelled || !wx?.current) return;
        setWeather({
          temp: Math.round(wx.current.temperature_2m),
          high: Math.round(wx.daily?.temperature_2m_max?.[0] ?? wx.current.temperature_2m + 4),
          low: Math.round(wx.daily?.temperature_2m_min?.[0] ?? wx.current.temperature_2m - 4),
          desc: codeToLabel(wx.current.weather_code ?? 0),
          sunLabel: formatSunCountdown(wx.daily?.sunrise?.[0], wx.daily?.sunset?.[0]),
        });
      } catch {
        // keep fallback if offline
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [state.profile.city]);

  // Calendar state (current month default)
  const [calMonth, setCalMonth] = useState(() => ({
    year: now.getFullYear(),
    month: now.getMonth(),
  }));
  const calendarCells = useMemo(() => {
    const first = new Date(Date.UTC(calMonth.year, calMonth.month, 1));
    const startOffset = (first.getUTCDay() + 6) % 7; // Monday = 0
    const start = new Date(Date.UTC(calMonth.year, calMonth.month, 1 - startOffset));
    const cells: Array<{ date: string; num: number; inMonth: boolean; dots: string[] }> = [];
    for (let i = 0; i < 42; i++) {
      const dt = new Date(start.getTime() + i * 86400000);
      const iso = dt.toISOString().slice(0, 10);
      const evDots = state.events
        .filter((ev) => ev.date === iso)
        .map((ev) => AREA_META[ev.area].color);
      const blDots = state.blocks
        .filter((b) => b.date === iso)
        .slice(0, 3)
        .map((b) => AREA_META[b.area].color);
      const combined = [...new Set([...evDots, ...blDots])].slice(0, 3);
      cells.push({
        date: iso,
        num: dt.getUTCDate(),
        inMonth: dt.getUTCMonth() === calMonth.month,
        dots: combined,
      });
    }
    return cells;
  }, [calMonth, state.events, state.blocks]);

  const monthLabel = new Date(Date.UTC(calMonth.year, calMonth.month, 1)).toLocaleDateString(
    'en-US',
    { month: 'long', year: 'numeric', timeZone: 'UTC' }
  );

  // Daily goals card (top 5 shown on Today, progress across all daily goals = 40%)
  const todayGoals = state.dailyGoals.slice(0, 5);
  const completedTodayPct = useMemo(() => {
    if (state.dailyGoals.length === 0) return 0;
    const sum = state.dailyGoals.reduce((acc, g) => {
      if (g.done) return acc + 1;
      if (g.target && g.target > 0) return acc + Math.min(1, (g.current ?? 0) / g.target);
      return acc;
    }, 0);
    return Math.round((sum / state.dailyGoals.length) * 100);
  }, [state.dailyGoals]);

  // Focus ring calculations
  const totalSec = focusLengths[timerMode] * 60;
  const focusProgress = totalSec > 0 ? secondsLeft / totalSec : 1;
  const ringR = 58;
  const ringCirc = 2 * Math.PI * ringR;

  // Habits last 7 days
  const days7 = useMemo(() => getLast7Days(todayIso), [todayIso]);
  const habitsDoneToday = state.habits.filter((h) => h.history[todayIso]).length;

  // Water today
  const waterToday = state.waterDays.find((w) => w.date === todayIso)?.glasses ?? 2;
  const waterPct = Math.min(1, waterToday / state.waterGoal);
  const waterR = 24;
  const waterCirc = 2 * Math.PI * waterR;

  // Today's plan
  const todayBlocks = useMemo(
    () =>
      state.blocks
        .filter((b) => b.date === todayIso)
        .sort((a, b) => a.startHour - b.startHour),
    [state.blocks, todayIso]
  );

  const activeBlockId = useMemo(() => {
    const ongoing = todayBlocks.find(
      (b) => nowHour >= b.startHour && nowHour < b.startHour + b.durationMinutes / 60
    );
    if (ongoing) return ongoing.id;
    const upcoming = todayBlocks.find((b) => b.startHour >= nowHour);
    return upcoming?.id ?? todayBlocks[0]?.id ?? null;
  }, [todayBlocks, nowHour]);

  const quote = QUOTES[state.quoteIndex % QUOTES.length];
  const firstName = state.profile.name.split(' ')[0] || 'Vaibhav';

  // Word-by-word quote entrance + 6s smooth lake zoom (Crestly-style)
  useLayoutEffect(() => {
    if (state.appearance.motion === 'calm' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const words = quoteBodyRef.current?.querySelectorAll('.qw');
    const baseDelay = quoteFirstMount.current ? 420 : 40;
    words?.forEach((w, idx) => {
      w.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 500,
        delay: baseDelay + idx * 45,
        easing: 'ease-out',
        fill: 'backwards',
      });
    });
    quoteFirstMount.current = false;
  }, [quote.text, state.appearance.motion]);

  useLayoutEffect(() => {
    if (state.appearance.motion === 'calm' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    photoImgRef.current?.animate(
      [{ transform: 'scale(1.12)' }, { transform: 'scale(1)' }],
      { duration: 6000, delay: 300, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' }
    );
  }, [state.appearance.motion]);

  const shiftMonth = (delta: number) => {
    setCalMonth((prev) => {
      const m = prev.month + delta;
      if (m < 0) return { year: prev.year - 1, month: 11 };
      if (m > 11) return { year: prev.year + 1, month: 0 };
      return { year: prev.year, month: m };
    });
  };

  return (
    <div className="today">
      {/* +ml floating popup */}
      {mlPopup && (
        <div
          key={mlPopup.id}
          style={{
            position: 'fixed',
            left: mlPopup.x,
            top: mlPopup.y,
            transform: 'translate(-50%, -100%)',
            pointerEvents: 'none',
            zIndex: 9999,
            color: 'var(--accent)',
            fontWeight: 700,
            fontSize: '0.85rem',
            animation: 'mlPopup 0.9s ease forwards',
          }}
        >
          +250ml
        </div>
      )}
      <div className="tgrid">
        <div className="card glass bigclock t-clock">
          <div className="bigclock__row">
            <span className="bigclock__t">{clockDisplay}</span>
            <span className="bigclock__ampm">{ampm}</span>
          </div>
          <div className="bigclock__date">{longDate}</div>
        </div>

        <div className="card glass t-greet" ref={weatherRef}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <h2 className="t-greet__hi">{greeting}</h2>
              <p className="t-greet__sub">Make today count, {firstName}.</p>
            </div>
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="icon-btn"
                style={{ width: 28, height: 28, background: 'transparent' }}
                aria-label="Weather options"
                onClick={() => setWeatherOpen((o) => !o)}
              >
                <MoreHorizontal size={16} />
              </button>
              {weatherOpen && (
                <div
                  className="popover popover-surface"
                  style={{ right: 0, top: 'calc(100% + 6px)', width: 215 }}
                >
                  <div className="popover__head">
                    {state.profile.city.toUpperCase()} · NOW
                  </div>
                  <div className="popover__item" style={{ cursor: 'default' }}>
                    <Thermometer size={15} />
                    <span>High {weather.high}° · Low {weather.low}°</span>
                  </div>
                  <button
                    type="button"
                    className="popover__item"
                    onClick={() => {
                      setWeatherOpen(false);
                      navigate('/settings/profile');
                    }}
                  >
                    <Settings size={15} />
                    <span>Change city in Profile</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="weather-row">
            <div className="weather-badge">
              <div className="weather-icon">
                <Sunrise size={18} />
              </div>
              <div>
                <div style={{ fontSize: 'var(--fs-md)', fontWeight: 600 }}>{weather.temp}°C</div>
                <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
                  {weather.desc} · {state.profile.city}
                </div>
              </div>
            </div>
            <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
              {weather.sunLabel}
            </div>
          </div>
        </div>

        {/* Quote card */}
        <div className="card glass quote-card t-quote">
          <div ref={quoteBodyRef}>
            <Quote size={30} strokeWidth={1.6} style={{ color: 'var(--accent-text)' }} aria-hidden="true" />
            <p className="quote-card__text">
              {quote.text.split(' ').map((word, idx) => (
                <span key={`${state.quoteIndex}-${idx}`} className="qw">
                  {word}{' '}
                </span>
              ))}
            </p>
            <div className="quote-card__author">— {quote.author}</div>
          </div>

          <div>
            <button type="button" className="link-accent" onClick={nextQuote}>
              <Shuffle size={14} />
              <span>Another one</span>
            </button>
          </div>
        </div>

        {/* Mini Calendar card */}
        <div className="card glass t-cal" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div className="cal-head">
              <button
                type="button"
                className="icon-btn"
                style={{ width: 28, height: 28, background: 'transparent' }}
                aria-label="Previous month"
                onClick={() => shiftMonth(-1)}
              >
                <ChevronLeft size={16} />
              </button>
              <span className="cal-month">{monthLabel}</span>
              <button
                type="button"
                className="icon-btn"
                style={{ width: 28, height: 28, background: 'transparent' }}
                aria-label="Next month"
                onClick={() => shiftMonth(1)}
              >
                <ChevronRight size={16} />
              </button>
            </div>

            <div className="cal-grid">
              {['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map((d) => (
                <div key={d} className="cal-dow">
                  {d}
                </div>
              ))}
              {calendarCells.map((cell) => {
                const isToday = cell.date === todayIso;
                return (
                  <button
                    key={cell.date}
                    type="button"
                    className={`cal-day ${!cell.inMonth ? 'is-out' : ''} ${isToday ? 'is-today' : ''}`}
                    onClick={() => {
                      setPlannerDate(cell.date);
                      navigate('/planner/day');
                    }}
                  >
                    <span className="cal-num">{cell.num}</span>
                    <span className="cal-dots">
                      {cell.dots.map((color, idx) => (
                        <span key={idx} className="cal-dot" style={{ background: color }} />
                      ))}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
            <button
              type="button"
              className="link-accent"
              onClick={() => navigate('/planner/month')}
            >
              <span>Open the planner</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
        {/* Daily Goals */}
        <div className="card glass t-goals" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div className="card-head">
              <span className="card-kicker">DAILY GOALS</span>
              <button
                type="button"
                className="icon-btn"
                style={{ width: 28, height: 28, background: 'transparent' }}
                aria-label="Add a goal"
                onClick={() => setNewModal('goal')}
              >
                <Plus size={16} />
              </button>
            </div>

            <div>
              {todayGoals.map((g) => (
                <div key={g.id} className="goal-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <button
                      type="button"
                      className={`goal-check ${g.done ? 'is-done' : ''}`}
                      onClick={() => toggleGoalDone(g.id)}
                      aria-label={`Toggle ${g.title}`}
                    >
                      {g.done && <Check size={13} strokeWidth={2.8} />}
                    </button>
                    <span
                      style={{
                        fontSize: 'var(--fs-sm)',
                        color: g.done ? 'var(--muted)' : 'var(--ink)',
                        textDecoration: g.done ? 'line-through' : 'none',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {g.title}
                    </span>
                  </div>

                  {g.target ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                      <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
                        {g.current ?? 0} / {g.target}
                      </span>
                      <button
                        type="button"
                        className="stepper-btn"
                        aria-label={`Increment ${g.title}`}
                        onClick={() => stepGoalProgress(g.id, 1)}
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
                      {g.done ? '✓' : '—'}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 14 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: 'var(--fs-sm)',
                marginBottom: 8,
              }}
            >
              <span style={{ color: 'var(--muted)' }}>Progress</span>
              <strong>{completedTodayPct}%</strong>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${completedTodayPct}%` }} />
            </div>
          </div>
        </div>

        {/* Focus Session */}
        <div className="card glass t-focus" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="card-head" style={{ width: '100%' }}>
            <span className="card-kicker">FOCUS SESSION</span>
            <button
              type="button"
              className="icon-btn"
              style={{ width: 28, height: 28, background: 'transparent' }}
              aria-label="Open focus timer"
              onClick={() => navigate('/focus/timer')}
            >
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="ring-wrap" style={{ margin: '2px 0 12px' }}>
            <svg width="136" height="136" viewBox="0 0 136 136">
              <circle
                cx="68"
                cy="68"
                r={ringR}
                fill="none"
                stroke="var(--card-3)"
                strokeWidth="7"
              />
              <circle
                cx="68"
                cy="68"
                r={ringR}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="7"
                className="ring-arc-glow"
                strokeDasharray={ringCirc}
                strokeDashoffset={ringCirc * (1 - focusProgress)}
                strokeLinecap="round"
                transform="rotate(-90 68 68)"
              />
            </svg>
            <div className="ring-center">
              <span
                style={{
                  fontFamily: 'var(--font-head)',
                  fontSize: 30,
                  fontWeight: 600,
                  lineHeight: 1.05,
                }}
              >
                {formatMMSS(secondsLeft)}
              </span>
              <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)', marginTop: 2 }}>
                {timerMode === 'pomodoro' ? 'Focus time' : timerMode === 'short' ? 'Short break' : 'Long break'}
              </span>
            </div>
          </div>

          <button
            type="button"
            className="btn btn--primary"
            style={{ width: 132, borderRadius: 999, marginBottom: 12 }}
            onClick={toggleTimer}
          >
            {timerRunning ? <Pause size={15} /> : <Play size={15} />}
            <span>{timerRunning ? 'Pause' : 'Start'}</span>
          </button>

          <div className="pill-tabs" role="radiogroup" aria-label="Timer mode">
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
        </div>

        {/* Habit Tracker */}
        <div className="card glass t-habits">
          <div className="card-head">
            <span className="card-kicker">HABIT TRACKER</span>
            <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
              {habitsDoneToday} of {state.habits.length} today
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(96px, 1.4fr) repeat(7, minmax(24px, 1fr))',
                alignItems: 'center',
                textAlign: 'center',
              }}
            >
              <span />
              {days7.map((d) => (
                <span
                  key={d.date}
                  style={{
                    fontSize: 'var(--fs-2xs)',
                    fontWeight: 700,
                    color: d.isToday ? 'var(--accent-text)' : 'var(--muted)',
                  }}
                >
                  {d.dow}
                </span>
              ))}
            </div>

            {state.habits.map((h) => (
              <div
                key={h.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(96px, 1.4fr) repeat(7, minmax(24px, 1fr))',
                  alignItems: 'center',
                  justifyItems: 'center',
                }}
              >
                <button
                  type="button"
                  onClick={() => navigate('/habits/tracker')}
                  style={{
                    justifySelf: 'start',
                    border: 0,
                    background: 'transparent',
                    padding: 0,
                    fontSize: 'var(--fs-sm)',
                    color: 'var(--ink-2)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: '100%',
                    textAlign: 'left',
                  }}
                >
                  {h.name}
                </button>
                {days7.map((d) => {
                  const on = Boolean(h.history[d.date]);
                  return (
                    <button
                      key={d.date}
                      type="button"
                      className={`hdot ${on ? 'is-on' : ''} ${d.isToday ? 'is-today' : ''}`}
                      aria-label={`${h.name} on ${d.date}`}
                      onClick={() => toggleHabitDay(h.id, d.date)}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Health Reminder */}
        <div className="card glass t-water" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', gap: 18 }}>
          <div className="card-head" style={{ marginBottom: 0 }}>
            <span className="card-kicker">HEALTH REMINDER</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div className="ring-wrap">
              <svg width="62" height="62" viewBox="0 0 62 62">
                <circle cx="31" cy="31" r={waterR} fill="none" stroke="var(--card-3)" strokeWidth="5" />
                <circle
                  cx="31"
                  cy="31"
                  r={waterR}
                  fill="none"
                  stroke="var(--accent-2)"
                  strokeWidth="5"
                  strokeDasharray={waterCirc}
                  strokeDashoffset={waterCirc * (1 - waterPct)}
                  strokeLinecap="round"
                  transform="rotate(-90 31 31)"
                />
              </svg>
            </div>
            <div>
              <div style={{ fontSize: 'var(--fs-md)', fontWeight: 600 }}>Water intake</div>
              <div style={{ fontSize: 'var(--fs-sm)', color: 'var(--muted)' }}>
                {waterToday} / {state.waterGoal} glasses
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: 4 }}>
            {Array.from({ length: state.waterGoal }).map((_, idx) => {
              const filled = idx < waterToday;
              return (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Glass ${idx + 1}`}
                  onClick={(e) => handleGlassClick(idx, waterToday, e)}
                  style={{
                    height: 30,
                    border: 0,
                    background: 'transparent',
                    padding: 0,
                    display: 'grid',
                    placeItems: 'center',
                    color: filled ? 'var(--accent-2)' : 'var(--muted)',
                    opacity: filled ? 1 : 0.65,
                    transition: 'transform 0.12s ease, color 0.15s ease',
                  }}
                >
                  <svg width="16" height="18" viewBox="0 0 16 18" fill="none" aria-hidden="true">
                    <path
                      d="M2.5 2h11l-1.3 13a1.5 1.5 0 0 1-1.5 1.35H5.3A1.5 1.5 0 0 1 3.8 15L2.5 2Z"
                      fill={filled ? 'currentColor' : 'none'}
                      fillOpacity={filled ? 0.85 : 0}
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => navigate('/wellness/water')}
            style={{
              width: '100%',
              padding: '9px 12px',
              borderRadius: 999,
              border: '1px solid var(--line)',
              background: 'var(--card-2)',
              fontSize: 'var(--fs-xs)',
              color: 'var(--muted)',
              textAlign: 'center',
            }}
          >
            Next reminder in <strong style={{ color: 'var(--ink)' }}>{state.reminders.waterIntervalMin} min</strong>
          </button>
        </div>

        {/* Photo Card */}
        <div className="card glass t-photo">
          <img
            ref={photoImgRef}
            src="/photos/fresh-start.jpg?v=3"
            alt="Morning mist over a lake between pine-covered hills"
          />
          <div className="t-photo__cap">
            <div style={{ fontFamily: 'var(--font-head)', fontSize: 'var(--fs-xl)', fontWeight: 600, lineHeight: 1.25 }}>
              Every morning is a
              <br />
              fresh start.
            </div>
            <div
              style={{
                width: 34,
                height: 2,
                borderRadius: 999,
                background: 'var(--accent)',
                marginTop: 10,
              }}
            />
          </div>
        </div>

        {/* Today's Plan */}
        <div className="card glass t-plan">
          <div className="card-head">
            <span className="card-kicker">TODAY’S PLAN</span>
            <button
              type="button"
              className="icon-btn"
              style={{ width: 28, height: 28, background: 'transparent' }}
              aria-label="Plan a block"
              onClick={() => setNewModal('block')}
            >
              <Plus size={16} />
            </button>
          </div>

          <div className="plan-list">
            {todayBlocks.map((b) => {
              const h = Math.floor(b.startHour);
              const m = Math.round((b.startHour - h) * 60);
              const timeStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
              const isNow = b.id === activeBlockId;
              return (
                <div key={b.id} className="plan-row">
                  <span className="plan-time" style={{ color: isNow ? 'var(--accent-text)' : undefined }}>
                    {timeStr}
                  </span>
                  <span
                    className="plan-dot"
                    style={{
                      background: AREA_META[b.area].color,
                      boxShadow: isNow ? '0 0 0 3px var(--accent-soft)' : undefined,
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => navigate('/planner/day')}
                    style={{
                      border: 0,
                      background: 'transparent',
                      padding: 0,
                      fontSize: 'var(--fs-sm)',
                      fontWeight: isNow ? 600 : 500,
                      color: 'var(--ink)',
                      textAlign: 'left',
                    }}
                  >
                    {b.title}
                  </button>
                  {isNow && <span className="now-pill">Now</span>}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer Strip */}
      <footer className="waking-foot glass" style={{ marginTop: 'var(--gap)' }} aria-label={`${wakingPct}% of your waking day has passed`}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <Mountain size={15} style={{ color: 'var(--accent)' }} />
          <span>Small steps every day</span>
        </div>
        <div className="progress-track" style={{ flex: 1 }}>
          <div className="progress-fill" style={{ width: `${Math.max(2, wakingPct)}%` }} />
        </div>
        <span style={{ flexShrink: 0 }}>big changes over time.</span>
      </footer>
    </div>
  );
};
