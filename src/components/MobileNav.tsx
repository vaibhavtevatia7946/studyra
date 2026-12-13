import React, { useEffect, useLayoutEffect, useRef } from 'react';
import {
  BookOpen,
  Calendar,
  CheckSquare,
  HelpCircle,
  Home,
  LogOut,
  Moon,
  MoreHorizontal,
  Plus,
  Settings,
  Sun,
  Target,
  Timer,
  TrendingUp,
  HeartPulse,
  X,
} from 'lucide-react';
import { useCrestly } from '../context/CrestlyContext';

const TAB_ITEMS = [
  { id: 'today', label: 'Today', path: '/today', icon: Home },
  { id: 'focus', label: 'Focus', path: '/focus/timer', icon: Timer },
  { id: 'habits', label: 'Habits', path: '/habits/tracker', icon: CheckSquare },
  { id: 'planner', label: 'Plan', path: '/planner/day', icon: Calendar },
];

const ALL_SECTIONS = [
  {
    id: 'today',
    label: 'Today',
    path: '/today',
    icon: Home,
    subs: [],
  },
  {
    id: 'focus',
    label: 'Focus',
    path: '/focus/timer',
    icon: Timer,
    subs: [
      { label: 'Timer', path: '/focus/timer' },
      { label: 'Sessions', path: '/focus/sessions' },
      { label: 'Soundscapes', path: '/focus/sounds' },
    ],
  },
  {
    id: 'goals',
    label: 'Goals',
    path: '/goals/daily',
    icon: Target,
    subs: [
      { label: 'Today', path: '/goals/daily' },
      { label: 'This week', path: '/goals/weekly' },
      { label: 'Milestones', path: '/goals/milestones' },
    ],
  },
  {
    id: 'habits',
    label: 'Habits',
    path: '/habits/tracker',
    icon: CheckSquare,
    subs: [
      { label: 'Tracker', path: '/habits/tracker' },
      { label: 'Streaks', path: '/habits/streaks' },
      { label: 'Year view', path: '/habits/year' },
    ],
  },
  {
    id: 'planner',
    label: 'Planner',
    path: '/planner/day',
    icon: Calendar,
    subs: [
      { label: 'Day', path: '/planner/day' },
      { label: 'Week', path: '/planner/week' },
      { label: 'Month', path: '/planner/month' },
    ],
  },
  {
    id: 'wellness',
    label: 'Wellness',
    path: '/wellness/water',
    icon: HeartPulse,
    subs: [
      { label: 'Water', path: '/wellness/water' },
      { label: 'Sleep', path: '/wellness/sleep' },
      { label: 'Mood', path: '/wellness/mood' },
    ],
  },
  {
    id: 'journal',
    label: 'Journal',
    path: '/journal/entries',
    icon: BookOpen,
    subs: [
      { label: 'Entries', path: '/journal/entries' },
      { label: 'Gratitude', path: '/journal/gratitude' },
    ],
  },
  {
    id: 'insights',
    label: 'Insights',
    path: '/insights',
    icon: TrendingUp,
    subs: [],
  },
  {
    id: 'settings',
    label: 'Settings',
    path: '/settings/profile',
    icon: Settings,
    subs: [
      { label: 'Profile', path: '/settings/profile' },
      { label: 'Appearance', path: '/settings/appearance' },
      { label: 'Reminders', path: '/settings/reminders' },
      { label: 'Data', path: '/settings/data' },
    ],
  },
  {
    id: 'help',
    label: 'Help',
    path: '/help/guides',
    icon: HelpCircle,
    subs: [
      { label: 'Guides', path: '/help/guides' },
      { label: 'Contact us', path: '/help/contact' },
    ],
  },
];

export const MobileTabbar: React.FC = () => {
  const { route, navigate, mobileMenuOpen, setMobileMenuOpen, state } = useCrestly();
  const barRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const prevInsetRef = useRef<{ top: number; right: number; bottom: number; left: number } | null>(null);
  const rafRef = useRef<number | null>(null);

  const section = route.split('/').filter(Boolean)[0] || 'today';
  const activeTabId = mobileMenuOpen
    ? 'more'
    : TAB_ITEMS.some((t) => t.id === section)
      ? section
      : 'more';

  useLayoutEffect(() => {
    const bar = barRef.current;
    const pill = pillRef.current;
    if (!bar || !pill) return;

    const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
    const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    const applyClip = (inset: { top: number; right: number; bottom: number; left: number }) => {
      prevInsetRef.current = inset;
      pill.style.clipPath = `inset(${inset.top}px ${inset.right}px ${inset.bottom}px ${inset.left}px round 14px)`;
    };

    const updatePill = (animate: boolean) => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }

      const activeEl = bar.querySelector('.tabbar__item.is-active') as HTMLElement | null;
      if (!activeEl) {
        pill.style.opacity = '0';
        return;
      }

      const boxW = bar.clientWidth;
      const boxH = bar.clientHeight;
      if (!boxW || !boxH) return;
      pill.style.opacity = '1';

      const target = {
        top: activeEl.offsetTop,
        right: Math.max(0, boxW - (activeEl.offsetLeft + activeEl.offsetWidth)),
        bottom: Math.max(0, boxH - (activeEl.offsetTop + activeEl.offsetHeight)),
        left: activeEl.offsetLeft,
      };

      const start = prevInsetRef.current;
      const reduced =
        state.appearance.motion === 'calm' ||
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      if (!animate || reduced || !start) {
        applyClip(target);
        return;
      }

      const movingRight = target.left > start.left;
      const leftDur = movingRight ? 440 : 300;
      const rightDur = movingRight ? 300 : 440;
      const maxDur = 440;
      const t0 = performance.now();

      const step = (now: number) => {
        const elapsed = now - t0;
        const pL = Math.min(1, elapsed / leftDur);
        const pR = Math.min(1, elapsed / rightDur);
        const eL = movingRight ? easeInOut(pL) : easeOut(pL);
        const eR = movingRight ? easeOut(pR) : easeInOut(pR);

        applyClip({
          top: target.top,
          right: start.right + (target.right - start.right) * eR,
          bottom: target.bottom,
          left: start.left + (target.left - start.left) * eL,
        });

        if (elapsed < maxDur) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          rafRef.current = null;
          applyClip(target);
        }
      };

      rafRef.current = requestAnimationFrame(step);
    };

    updatePill(true);

    let lastW = bar.clientWidth;
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            if (bar.clientWidth !== lastW) {
              lastW = bar.clientWidth;
              updatePill(false);
            }
          })
        : null;
    observer?.observe(bar);

    return () => {
      observer?.disconnect();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [activeTabId, state.appearance.motion]);

  return (
    <nav className="tabbar glass" ref={barRef} aria-label="Quick navigation">
      <span className="tabbar__pill" ref={pillRef} aria-hidden="true" />
      {TAB_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = activeTabId === item.id;
        return (
          <a
            key={item.id}
            href={item.path}
            className={`tabbar__item ${active ? 'is-active' : ''}`}
            aria-current={active ? 'page' : undefined}
            onClick={(e) => {
              e.preventDefault();
              setMobileMenuOpen(false);
              navigate(item.path);
            }}
          >
            <Icon size={20} strokeWidth={1.9} />
            <span>{item.label}</span>
          </a>
        );
      })}
      <button
        type="button"
        className={`tabbar__item tabbar__more ${activeTabId === 'more' ? 'is-active' : ''}`}
        aria-expanded={mobileMenuOpen}
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
      >
        <MoreHorizontal size={20} strokeWidth={1.9} />
        <span>More</span>
      </button>
    </nav>
  );
};

