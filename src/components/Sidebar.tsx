import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import {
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
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  Pause,
  ChevronsUpDown,
  Sun,
  Moon,
  Monitor,
  User,
  Sparkles,
  Keyboard,
  LogOut,
  Check,
} from 'lucide-react';
import { useCrestly } from '../context/CrestlyContext';

function formatMMSS(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const Sidebar: React.FC = () => {
  const {
    state,
    route,
    navigate,
    sidebarRail,
    toggleSidebarRail,
    secondsLeft,
    timerRunning,
    toggleTimer,
    timerMode,
    focusLengths,
    setTheme,
    setShortcutsOpen,
    showToast,
    logout,
  } = useCrestly();

  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);
  const navScrollRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const currentInsetRef = useRef<{ top: number; right: number; bottom: number; left: number } | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const openGoalsCount = state.dailyGoals.filter((g) => !g.done).length;
  const section = route.split('/').filter(Boolean)[0] || 'today';

  // Solid green clip-path sweep transition (Crestly-style)
  useLayoutEffect(() => {
    const container = navScrollRef.current;
    const pill = pillRef.current;
    if (!container || !pill) return;

    const easePower3Out = (t: number) => 1 - Math.pow(1 - t, 3);
    const easePower3InOut = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const applyClip = (inset: { top: number; right: number; bottom: number; left: number }) => {
      currentInsetRef.current = inset;
      pill.style.clipPath = `inset(${inset.top}px ${inset.right}px ${inset.bottom}px ${inset.left}px round 12px)`;
    };

    const updatePill = (animate: boolean) => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }

      const activeEl = container.querySelector('.snav__item.is-active') as HTMLElement | null;
      if (!activeEl) {
        pill.style.opacity = '0';
        return;
      }

      const boxW = container.clientWidth;
      const boxH = Math.max(container.clientHeight, container.scrollHeight);
      pill.style.height = `${boxH}px`;
      pill.style.opacity = '1';

      const target = {
        top: activeEl.offsetTop,
        right: Math.max(0, boxW - (activeEl.offsetLeft + activeEl.offsetWidth)),
        bottom: Math.max(0, boxH - (activeEl.offsetTop + activeEl.offsetHeight)),
        left: activeEl.offsetLeft,
      };

      const start = currentInsetRef.current;
      const reduced =
        state.appearance.motion === 'calm' ||
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      if (!animate || reduced || !start) {
        applyClip(target);
        return;
      }

      const unchanged =
        Math.abs(start.top - target.top) < 0.5 &&
        Math.abs(start.right - target.right) < 0.5 &&
        Math.abs(start.bottom - target.bottom) < 0.5 &&
        Math.abs(start.left - target.left) < 0.5;
      if (unchanged) {
        applyClip(target);
        return;
      }

      const movingDown = target.top > start.top;
      const topDuration = movingDown ? 550 : 360;
      const bottomDuration = movingDown ? 360 : 550;
      const sideDuration = 450;
      const maxDuration = 550;
      const t0 = performance.now();

      const step = (now: number) => {
        const elapsed = now - t0;
        const pTop = Math.min(1, elapsed / topDuration);
        const pBottom = Math.min(1, elapsed / bottomDuration);
        const pSide = Math.min(1, elapsed / sideDuration);

        const eTop = movingDown ? easePower3InOut(pTop) : easePower3Out(pTop);
        const eBottom = movingDown ? easePower3Out(pBottom) : easePower3InOut(pBottom);
        const eSide = easePower3InOut(pSide);

        applyClip({
          top: start.top + (target.top - start.top) * eTop,
          right: start.right + (target.right - start.right) * eSide,
          bottom: start.bottom + (target.bottom - start.bottom) * eBottom,
          left: start.left + (target.left - start.left) * eSide,
        });

        if (elapsed < maxDuration) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          rafRef.current = null;
          applyClip(target);
        }
      };

      rafRef.current = requestAnimationFrame(step);
    };

    updatePill(true);

    const onResize = () => updatePill(false);
    window.addEventListener('resize', onResize);

    let lastW = container.clientWidth;
    let lastH = container.clientHeight;
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            const w = container.clientWidth;
            const h = container.clientHeight;
            if (w !== lastW || h !== lastH) {
              lastW = w;
              lastH = h;
              updatePill(false);
            }
          })
        : null;
    observer?.observe(container);

    return () => {
      window.removeEventListener('resize', onResize);
      observer?.disconnect();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [section, sidebarRail, state.appearance.motion]);

  const totalForMode = focusLengths[timerMode] * 60;
  const pct = totalForMode > 0 ? Math.max(0, Math.min(1, 1 - secondsLeft / totalForMode)) : 0;
  const r = 13;
  const circ = 2 * Math.PI * r;

  const yourDayItems = [
    { id: 'today', label: 'Today', path: '/today', icon: Home, chevron: false },
    { id: 'focus', label: 'Focus', path: '/focus/timer', icon: Timer, chevron: true },
    { id: 'goals', label: 'Goals', path: '/goals/daily', icon: Target, chevron: false, badge: openGoalsCount },
    { id: 'habits', label: 'Habits', path: '/habits/tracker', icon: CheckSquare, chevron: true },
    { id: 'planner', label: 'Planner', path: '/planner/day', icon: Calendar, chevron: true },
  ];

  const reflectItems = [
    { id: 'wellness', label: 'Wellness', path: '/wellness/water', icon: HeartPulse, chevron: true },
    { id: 'journal', label: 'Journal', path: '/journal/entries', icon: BookOpen, chevron: true },
    { id: 'insights', label: 'Insights', path: '/insights', icon: TrendingUp, chevron: false },
  ];

  const bottomItems = [
    { id: 'settings', label: 'Settings', path: '/settings/profile', icon: Settings, chevron: true },
    { id: 'help', label: 'Help', path: '/help/guides', icon: HelpCircle, chevron: true },
  ];

  const miniLabel = timerRunning
    ? timerMode === 'pomodoro'
      ? 'Focusing now'
      : 'On a break'
    : 'Ready to focus';

  return (
    <aside className="side glass" aria-label="Sidebar">
      <div className="side__brand">
        <a
          href="/today"
          className="brand-link"
          onClick={(e) => {
            e.preventDefault();
            navigate('/today');
          }}
        >
          <div className="brand-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 6.5A2.5 2.5 0 0 1 4.5 4H10a2 2 0 0 1 2 2v13.5a1.5 1.5 0 0 0-1.5-1.5H4.5A2.5 2.5 0 0 1 2 15.5z" />
              <path d="M22 6.5A2.5 2.5 0 0 0 19.5 4H14a2 2 0 0 0-2 2v13.5a1.5 1.5 0 0 1 1.5-1.5h6A2.5 2.5 0 0 0 22 15.5z" />
              <circle cx="12" cy="2.2" r="0.9" fill="currentColor" stroke="none" />
            </svg>
          </div>
          <div className="brand-text">
            <span className="brand-name">Studyra</span>
            <span className="brand-sub">Daily planner</span>
          </div>
        </a>
        <button
          type="button"
          className="icon-btn"
          title={sidebarRail ? 'Expand sidebar [' : 'Collapse sidebar ['}
          aria-label="Toggle sidebar"
          onClick={toggleSidebarRail}
        >
          {sidebarRail ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
        </button>
      </div>

      <div className="side__scroll" ref={navScrollRef}>
        <span className="snav__pill" ref={pillRef} aria-hidden="true" />
        <nav className="snav__group" aria-label="Main">
          <div className="snav__label">YOUR DAY</div>
          {yourDayItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <a
                key={item.id}
                href={item.path}
                className={`snav__item ${active ? 'is-active' : ''}`}
                aria-current={active ? 'page' : undefined}
                title={sidebarRail ? item.label : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(item.path);
                }}
              >
                <Icon size={17} strokeWidth={1.9} />
                <span className="snav__text">{item.label}</span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <>
                    <span className="snav__badge">{item.badge}</span>
                    {sidebarRail && !active && <span className="snav__dot" />}
                  </>
                )}
                {item.chevron && <ChevronRight size={14} className="snav__chev" />}
              </a>
            );
          })}
        </nav>

        <nav className="snav__group" aria-label="Reflect">
          <div className="snav__label">REFLECT</div>
          {reflectItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <a
                key={item.id}
                href={item.path}
                className={`snav__item ${active ? 'is-active' : ''}`}
                aria-current={active ? 'page' : undefined}
                title={sidebarRail ? item.label : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(item.path);
                }}
              >
                <Icon size={17} strokeWidth={1.9} />
                <span className="snav__text">{item.label}</span>
                {item.chevron && <ChevronRight size={14} className="snav__chev" />}
              </a>
            );
          })}
        </nav>

        <nav className="snav__group" style={{ marginTop: 'auto' }} aria-label="Preferences">
          {bottomItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <a
                key={item.id}
                href={item.path}
                className={`snav__item ${active ? 'is-active' : ''}`}
                aria-current={active ? 'page' : undefined}
                title={sidebarRail ? item.label : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(item.path);
                }}
              >
                <Icon size={17} strokeWidth={1.9} />
                <span className="snav__text">{item.label}</span>
                {item.chevron && <ChevronRight size={14} className="snav__chev" />}
              </a>
            );
          })}
        </nav>
      </div>

      <div className="side__foot">
        <div className="mini-focus">
          <a
            href="/focus/timer"
            className="mini-focus__ring"
            title="Open Focus timer"
            onClick={(e) => {
              e.preventDefault();
              navigate('/focus/timer');
            }}
          >
            <svg width="34" height="34" viewBox="0 0 34 34">
              <circle
                cx="17"
                cy="17"
                r={r}
                fill="none"
                stroke="var(--line-2)"
                strokeWidth="2.5"
              />
              <circle
                cx="17"
                cy="17"
                r={r}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="2.5"
                strokeDasharray={circ}
                strokeDashoffset={circ * (1 - pct)}
                strokeLinecap="round"
                transform="rotate(-90 17 17)"
              />
            </svg>
            <Timer size={13} style={{ position: 'absolute', color: 'var(--accent-text)' }} />
          </a>

          <a
            href="/focus/timer"
            className="mini-focus__info"
            onClick={(e) => {
              e.preventDefault();
              navigate('/focus/timer');
            }}
          >
            <span className="mini-focus__sub">{miniLabel}</span>
            <span className="mini-focus__time">{formatMMSS(secondsLeft)}</span>
          </a>

          <button
            type="button"
            className="mini-focus__play"
            aria-label={timerRunning ? 'Pause timer' : 'Start the timer'}
            onClick={toggleTimer}
          >
            {timerRunning ? <Pause size={13} /> : <Play size={13} />}
          </button>
        </div>

        <div ref={accountRef} style={{ position: 'relative' }}>
          <button
            type="button"
            className="profile-btn"
            onClick={() => setAccountOpen((o) => !o)}
          >
            {state.profile.avatarUrl || state.profile.email.trim().toLowerCase() === 'vaibhav@studyra.app' ? (
              <img
                src={state.profile.avatarUrl || '/photos/avatar.jpg?v=3'}
                alt={state.profile.name}
                className="av"
                style={{ objectFit: 'cover', objectPosition: 'center 20%' }}
              />
            ) : (
              <span
                className="av"
                aria-hidden="true"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'var(--accent)',
                  color: 'var(--on-accent)',
                  fontWeight: 700,
                  fontSize: 12,
                }}
              >
                {(state.profile.name || 'U')
                  .split(/\s+/)
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((p) => p[0]?.toUpperCase())
                  .join('') || 'U'}
              </span>
            )}
            <div className="profile-btn__meta">
              <span className="profile-btn__name">{state.profile.name}</span>
              <span className="profile-btn__city">{state.profile.city}</span>
            </div>
            <ChevronsUpDown size={14} className="profile-btn__chev" style={{ color: 'var(--muted)' }} />
          </button>

          {accountOpen && (
            <div
              className="popover popover-surface"
              style={{ left: 0, bottom: 'calc(100% + 8px)', width: 236 }}
            >
              <div className="popover__head">
                {state.profile.name.toUpperCase()} · {state.profile.email.toUpperCase()}
              </div>
              <button
                type="button"
                className="popover__item"
                onClick={() => {
                  setTheme('light');
                  setAccountOpen(false);
                }}
              >
                <Sun size={15} />
                <span style={{ flex: 1 }}>Light</span>
                {state.appearance.theme === 'light' && <Check size={14} />}
              </button>
              <button
                type="button"
                className="popover__item"
                onClick={() => {
                  setTheme('dark');
                  setAccountOpen(false);
                }}
              >
                <Moon size={15} />
                <span style={{ flex: 1 }}>Dark</span>
                {state.appearance.theme === 'dark' && <Check size={14} />}
              </button>
              <button
                type="button"
                className="popover__item"
                onClick={() => {
                  setTheme('system');
                  setAccountOpen(false);
                }}
              >
                <Monitor size={15} />
                <span style={{ flex: 1 }}>Match system</span>
                {state.appearance.theme === 'system' && <Check size={14} />}
              </button>
              <div className="popover__sep" />
              <button
                type="button"
                className="popover__item"
                onClick={() => {
                  navigate('/settings/profile');
                  setAccountOpen(false);
                }}
              >
                <User size={15} />
                <span>Profile</span>
              </button>
              <button
                type="button"
                className="popover__item"
                onClick={() => {
                  navigate('/settings/appearance');
                  setAccountOpen(false);
                }}
              >
                <Sparkles size={15} />
                <span>Appearance</span>
              </button>
              <button
                type="button"
                className="popover__item"
                onClick={() => {
                  setShortcutsOpen(true);
                  setAccountOpen(false);
                }}
              >
                <Keyboard size={15} />
                <span style={{ flex: 1 }}>Keyboard shortcuts</span>
                <span className="kbd">?</span>
              </button>
              <div className="popover__sep" />
              <button
                type="button"
                className="popover__item"
                style={{ color: 'var(--bad)' }}
                onClick={() => {
                  setAccountOpen(false);
                  logout();
                }}
              >
                <LogOut size={15} />
                <span>Sign out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
