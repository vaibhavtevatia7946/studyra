import React, { useEffect, useRef, useState } from 'react';
import {
  Search,
  Plus,
  Sun,
  Moon,
  Bell,
  Target,
  CheckSquare,
  Calendar,
  BookOpen,
  Flame,
  Droplet,
  BarChart2,
  Monitor,
  User,
  Sparkles,
  Keyboard,
  LogOut,
  Check,
  ChevronRight,
  Menu,
} from 'lucide-react';
import { useCrestly } from '../context/CrestlyContext';
import { getGreeting } from '../utils/date';

const ROUTE_TITLES: Record<string, [string, string?]> = {
  '/today': ['Today'],
  '/focus': ['Focus', 'Timer'],
  '/focus/timer': ['Focus', 'Timer'],
  '/focus/sessions': ['Focus', 'Sessions'],
  '/focus/sounds': ['Focus', 'Soundscapes'],
  '/goals': ['Goals', 'Today'],
  '/goals/daily': ['Goals', 'Today'],
  '/goals/weekly': ['Goals', 'This week'],
  '/goals/milestones': ['Goals', 'Milestones'],
  '/habits': ['Habits', 'Tracker'],
  '/habits/tracker': ['Habits', 'Tracker'],
  '/habits/streaks': ['Habits', 'Streaks'],
  '/habits/year': ['Habits', 'Year view'],
  '/planner': ['Planner', 'Day'],
  '/planner/day': ['Planner', 'Day'],
  '/planner/week': ['Planner', 'Week'],
  '/planner/month': ['Planner', 'Month'],
  '/wellness': ['Wellness', 'Water'],
  '/wellness/water': ['Wellness', 'Water'],
  '/wellness/sleep': ['Wellness', 'Sleep'],
  '/wellness/mood': ['Wellness', 'Mood'],
  '/journal': ['Journal', 'Entries'],
  '/journal/entries': ['Journal', 'Entries'],
  '/journal/gratitude': ['Journal', 'Gratitude'],
  '/insights': ['Insights'],
  '/settings': ['Settings', 'Profile'],
  '/settings/profile': ['Settings', 'Profile'],
  '/settings/appearance': ['Settings', 'Appearance'],
  '/settings/reminders': ['Settings', 'Reminders'],
  '/settings/data': ['Settings', 'Data'],
  '/help': ['Help', 'Guides'],
  '/help/guides': ['Help', 'Guides'],
  '/help/contact': ['Help', 'Contact us'],
};

