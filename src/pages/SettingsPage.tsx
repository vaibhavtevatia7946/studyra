import React, { useMemo, useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { useCrestly } from '../context/CrestlyContext';
import { PageHeader } from '../components/PageHeader';
import { PALETTES } from '../data/seedData';
import { PaletteName, ThemePreference } from '../types/crestly';

export const SettingsPage: React.FC = () => {
  const {
    state,
    route,
    navigate,
    updateProfile,
    updateAppearance,
    resetAppearance,
    updateReminders,
    exportSessionsCsv,
    exportAllJson,
    resetDemoData,
  } = useCrestly();

  const activeTab = useMemo(() => {
    if (route.startsWith('/settings/appearance')) return 'appearance';
    if (route.startsWith('/settings/reminders')) return 'reminders';
    if (route.startsWith('/settings/data')) return 'data';
    return 'profile';
  }, [route]);

  const tabs = [
    { id: 'profile', label: 'Profile', path: '/settings/profile' },
    { id: 'appearance', label: 'Appearance', path: '/settings/appearance' },
    { id: 'reminders', label: 'Reminders', path: '/settings/reminders' },
    { id: 'data', label: 'Data', path: '/settings/data' },
  ];

  // Profile form local state
  const [name, setName] = useState(state.profile.name);
  const [email, setEmail] = useState(state.profile.email);
  const [city, setCity] = useState(state.profile.city);
  const [wakeTime, setWakeTime] = useState(state.profile.wakeTime);
  const [bedTime, setBedTime] = useState(state.profile.bedTime);
  const [bio, setBio] = useState(state.profile.bio);

  const a = state.appearance;
  const r = state.reminders;

  return (
    <>
      <PageHeader
        title="Settings"
        subtitle="Make Studyra yours — your times, your colours, your reminders."
        tabs={tabs}
        activeTab={activeTab}
        onTabClick={(path) => navigate(path)}
      />

      {activeTab === 'profile' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <section className="card glass" aria-label="You">
            <div className="card-head">
              <h2>You</h2>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateProfile({ name, email, city, wakeTime, bedTime, bio });
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
            >
              <div className="grid-2" style={{ gap: 10 }}>
                <label className="field">
                  <span>Name</span>
                  <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
                </label>
                <label className="field">
                  <span>Email</span>
                  <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </label>
              </div>
              <label className="field">
                <span>City (for the weather)</span>
                <input className="input" value={city} onChange={(e) => setCity(e.target.value)} />
              </label>
              <div className="grid-2" style={{ gap: 10 }}>
                <label className="field">
                  <span>You wake at</span>
                  <input className="input" value={wakeTime} onChange={(e) => setWakeTime(e.target.value)} />
                </label>
                <label className="field">
                  <span>You go to bed at</span>
                  <input className="input" value={bedTime} onChange={(e) => setBedTime(e.target.value)} />
                </label>
              </div>
              <label className="field">
                <span>About you</span>
                <textarea className="input" rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
              </label>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn--primary">
                  Save profile
                </button>
              </div>
            </form>
          </section>

          <section className="card glass">
            <div className="card-head">
              <h2>Why the times matter</h2>
            </div>
            <p style={{ margin: 0, color: 'var(--ink-2)', lineHeight: 1.6, fontSize: 'var(--fs-sm)' }}>
              Your wake and bed times draw the line along the foot of Today — how much of your waking day has
              passed — and decide when the evening reflection reminder comes.
            </p>
          </section>
        </div>
      )}

      {activeTab === 'appearance' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <section className="card glass" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card-head" style={{ marginBottom: 0 }}>
              <h2>Appearance</h2>
              <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
                Change a setting and the whole app follows.
              </span>
            </div>

            <div className="field">
              <span>Theme · System follows your device</span>
              <div className="chips">
                {(['light', 'dark', 'system'] as ThemePreference[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={`chip ${a.theme === t ? 'is-active' : ''}`}
                    onClick={() => updateAppearance({ theme: t })}
                  >
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <span>Palette · Each one is checked for contrast in both themes</span>
              <div className="chips">
                {(Object.keys(PALETTES) as PaletteName[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={`chip ${a.palette === p ? 'is-active' : ''}`}
                    onClick={() =>
                      updateAppearance({
                        palette: p,
                        primary: PALETTES[p].primary,
                        secondary: PALETTES[p].secondary,
                        tint: PALETTES[p].tint,
                      })
                    }
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid-3" style={{ gap: 10 }}>
              <label className="field">
                <span>Primary</span>
                <input
                  type="color"
                  value={a.primary}
                  onChange={(e) => updateAppearance({ primary: e.target.value })}
                  style={{ width: '100%', height: 34, borderRadius: 8, border: '1px solid var(--line)', background: 'transparent' }}
                />
              </label>
              <label className="field">
                <span>Secondary</span>
                <input
                  type="color"
                  value={a.secondary}
                  onChange={(e) => updateAppearance({ secondary: e.target.value })}
                  style={{ width: '100%', height: 34, borderRadius: 8, border: '1px solid var(--line)', background: 'transparent' }}
                />
              </label>
              <label className="field">
                <span>Tint</span>
                <input
                  type="color"
                  value={a.tint}
                  onChange={(e) => updateAppearance({ tint: e.target.value })}
                  style={{ width: '100%', height: 34, borderRadius: 8, border: '1px solid var(--line)', background: 'transparent' }}
                />
              </label>
            </div>

            <div className="field">
              <span>Text size · Every label and figure scales</span>
              <div className="chips">
                {(['S', 'M', 'L', 'XL'] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    className={`chip ${a.textSize === sz ? 'is-active' : ''}`}
                    onClick={() => updateAppearance({ textSize: sz })}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <label className="field">
              <span>Glow · A soft halo on the main button and active page ({a.glow}%)</span>
              <input
                type="range"
                min={0}
                max={100}
                value={a.glow}
                onChange={(e) => updateAppearance({ glow: Number(e.target.value) })}
              />
            </label>

            <div className="grid-2" style={{ gap: 10 }}>
              <div className="field">
                <span>Heading font</span>
                <div className="chips">
                  {(['Urbanist', 'Oswald'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      className={`chip ${a.headingFont === f ? 'is-active' : ''}`}
                      onClick={() => updateAppearance({ headingFont: f })}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <span>Style</span>
                <div className="chips">
                  {(['glass', 'solid'] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={`chip ${a.style === s ? 'is-active' : ''}`}
                      onClick={() => updateAppearance({ style: s })}
                    >
                      {s === 'glass' ? 'Glass' : 'Solid'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <label className="field">
              <span>Roundness · Cards, buttons, inputs, menus ({a.roundness}px)</span>
              <input
                type="range"
                min={4}
                max={24}
                value={a.roundness}
                onChange={(e) => updateAppearance({ roundness: Number(e.target.value) })}
              />
            </label>

            <div className="grid-2" style={{ gap: 10 }}>
              <div className="field">
                <span>Density</span>
                <div className="chips">
                  {(['comfortable', 'compact'] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      className={`chip ${a.density === d ? 'is-active' : ''}`}
                      onClick={() => updateAppearance({ density: d })}
                    >
                      {d === 'comfortable' ? 'Comfortable' : 'Compact'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <span>Motion</span>
                <div className="chips">
                  {(['full', 'calm'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      className={`chip ${a.motion === m ? 'is-active' : ''}`}
                      onClick={() => updateAppearance({ motion: m })}
                    >
                      {m === 'full' ? 'Full' : 'Calm'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <label className="field">
              <span>Focus ring · The outline keyboard users follow ({a.focusRing}px)</span>
              <input
                type="range"
                min={1}
                max={4}
                value={a.focusRing}
                onChange={(e) => updateAppearance({ focusRing: Number(e.target.value) })}
              />
            </label>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 8, borderTop: '1px solid var(--line)' }}>
              <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>Back to Studyra’s own look</span>
              <button type="button" className="btn" onClick={resetAppearance}>
                <RotateCcw className="ico" style={{ width: 14, height: 14 }} />
                Reset to defaults
              </button>
            </div>
          </section>

          <section className="card glass">
            <div className="card-head">
              <h2>Preview</h2>
            </div>
            <div
              style={{
                padding: 18,
                borderRadius: 'var(--r-lg)',
                background: 'var(--card-2)',
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
              }}
            >
              <div>
                <h3 style={{ margin: 0, fontSize: 'var(--fs-xl)' }}>Deep work</h3>
                <p style={{ margin: '4px 0 0', fontSize: 'var(--fs-sm)', color: 'var(--muted)' }}>
                  25 minutes on the onboarding screens.
                </p>
              </div>
              <div className="chips">
                <span className="chip is-active">Pomodoro</span>
                <span className="chip">Short break</span>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" className="btn btn--primary">
                  Start
                </button>
                <button type="button" className="btn">
                  Later
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {activeTab === 'reminders' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <section className="card glass" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="card-head" style={{ marginBottom: 0 }}>
              <h2>Reminders</h2>
            </div>

            {[
              {
                key: 'drinkWater' as const,
                title: 'Drink water',
                desc: `Every ${r.waterIntervalMin} minutes while you’re awake`,
              },
              {
                key: 'focusFinished' as const,
                title: 'Focus round finished',
                desc: 'A notice when the timer ends',
              },
              {
                key: 'habitsLeft' as const,
                title: 'Habits left today',
                desc: 'At 19:00, if any are still open',
              },
              {
                key: 'eveningReflection' as const,
                title: 'Evening reflection',
                desc: `30 minutes before bed (${state.profile.bedTime})`,
              },
              {
                key: 'weeklyReview' as const,
                title: 'Weekly review',
                desc: 'Sunday at 10:00, with your insights',
              },
            ].map((item) => {
              const on = r[item.key];
              return (
                <div
                  key={item.key}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '10px 12px',
                    borderRadius: 'var(--r-md)',
                    background: 'var(--card-2)',
                  }}
                >
                  <div>
                    <div style={{ fontSize: 'var(--fs-sm)', fontWeight: 600 }}>{item.title}</div>
                    <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>{item.desc}</div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={on}
                    aria-label={item.title}
                    className={`switch ${on ? 'is-on' : ''}`}
                    onClick={() => updateReminders({ [item.key]: !on })}
                  >
                    <div className="switch__thumb" />
                  </button>
                </div>
              );
            })}
          </section>

          <section className="card glass">
            <div className="card-head">
              <h2>Quiet hours</h2>
            </div>
            <p style={{ margin: 0, fontSize: 'var(--fs-sm)', color: 'var(--ink-2)', lineHeight: 1.6 }}>
              No reminders between <b>{state.profile.bedTime}</b> and <b>{state.profile.wakeTime}</b>.
            </p>
          </section>
        </div>
      )}

      {activeTab === 'data' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <section className="card glass" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="card-head" style={{ marginBottom: 0 }}>
              <h2>Export</h2>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <div>
                <div style={{ fontSize: 'var(--fs-sm)', fontWeight: 600 }}>Focus sessions (CSV)</div>
                <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
                  {state.focusSessions.length} sessions recorded
                </div>
              </div>
              <button type="button" className="btn" onClick={exportSessionsCsv}>
                <Download className="ico" style={{ width: 14, height: 14 }} />
                Export CSV
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <div>
                <div style={{ fontSize: 'var(--fs-sm)', fontWeight: 600 }}>Everything (JSON)</div>
                <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
                  Goals, habits, blocks, journal, and preferences
                </div>
              </div>
              <button type="button" className="btn" onClick={exportAllJson}>
                <Download className="ico" style={{ width: 14, height: 14 }} />
                Export JSON
              </button>
            </div>
          </section>

          <section className="card glass" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="card-head" style={{ marginBottom: 0 }}>
              <h2>Reset</h2>
            </div>
            <p style={{ margin: 0, fontSize: 'var(--fs-sm)', color: 'var(--muted)' }}>
              Restore the original demo data and default Studyra appearance.
            </p>
            <div>
              <button type="button" className="btn" onClick={resetDemoData}>
                <RotateCcw className="ico" style={{ width: 14, height: 14 }} />
                Reset demo data
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
};
