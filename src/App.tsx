import React, { Suspense, lazy, useEffect, useLayoutEffect, useRef } from 'react';
import { CrestlyProvider, useCrestly } from './context/CrestlyContext';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { Overlays } from './components/Overlays';
import { MobileDrawer, MobileTabbar } from './components/MobileNav';
import { LoginPage } from './pages/LoginPage';

const TodayPage = lazy(() => import('./pages/TodayPage').then((m) => ({ default: m.TodayPage })));
const FocusPage = lazy(() => import('./pages/FocusPage').then((m) => ({ default: m.FocusPage })));
const GoalsPage = lazy(() => import('./pages/GoalsPage').then((m) => ({ default: m.GoalsPage })));
const HabitsPage = lazy(() => import('./pages/HabitsPage').then((m) => ({ default: m.HabitsPage })));
const PlannerPage = lazy(() => import('./pages/PlannerPage').then((m) => ({ default: m.PlannerPage })));
const WellnessPage = lazy(() => import('./pages/WellnessPage').then((m) => ({ default: m.WellnessPage })));
const JournalPage = lazy(() => import('./pages/JournalPage').then((m) => ({ default: m.JournalPage })));
const InsightsPage = lazy(() => import('./pages/InsightsPage').then((m) => ({ default: m.InsightsPage })));
const SettingsPage = lazy(() => import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })));
const HelpPage = lazy(() => import('./pages/HelpPage').then((m) => ({ default: m.HelpPage })));