export const MobileDrawer: React.FC = () => {
  const {
    mobileMenuOpen,
    setMobileMenuOpen,
    route,
    navigate,
    setNewModal,
    resolvedTheme,
    setTheme,
    state,
    logout,
  } = useCrestly();

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen, setMobileMenuOpen]);

  if (!mobileMenuOpen) return null;

  const section = route.split('/').filter(Boolean)[0] || 'today';

  return (
    <div className="scrim" onClick={() => setMobileMenuOpen(false)}>
      <div
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Studyra navigation"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet__grip" aria-hidden="true" />

        <div className="drawer__head">
          <div>
            <h2>Studyra</h2>
            <p>Every page</p>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close"
            onClick={() => setMobileMenuOpen(false)}
          >
            <X size={16} />
          </button>
        </div>

        <div className="drawer__body">
          <div className="allpages__new">
            <button
              type="button"
              className="allpages__newbtn"
              onClick={() => {
                setMobileMenuOpen(false);
                setNewModal('goal');
              }}
            >
              <Plus size={16} />
              <span>New goal</span>
            </button>
            <button
              type="button"
              className="allpages__newbtn"
              onClick={() => {
                setMobileMenuOpen(false);
                setNewModal('habit');
              }}
            >
              <Plus size={16} />
              <span>New habit</span>
            </button>
            <button
              type="button"
              className="allpages__newbtn"
              onClick={() => {
                setMobileMenuOpen(false);
                setNewModal('block');
              }}
            >
              <Plus size={16} />
              <span>Plan block</span>
            </button>
            <button
              type="button"
              className="allpages__newbtn"
              onClick={() => {
                setMobileMenuOpen(false);
                setNewModal('entry');
              }}
            >
              <Plus size={16} />
              <span>Journal</span>
            </button>
          </div>

          <div className="allpages__list">
            {ALL_SECTIONS.map((sec) => {
              const Icon = sec.icon;
              const isSectionActive = section === sec.id;
              return (
                <div key={sec.id} className="allpages__sec">
                  <a
                    href={sec.path}
                    className={`allpages__area ${isSectionActive && sec.subs.length === 0 ? 'is-active' : ''}`}
                    onClick={(e) => {
                      e.preventDefault();
                      setMobileMenuOpen(false);
                      navigate(sec.path);
                    }}
                  >
                    <Icon size={17} />
                    <span>{sec.label}</span>
                  </a>
                  {sec.subs.length > 0 && (
                    <div className="allpages__subs">
                      {sec.subs.map((sub) => {
                        const subActive = route === sub.path || (sub.path === sec.path && route === `/${sec.id}`);
                        return (
                          <a
                            key={sub.path}
                            href={sub.path}
                            className={`allpages__sub ${subActive ? 'is-active' : ''}`}
                            aria-current={subActive ? 'page' : undefined}
                            onClick={(e) => {
                              e.preventDefault();
                              setMobileMenuOpen(false);
                              navigate(sub.path);
                            }}
                          >
                            {sub.label}
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="allpages__foot">
            <button
              type="button"
              className="allpages__theme"
              onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
            >
              {resolvedTheme === 'dark' ? <Moon size={16} /> : <Sun size={16} />}
              <span>{resolvedTheme === 'dark' ? 'Dark mode' : 'Light mode'}</span>
              <span className={`allpages__pill ${resolvedTheme === 'dark' ? 'is-on' : ''}`}>
                {resolvedTheme === 'dark' ? 'On' : 'Off'}
              </span>
            </button>

            <button
              type="button"
              className="allpages__signout"
              onClick={() => {
                setMobileMenuOpen(false);
                logout();
              }}
            >
              <LogOut size={15} />
              <span>Sign out ({state.profile.name.split(' ')[0]})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
