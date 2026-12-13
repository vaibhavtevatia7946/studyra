import React, { useEffect, useMemo, useState } from 'react';
import { Download, Eye, RotateCcw, Sparkles } from 'lucide-react';
import { useCrestly } from '../context/CrestlyContext';
import { PageHeader } from '../components/PageHeader';
import { PALETTES } from '../data/seedData';
import { PaletteName, ThemePreference } from '../types/crestly';

interface ColorRowProps {
  label: string;
  desc: string;
  value: string;
  pickerLabel: string;
  hexLabel: string;
  onChange: (hex: string) => void;
}

const ColorRow: React.FC<ColorRowProps> = ({
  label,
  desc,
  value,
  pickerLabel,
  hexLabel,
  onChange,
}) => {
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  const handleTextChange = (raw: string) => {
    setDraft(raw);
    const cleaned = raw.trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
      onChange(`#${cleaned.toLowerCase()}`);
    }
  };

  return (
    <div className="arow">
      <span className="arow__label">
        <b>{label}</b>
        <small>{desc}</small>
      </span>
      <span className="arow__ctl">
        <div className="hexin">
          <label className="swatch" title={pickerLabel} aria-label={pickerLabel} style={{ background: value }}>
            <input
              type="color"
              value={value}
              onChange={(e) => onChange(e.target.value)}
            />
          </label>
          <input
            type="text"
            className="hexin__text"
            aria-label={hexLabel}
            value={draft}
            onChange={(e) => handleTextChange(e.target.value)}
            onBlur={() => setDraft(value)}
            spellCheck={false}
          />
        </div>
      </span>
    </div>
  );
};

function rangeBg(val: number, min: number, max: number): string {
  const pct = max > min ? Math.round(((val - min) / (max - min)) * 100) : 0;
  return `linear-gradient(to right, var(--accent) 0%, var(--accent) ${pct}%, var(--well) ${pct}%, var(--well) 100%)`;
}

