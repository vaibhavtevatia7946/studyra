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
  } = useCrestly();

  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);
  const navScrollRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const prevPillRectRef = useRef<{ left: number; top: number; width: number; height: number } | null>(null);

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

  // Liquid sliding green pill animation (Crestly-style)
  useLayoutEffect(() => {
    const container = navScrollRef.current;
    const pill = pillRef.current;
    if (!container || !pill) return;

    const updatePill = (animate: boolean) => {
      const activeEl = container.querySelector('.snav__item.is-active') as HTMLElement | null;
      if (!activeEl) {
        pill.style.opacity = '0';
        return;
      }

      const nextRect = {
        left: activeEl.offsetLeft,
        top: activeEl.offsetTop,
        width: activeEl.offsetWidth,
        height: activeEl.offsetHeight,
      };

      const prev = prevPillRectRef.current;
      prevPillRectRef.current = nextRect;

      pill.style.width = `${nextRect.width}px`;
      pill.style.height = `${nextRect.height}px`;
      pill.style.transform = `translate3d(${nextRect.left}px, ${nextRect.top}px, 0)`;
      pill.style.opacity = '1';

      const reduced =
        state.appearance.motion === 'calm' ||
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (!animate || reduced || !prev) return;
      if (Math.abs(prev.top - nextRect.top) < 1 && Math.abs(prev.left - nextRect.left) < 1) return;

      const dy = prev.top - nextRect.top;
      const dx = prev.left - nextRect.left;
      const stretchY = Math.min(1.24, 1 + Math.abs(dy) / 360);

      pill.animate(
        [
          {
            transform: `translate3d(${prev.left}px, ${prev.top}px, 0) scaleY(1)`,
            width: `${prev.width}px`,
            height: `${prev.height}px`,
          },
          {
            transform: `translate3d(${(prev.left + nextRect.left) / 2}px, ${(prev.top + nextRect.top) / 2}px, 0) scaleY(${stretchY})`,
            width: `${(prev.width + nextRect.width) / 2}px`,
            height: `${nextRect.height}px`,
            offset: 0.42,
          },
          {
            transform: `translate3d(${nextRect.left}px, ${nextRect.top}px, 0) scaleY(1)`,
            width: `${nextRect.width}px`,
            height: `${nextRect.height}px`,
          },
        ],
        {
          duration: 380,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        }
      );

      // Subtle bounce on destination nav icon (Crestly Fo)
      const svg = activeEl.querySelector('svg');
      if (svg && !dx) {
        svg.animate([{ transform: 'scale(0.72)' }, { transform: 'scale(1)' }], {
          duration: 520,
          easing: 'cubic-bezier(0.34, 1.75, 0.64, 1)',
        });
      }
    };

    updatePill(true);
    const onResize = () => updatePill(false);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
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
            <img src="/photos/avatar.jpg?v=3" alt={state.profile.name} className="av" style={{ objectFit: 'cover', objectPosition: 'center 20%' }} />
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
                  showToast('Signed in as demo account Elif Demir');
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