const CrestlyShell: React.FC = () => {
  const { state, route, playingYoutube, soundVolume, isAuthenticated, toast } = useCrestly();
  const isCalm = state.appearance.motion === 'calm';
  const shellRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const ytFrameRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const win = ytFrameRef.current?.contentWindow;
    if (!win || !playingYoutube) return;
    win.postMessage(
      JSON.stringify({
        event: 'command',
        func: 'setVolume',
        args: [Math.round(soundVolume * 100)],
      }),
      '*'
    );
  }, [soundVolume, playingYoutube]);

  // Initial page refresh entrance for sidebar & topbar (Crestly-style)
  useLayoutEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const shell = shellRef.current;
    if (!shell) return;
    const side = shell.querySelector('.side');
    const top = shell.querySelector('.top');
    const footCopy = shell.querySelector('.site-copy');

    if (isCalm) {
      side?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out', fill: 'backwards' });
      top?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out', fill: 'backwards' });
      footCopy?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out', fill: 'backwards' });
      return;
    }

    side?.animate(
      [
        { opacity: 0, transform: 'translateX(-14px)' },
        { opacity: 1, transform: 'translateX(0)' },
      ],
      { duration: 600, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' }
    );
    top?.animate(
      [
        { opacity: 0, transform: 'translateY(-16px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ],
      { duration: 700, delay: 60, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' }
    );
    footCopy?.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 600,
      delay: 650,
      easing: 'ease-out',
      fill: 'backwards',
    });
  }, []);

  // Staggered card, bar & row entrance matching Crestly (Oo, ko, Do)
  useLayoutEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const main = mainRef.current;
    if (!main) return;

    const head = main.querySelector('.page-head');
    if (head) {
      head.animate(
        isCalm
          ? [{ opacity: 0 }, { opacity: 1 }]
          : [
              { opacity: 0, transform: 'translateY(18px) scale(0.988)' },
              { opacity: 1, transform: 'translateY(0) scale(1)' },
            ],
        {
          duration: isCalm ? 480 : 750,
          easing: isCalm ? 'ease-out' : 'cubic-bezier(0.16, 1, 0.3, 1)',
          fill: 'backwards',
        }
      );
    }

    const cards = Array.from(main.querySelectorAll('.card'));
    cards.forEach((card, idx) => {
      const tilt = idx % 2 ? 1.6 : -1.6;
      card.animate(
        isCalm
          ? [
              { opacity: 0, transform: 'translateY(6px)' },
              { opacity: 1, transform: 'translateY(0)' },
            ]
          : [
              { opacity: 0, transform: `translateY(30px) rotate(${tilt}deg)` },
              { opacity: 1, transform: 'translateY(0) rotate(0deg)' },
            ],
        {
          duration: isCalm ? 550 : 900,
          delay: isCalm ? Math.min(idx * 35, 240) : Math.min(idx * 70, 560),
          easing: isCalm ? 'cubic-bezier(0.39, 0.575, 0.565, 1)' : 'cubic-bezier(0.16, 1, 0.3, 1)',
          fill: 'backwards',
        }
      );
    });

    if (!isCalm) {
      const barsY = Array.from(main.querySelectorAll('.pv__bar i, .anim-bar-y'));
      barsY.forEach((bar, idx) => {
        bar.animate(
          [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }],
          {
            duration: 900,
            delay: 140 + Math.min(idx * 30, 420),
            easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
            fill: 'backwards',
          }
        );
      });

      const fillsX = Array.from(main.querySelectorAll('.progress-fill'));
      fillsX.forEach((fill, idx) => {
        fill.animate(
          [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
          {
            duration: 850,
            delay: 180 + Math.min(idx * 40, 300),
            easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
            fill: 'backwards',
          }
        );
      });
    }

    const rows = Array.from(main.querySelectorAll('.goal-row, .plan-row, .cal-day, .arow, .waking-foot'));
    rows.forEach((row, idx) => {
      if (row.classList.contains('waking-foot')) {
        row.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 550,
          delay: isCalm ? 150 : 580,
          easing: 'ease-out',
          fill: 'backwards',
        });
      } else {
        row.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: isCalm ? 450 : 420,
          delay: isCalm ? Math.min(idx * 15, 180) : 220 + Math.min(idx * 18, 320),
          easing: 'ease-out',
          fill: 'backwards',
        });
      }
    });
  }, [route, isCalm]);

  // Global Crestly button & icon spring animation (Fo)
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (isCalm || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
      const target = e.target as HTMLElement | null;
      const btn = target?.closest('button, a.snav__item, [role="button"]') as HTMLElement | null;
      if (!btn) return;

      const svg = btn.querySelector('svg');
      if (svg) {
        svg.animate([{ transform: 'scale(0.7)' }, { transform: 'scale(1)' }], {
          duration: 550,
          easing: 'cubic-bezier(0.34, 1.75, 0.64, 1)',
        });
      }
      if (
        btn.classList.contains('btn') ||
        btn.classList.contains('pill-btn') ||
        btn.classList.contains('chip') ||
        btn.classList.contains('preset') ||
        btn.classList.contains('top__icon') ||
        btn.classList.contains('icon-btn') ||
        btn.classList.contains('stepper-btn') ||
        btn.classList.contains('search-pill') ||
        btn.classList.contains('goal-check') ||
        btn.classList.contains('hdot') ||
        btn.classList.contains('cal-day') ||
        btn.classList.contains('switch') ||
        btn.closest('.aseg')
      ) {
        btn.animate([{ transform: 'scale(0.92)' }, { transform: 'scale(1)' }], {
          duration: 420,
          easing: 'cubic-bezier(0.34, 1.65, 0.64, 1)',
        });
      }
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [isCalm]);

  const renderPage = () => {
    if (route.startsWith('/focus')) return <FocusPage />;
    if (route.startsWith('/goals')) return <GoalsPage />;
    if (route.startsWith('/habits')) return <HabitsPage />;
    if (route.startsWith('/planner')) return <PlannerPage />;
    if (route.startsWith('/wellness')) return <WellnessPage />;
    if (route.startsWith('/journal')) return <JournalPage />;
    if (route.startsWith('/insights')) return <InsightsPage />;
    if (route.startsWith('/settings')) return <SettingsPage />;
    if (route.startsWith('/help')) return <HelpPage />;
    return <TodayPage />;
  };

  if (!isAuthenticated || route === '/login') {
    return (
      <>
        <LoginPage />
        {toast && (
          <div className="toast" role="status" style={{ top: 18, bottom: 'auto' }}>
            {toast}
          </div>
        )}
      </>
    );
  }

  return (
    <>
      <div className="backdrop" aria-hidden="true">
        <img className="backdrop__day" src="/photos/backdrop-dawn.jpg?v=2" alt="" />
        <img className="backdrop__night" src="/photos/backdrop-dusk.jpg?v=2" alt="" />
        <div className="backdrop__veil" />
      </div>

      <div className="shell" ref={shellRef}>
        <Sidebar />
        <div className="main-col">
          <Topbar />
          <main ref={mainRef} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--gap)' }}>
            <Suspense fallback={<div className="card" style={{ padding: 24, opacity: 0.7 }}>Loading…</div>}>
              {renderPage()}
            </Suspense>
          </main>
          <footer className="site-copy glass" aria-label="Copyright notice">
            <span>© {new Date().getFullYear()} Studyra · Vaibhav Tevatia. All Rights Reserved.</span>
            <span>All rights reserved · Unauthorized copying prohibited</span>
          </footer>
        </div>
      </div>

      <MobileTabbar />
      <MobileDrawer />
      <Overlays />

      {playingYoutube && (
        <iframe
          key={playingYoutube.videoId}
          ref={ytFrameRef}
          title={playingYoutube.title}
          src={`https://www.youtube-nocookie.com/embed/${playingYoutube.videoId}?autoplay=1&loop=1&playlist=${playingYoutube.videoId}&enablejsapi=1&controls=0`}
          allow="autoplay; encrypted-media"
          onLoad={() => {
            window.setTimeout(() => {
              ytFrameRef.current?.contentWindow?.postMessage(
                JSON.stringify({
                  event: 'command',
                  func: 'setVolume',
                  args: [Math.round(soundVolume * 100)],
                }),
                '*'
              );
            }, 450);
          }}
          style={{
            position: 'fixed',
            width: 1,
            height: 1,
            opacity: 0,
            pointerEvents: 'none',
            border: 0,
            left: -9999,
            top: -9999,
          }}
        />
      )}
    </>
  );
};

export const App: React.FC = () => {
  return (
    <CrestlyProvider>
      <CrestlyShell />
    </CrestlyProvider>
  );
};

export default App;