export const SettingsPage: React.FC = () => {
  const {
    state,
    route,
    navigate,
    setTheme,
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
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(state.profile.avatarUrl);
  const [previewMode, setPreviewMode] = useState<'pomodoro' | 'short'>('pomodoro');
  const [previewInput, setPreviewInput] = useState('');

  useEffect(() => {
    setName(state.profile.name);
    setEmail(state.profile.email);
    setCity(state.profile.city);
    setWakeTime(state.profile.wakeTime);
    setBedTime(state.profile.bedTime);
    setBio(state.profile.bio);
    setAvatarUrl(state.profile.avatarUrl);
  }, [state.profile]);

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
                updateProfile({ name, email, city, wakeTime, bedTime, bio, avatarUrl });
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 2 }}>
                {avatarUrl || email.trim().toLowerCase() === 'vaibhav@studyra.app' ? (
                  <img
                    src={avatarUrl || '/photos/avatar.jpg?v=3'}
                    alt={name}
                    className="av"
                    style={{ width: 46, height: 46, objectFit: 'cover', objectPosition: 'center 20%' }}
                  />
                ) : (
                  <span
                    className="av"
                    style={{
                      width: 46,
                      height: 46,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'var(--accent)',
                      color: 'var(--on-accent)',
                      fontWeight: 700,
                      fontSize: 16,
                    }}
                  >
                    {(name || 'U')
                      .split(/\s+/)
                      .filter(Boolean)
                      .slice(0, 2)
                      .map((p) => p[0]?.toUpperCase())
                      .join('') || 'U'}
                  </span>
                )}
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <label className="btn" style={{ cursor: 'pointer', fontSize: 'var(--fs-xs)' }}>
                    Upload photo
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === 'string') setAvatarUrl(reader.result);
                        };
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                  {avatarUrl && (
                    <button
                      type="button"
                      className="btn"
                      style={{ fontSize: 'var(--fs-xs)' }}
                      onClick={() => setAvatarUrl(undefined)}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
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
        <div className="appear">
          <section className="card glass appear__card" data-lift="true" aria-label="Appearance">
            <div className="card-head" style={{ marginBottom: 4 }}>
              <span className="card-kicker">
                <Sparkles size={13} style={{ color: 'var(--accent)' }} />
                APPEARANCE
              </span>
            </div>

            <div className="arow">
              <span className="arow__label">
                <b>Theme</b>
                <small>System follows your device</small>
              </span>
              <span className="arow__ctl">
                <div className="aseg" role="radiogroup" aria-label="Theme">
                  {(['light', 'dark', 'system'] as ThemePreference[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      role="radio"
                      aria-checked={a.theme === t}
                      className={a.theme === t ? 'is-active' : ''}
                      onClick={(e) => setTheme(t, e.currentTarget)}
                    >
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </button>
                  ))}
                </div>
              </span>
            </div>

            <div className="arow arow--stack">
              <span className="arow__label">
                <b>Palette</b>
                <small>Each one is checked for contrast in both themes</small>
              </span>
              <span className="presets">
                {(Object.keys(PALETTES) as PaletteName[]).map((p) => {
                  const pal = PALETTES[p];
                  const active = a.palette === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      className="preset"
                      aria-pressed={active}
                      onClick={() =>
                        updateAppearance({
                          palette: p,
                          primary: pal.primary,
                          secondary: pal.secondary,
                          tint: pal.tint,
                        })
                      }
                    >
                      <span className="preset__dots">
                        <i title={`Primary ${pal.primary}`} style={{ background: pal.primary }} />
                        <i title={`Secondary ${pal.secondary}`} style={{ background: pal.secondary }} />
                      </span>
                      <span>{p}</span>
                    </button>
                  );
                })}
              </span>
            </div>

            <ColorRow
              label="Primary"
              desc="Buttons, the active page, focus, chart 1"
              value={a.primary}
              pickerLabel="Pick primary colour"
              hexLabel="Primary hex"
              onChange={(hex) => updateAppearance({ primary: hex })}
            />

            <ColorRow
              label="Secondary"
              desc="Water, breaks, links, chart 2"
              value={a.secondary}
              pickerLabel="Pick secondary colour"
              hexLabel="Secondary hex"
              onChange={(hex) => updateAppearance({ secondary: hex })}
            />

            <ColorRow
              label="Tint"
              desc="The glass hue — kept soft so text stays readable"
              value={a.tint}
              pickerLabel="Pick tint colour"
              hexLabel="Tint hex"
              onChange={(hex) => updateAppearance({ tint: hex })}
            />

            <div className="arow">
              <span className="arow__label">
                <b>Text size</b>
                <small>Every label and figure scales</small>
              </span>
              <span className="arow__ctl">
                <div className="aseg" role="radiogroup" aria-label="Text size">
                  {(['S', 'M', 'L', 'XL'] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      role="radio"
                      aria-checked={a.textSize === sz}
                      className={a.textSize === sz ? 'is-active' : ''}
                      onClick={() => updateAppearance({ textSize: sz })}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </span>
            </div>

            <div className="arow">
              <span className="arow__label">
                <b>Glow</b>
                <small>A soft halo on the main button and active page</small>
              </span>
              <span className="arow__ctl arow__ctl--range">
                <input
                  id="r-glow"
                  type="range"
                  className="range-slider"
                  aria-label="Glow"
                  min={0}
                  max={100}
                  step={5}
                  value={a.glow}
                  style={{ background: rangeBg(a.glow, 0, 100) }}
                  onChange={(e) => updateAppearance({ glow: Number(e.target.value) })}
                />
                <span className="range-val">{a.glow}%</span>
              </span>
            </div>

            <div className="arow">
              <span className="arow__label">
                <b>Heading font</b>
                <small>Titles and big figures only</small>
              </span>
              <span className="arow__ctl">
                <div className="aseg" role="radiogroup" aria-label="Heading font">
                  {(['Urbanist', 'Oswald'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      role="radio"
                      aria-checked={a.headingFont === f}
                      className={a.headingFont === f ? 'is-active' : ''}
                      onClick={() => updateAppearance({ headingFont: f })}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </span>
            </div>

            <div className="arow">
              <span className="arow__label">
                <b>Style</b>
                <small>Glass shows the photo through the cards</small>
              </span>
              <span className="arow__ctl">
                <div className="aseg" role="radiogroup" aria-label="Style">
                  {(['glass', 'solid'] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      role="radio"
                      aria-checked={a.style === s}
                      className={a.style === s ? 'is-active' : ''}
                      onClick={() => updateAppearance({ style: s })}
                    >
                      {s === 'glass' ? 'Glass' : 'Solid'}
                    </button>
                  ))}
                </div>
              </span>
            </div>

            <div className="arow">
              <span className="arow__label">
                <b>Roundness</b>
                <small>Cards, buttons, inputs, menus</small>
              </span>
              <span className="arow__ctl arow__ctl--range">
                <input
                  id="r-roundness"
                  type="range"
                  className="range-slider"
                  aria-label="Roundness"
                  min={4}
                  max={24}
                  step={2}
                  value={a.roundness}
                  style={{ background: rangeBg(a.roundness, 4, 24) }}
                  onChange={(e) => updateAppearance({ roundness: Number(e.target.value) })}
                />
                <span className="range-val">{a.roundness}px</span>
              </span>
            </div>

            <div className="arow">
              <span className="arow__label">
                <b>Density</b>
                <small>Compact fits more on a screen</small>
              </span>
              <span className="arow__ctl">
                <div className="aseg" role="radiogroup" aria-label="Density">
                  {(['comfortable', 'compact'] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      role="radio"
                      aria-checked={a.density === d}
                      className={a.density === d ? 'is-active' : ''}
                      onClick={() => updateAppearance({ density: d })}
                    >
                      {d === 'comfortable' ? 'Comfortable' : 'Compact'}
                    </button>
                  ))}
                </div>
              </span>
            </div>

            <div className="arow">
              <span className="arow__label">
                <b>Focus ring</b>
                <small>The outline keyboard users follow</small>
              </span>
              <span className="arow__ctl arow__ctl--range">
                <input
                  id="r-focus-ring"
                  type="range"
                  className="range-slider"
                  aria-label="Focus ring"
                  min={1}
                  max={4}
                  step={1}
                  value={a.focusRing}
                  style={{ background: rangeBg(a.focusRing, 1, 4) }}
                  onChange={(e) => updateAppearance({ focusRing: Number(e.target.value) })}
                />
                <span className="range-val">{a.focusRing}px</span>
              </span>
            </div>

            <div className="arow">
              <span className="arow__label">
                <b>Motion</b>
                <small>Calm keeps every change, drops the movement</small>
              </span>
              <span className="arow__ctl">
                <div className="aseg" role="radiogroup" aria-label="Motion">
                  {(['full', 'calm'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      role="radio"
                      aria-checked={a.motion === m}
                      className={a.motion === m ? 'is-active' : ''}
                      onClick={() => updateAppearance({ motion: m })}
                    >
                      {m === 'full' ? 'Full' : 'Calm'}
                    </button>
                  ))}
                </div>
              </span>
            </div>

            <div className="arow">
              <span className="arow__label">
                <b>Reset</b>
                <small>Back to Studyra’s own look</small>
              </span>
              <span className="arow__ctl">
                <button type="button" className="btn btn--sm" onClick={resetAppearance}>
                  <RotateCcw size={13} />
                  <span>Reset to defaults</span>
                </button>
              </span>
            </div>

            <div className="appear__foot">
              Change a setting and the whole app follows.
            </div>
          </section>

          <section className="card glass appear__preview" data-lift="true" aria-label="Live preview">
            <div className="card-head" style={{ marginBottom: 0 }}>
              <span className="card-kicker">
                <Eye size={13} style={{ color: 'var(--accent)' }} />
                PREVIEW
              </span>
            </div>

            <div>
              <h3 className="pv__title">Deep work</h3>
              <p style={{ margin: '4px 0 0', fontSize: 'var(--fs-sm)', color: 'var(--muted)' }}>
                25 minutes on the onboarding screens
              </p>
            </div>

            <div className="pv__bar" aria-hidden="true">
              {[
                { h: '50%', bg: 'var(--accent)' },
                { h: '80%', bg: 'var(--accent-2)' },
                { h: '35%', bg: 'var(--accent)' },
                { h: '100%', bg: 'var(--accent-2)' },
                { h: '65%', bg: 'var(--accent)' },
                { h: '90%', bg: 'var(--accent-2)' },
              ].map((bar, idx) => (
                <i key={idx} style={{ height: bar.h, background: bar.bg }} />
              ))}
            </div>

            <div
              className="progress-track"
              role="progressbar"
              aria-label="Preview progress"
              aria-valuenow={62}
              aria-valuemin={0}
              aria-valuemax={100}
              style={{ height: 6 }}
            >
              <div className="progress-fill" style={{ width: '62%' }} />
            </div>

            <div className="chips">
              <button
                type="button"
                className={`chip ${previewMode === 'pomodoro' ? 'is-active' : ''}`}
                onClick={() => setPreviewMode('pomodoro')}
              >
                Pomodoro
              </button>
              <button
                type="button"
                className={`chip ${previewMode === 'short' ? 'is-active' : ''}`}
                onClick={() => setPreviewMode('short')}
              >
                Short break
              </button>
            </div>

            <input
              type="text"
              className="input"
              placeholder="An input"
              aria-label="Preview input"
              value={previewInput}
              onChange={(e) => setPreviewInput(e.target.value)}
            />

            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn btn--primary" onClick={() => setPreviewMode('pomodoro')}>
                Start
              </button>
              <button type="button" className="btn" onClick={() => setPreviewMode('short')}>
                Later
              </button>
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
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {item.key === 'drinkWater' && (
                      <div className="aseg" role="radiogroup" aria-label="Water reminder interval">
                        {[30, 45, 60, 90].map((mins) => (
                          <button
                            key={mins}
                            type="button"
                            role="radio"
                            aria-checked={r.waterIntervalMin === mins}
                            className={r.waterIntervalMin === mins ? 'is-active' : ''}
                            onClick={() => updateReminders({ waterIntervalMin: mins })}
                          >
                            {mins}m
                          </button>
                        ))}
                      </div>
                    )}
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