export const Topbar: React.FC = () => {
  const {
    state,
    now,
    route,
    navigate,
    resolvedTheme,
    setTheme,
    setSearchOpen,
    setNewModal,
    setShortcutsOpen,
    markAllNotificationsRead,
    markNotificationRead,
    showToast,
    logout,
    setMobileMenuOpen,
  } = useCrestly();

  const [newMenuOpen, setNewMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const rightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (rightRef.current && !rightRef.current.contains(e.target as Node)) {
        setNewMenuOpen(false);
        setNotifOpen(false);
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const firstName = state.profile.name.split(' ')[0] || 'Vaibhav';
  const greeting = getGreeting(now.getHours());
  const crumbs = ROUTE_TITLES[route] || (route.startsWith('/journal/entries/') ? ['Journal', 'Entries'] : ['Today']);
  const unreadCount = state.notifications.filter((n) => n.unread).length;

  const renderNotifIcon = (icon: string) => {
    if (icon === 'flame') return <Flame size={15} style={{ color: 'var(--accent)' }} />;
    if (icon === 'moon') return <Moon size={15} style={{ color: 'var(--accent-2)' }} />;
    if (icon === 'target') return <Target size={15} style={{ color: 'var(--accent)' }} />;
    if (icon === 'droplet') return <Droplet size={15} style={{ color: 'var(--warn)' }} />;
    return <BarChart2 size={15} style={{ color: 'var(--accent-2)' }} />;
  };

  return (
    <header className="top glass">
      <div className="top__mob-left">
        <button
          type="button"
          className="top__icon top__menu"
          aria-label="Open menu"
          onClick={() => setMobileMenuOpen(true)}
        >
          <Menu size={18} />
        </button>
        <a
          href="/today"
          className="top__brand"
          aria-label="Studyra — Today"
          onClick={(e) => {
            e.preventDefault();
            navigate('/today');
          }}
        >
          <span className="top__brand-mark" aria-hidden="true">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 6.5A2.5 2.5 0 0 1 4.5 4H10a2 2 0 0 1 2 2v13.5a1.5 1.5 0 0 0-1.5-1.5H4.5A2.5 2.5 0 0 1 2 15.5z" />
              <path d="M22 6.5A2.5 2.5 0 0 0 19.5 4H14a2 2 0 0 0-2 2v13.5a1.5 1.5 0 0 1 1.5-1.5h6A2.5 2.5 0 0 0 22 15.5z" />
              <circle cx="12" cy="2.2" r="0.9" fill="currentColor" stroke="none" />
            </svg>
          </span>
        </a>
        <span className="top__title">{crumbs[0]}</span>
      </div>

      <div className="crumb">
        <span>{greeting}, {firstName}</span>
        {crumbs.map((c, idx) => (
          <React.Fragment key={`${c ?? 'crumb'}-${idx}`}>
            <ChevronRight size={13} style={{ opacity: 0.5 }} />
            <span className={idx === crumbs.length - 1 ? 'crumb__cur' : ''}>{c}</span>
          </React.Fragment>
        ))}
      </div>

      <div className="top__right" ref={rightRef}>
        <button
          type="button"
          className="search-pill"
          onClick={() => setSearchOpen(true)}
        >
          <span className="search-pill__left">
            <Search size={15} />
            <span className="search-pill__txt">Search anything...</span>
          </span>
          <span className="kbd">⌘K</span>
        </button>

        {/* + New */}
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            className="btn btn--primary top__new"
            onClick={() => {
              setNewMenuOpen((o) => !o);
              setNotifOpen(false);
              setAccountOpen(false);
            }}
          >
            <Plus size={15} />
            <span>New</span>
          </button>

          {newMenuOpen && (
            <div
              className="popover popover-surface"
              style={{ right: 0, top: 'calc(100% + 10px)', width: 220 }}
            >
              <div className="popover__head">NEW</div>
              <button
                type="button"
                className="popover__item"
                onClick={() => {
                  setNewMenuOpen(false);
                  setNewModal('goal');
                }}
              >
                <Target size={15} />
                <span>New goal</span>
              </button>
              <button
                type="button"
                className="popover__item"
                onClick={() => {
                  setNewMenuOpen(false);
                  setNewModal('habit');
                }}
              >
                <CheckSquare size={15} />
                <span>New habit</span>
              </button>
              <button
                type="button"
                className="popover__item"
                onClick={() => {
                  setNewMenuOpen(false);
                  setNewModal('block');
                }}
              >
                <Calendar size={15} />
                <span>Plan a block</span>
              </button>
              <button
                type="button"
                className="popover__item"
                onClick={() => {
                  setNewMenuOpen(false);
                  setNewModal('entry');
                }}
              >
                <BookOpen size={15} />
                <span>Journal entry</span>
              </button>
            </div>
          )}
        </div>

        {/* Theme toggle */}
        <button
          type="button"
          className="top__icon top__theme"
          title={resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-label="Toggle theme"
          onClick={(e) => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark', e.currentTarget)}
        >
          {resolvedTheme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        {/* Notifications */}
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            className="top__icon"
            aria-label={`Notifications, ${unreadCount} unread`}
            onClick={() => {
              setNotifOpen((o) => !o);
              setNewMenuOpen(false);
              setAccountOpen(false);
            }}
          >
            <Bell size={17} />
            {unreadCount > 0 && <span className="bell-badge">{unreadCount}</span>}
          </button>

          {notifOpen && (
            <div
              className="popover popover-surface"
              style={{ right: 0, top: 'calc(100% + 10px)', width: 340, padding: '10px 12px' }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '4px 6px 10px',
                }}
              >
                <strong style={{ fontSize: 'var(--fs-md)' }}>Notifications</strong>
                <button
                  type="button"
                  className="link-accent"
                  style={{ fontSize: 'var(--fs-xs)' }}
                  onClick={markAllNotificationsRead}
                >
                  Mark all read
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {state.notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 11,
                      width: '100%',
                      padding: '9px 8px',
                      border: 0,
                      borderRadius: 12,
                      background: n.unread ? 'var(--card-2)' : 'transparent',
                      textAlign: 'left',
                    }}
                  >
                    <div
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 9,
                        background: 'var(--card-2)',
                        display: 'grid',
                        placeItems: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {renderNotifIcon(n.icon)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: 'var(--fs-sm)', fontWeight: 600 }}>{n.title}</span>
                        {n.unread && (
                          <span
                            style={{
                              width: 6,
                              height: 6,
                              borderRadius: '50%',
                              background: 'var(--accent)',
                            }}
                          />
                        )}
                      </div>
                      <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)', marginTop: 2 }}>
                        {n.body}
                      </div>
                      <div style={{ fontSize: 'var(--fs-2xs)', color: 'var(--muted)', marginTop: 3, opacity: 0.78 }}>
                        {n.time}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Account Avatar */}
        <div className="top__me" style={{ position: 'relative' }}>
          <button
            type="button"
            className="top__av-btn"
            aria-label="Account menu"
            onClick={() => {
              setAccountOpen((o) => !o);
              setNewMenuOpen(false);
              setNotifOpen(false);
            }}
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
          </button>

          {accountOpen && (
            <div
              className="popover popover-surface"
              style={{ right: 0, top: 'calc(100% + 10px)', width: 236 }}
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
    </header>
  );
};
