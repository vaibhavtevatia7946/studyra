import React from 'react';
import { CrestlyProvider, useCrestly } from './context/CrestlyContext';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { Overlays } from './components/Overlays';
import { TodayPage } from './pages/TodayPage';
import { FocusPage } from './pages/FocusPage';
import { GoalsPage } from './pages/GoalsPage';
import { HabitsPage } from './pages/HabitsPage';
import { PlannerPage } from './pages/PlannerPage';
import { WellnessPage } from './pages/WellnessPage';
import { JournalPage } from './pages/JournalPage';
import { InsightsPage } from './pages/InsightsPage';
import { SettingsPage } from './pages/SettingsPage';
import { HelpPage } from './pages/HelpPage';

const CrestlyShell: React.FC = () => {
  const { route } = useCrestly();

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

  return (
    <>
      <div className="backdrop" aria-hidden="true">
        <img className="backdrop__day" src="/photos/backdrop-dawn.jpg?v=2" alt="" />
        <img className="backdrop__night" src="/photos/backdrop-dusk.jpg?v=2" alt="" />
        <div className="backdrop__veil" />
      </div>

      <div className="shell">
        <Sidebar />
        <div className="main-col">
          <Topbar />
          <main style={{ display: 'flex', flexDirection: 'column', gap: 'var(--gap)' }}>
            {renderPage()}
          </main>
          <footer className="site-copy glass" aria-label="Copyright notice">
            <span>© 2026 Studyra · Vaibhav Tevatia. All Rights Reserved.</span>
            <span>All rights reserved · Unauthorized copying prohibited</span>
          </footer>
        </div>
      </div>

      <Overlays />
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
