import React, { useMemo, useState } from 'react';
import { Plus, Check, Trash2, Layers, Target } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { useCrestly } from '../context/CrestlyContext';
import { AREA_META } from '../data/seedData';
import { Area } from '../types/crestly';
import { addDays, formatDueDate } from '../utils/date';

export const GoalsPage: React.FC = () => {
  const {
    state,
    todayIso,
    route,
    navigate,
    toggleGoalDone,
    stepGoalProgress,
    deleteGoal,
    setNewModal,
    addMilestone,
    stepMilestone,
    deleteMilestone,
  } = useCrestly();

  const tab = route.endsWith('/weekly')
    ? 'weekly'
    : route.endsWith('/milestones')
    ? 'milestones'
    : 'daily';

  const [areaFilter, setAreaFilter] = useState<'all' | Area>('all');
  const [msFormOpen, setMsFormOpen] = useState(false);
  const [msTitle, setMsTitle] = useState('');
  const [msArea, setMsArea] = useState<Area>('work');
  const [msDue, setMsDue] = useState(() => formatDueDate(addDays(todayIso, 180)));

  const openDaily = state.dailyGoals.filter((g) => !g.done).length;
  const openWeekly = state.weeklyGoals.filter((g) => !g.done).length;

  const activeList = tab === 'weekly' ? state.weeklyGoals : state.dailyGoals;
  const doneCount = activeList.filter((g) => g.done).length;

  const avgPct = useMemo(() => {
    if (activeList.length === 0) return 0;
    const sum = activeList.reduce((acc, g) => {
      if (g.done) return acc + 1;
      if (g.target && g.target > 0) return acc + Math.min(1, (g.current ?? 0) / g.target);
      return acc;
    }, 0);
    return Math.round((sum / activeList.length) * 100);
  }, [activeList]);

  const byArea = useMemo(() => {
    const groups: Partial<Record<Area, { sum: number; count: number }>> = {};
    activeList.forEach((g) => {
      const p = g.done ? 1 : g.target && g.target > 0 ? Math.min(1, (g.current ?? 0) / g.target) : 0;
      const cur = groups[g.area] || { sum: 0, count: 0 };
      groups[g.area] = { sum: cur.sum + p, count: cur.count + 1 };
    });
    return (Object.keys(groups) as Area[]).map((a) => ({
      area: a,
      pct: Math.round(((groups[a]?.sum ?? 0) / (groups[a]?.count ?? 1)) * 100),
    }));
  }, [activeList]);

  const filteredGoals =
    areaFilter === 'all' ? activeList : activeList.filter((g) => g.area === areaFilter);

  const filteredMilestones =
    areaFilter === 'all'
      ? state.milestones
      : state.milestones.filter((m) => m.area === areaFilter);

  const ringR = 48;
  const ringCirc = 2 * Math.PI * ringR;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--gap)' }}>
      <PageHeader
        title="Goals"
        subtitle="Small daily steps, weekly targets, and the milestones they build."
        action={
          <button type="button" className="btn btn--primary" onClick={() => setNewModal('goal')}>
            <Plus size={15} />
            <span>New goal</span>
          </button>
        }
        tabs={[
          { id: 'daily', label: 'Today', path: '/goals/daily', count: openDaily },
          { id: 'weekly', label: 'This week', path: '/goals/weekly', count: openWeekly },
          { id: 'milestones', label: 'Milestones', path: '/goals/milestones', count: state.milestones.length },
        ]}
        activeTab={tab}
        onTabClick={navigate}
      />

      {tab !== 'milestones' ? (
        <div style={{ display: 'grid', gridTemplateColumns: '340px minmax(0, 1fr)', gap: 'var(--gap)', alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--gap)' }}>
            {/* Ring Card */}
            <div className="card glass" style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <div className="ring-wrap">
                <svg width="116" height="116" viewBox="0 0 116 116">
                  <circle cx="58" cy="58" r={ringR} fill="none" stroke="var(--card-3)" strokeWidth="8" />
                  <circle
                    cx="58"
                    cy="58"
                    r={ringR}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="8"
                    strokeDasharray={ringCirc}
                    strokeDashoffset={ringCirc * (1 - avgPct / 100)}
                    strokeLinecap="round"
                    transform="rotate(-90 58 58)"
                  />
                </svg>
                <div className="ring-center">
                  <span style={{ fontFamily: 'var(--font-head)', fontSize: 22, fontWeight: 600 }}>{avgPct}%</span>
                  <span style={{ fontSize: 11, color: 'var(--muted)' }}>done</span>
                </div>
              </div>
              <div>
                <div style={{ fontFamily: 'var(--font-head)', fontSize: 'var(--fs-2xl)', fontWeight: 600 }}>
                  {doneCount} of {activeList.length}
                </div>
                <div style={{ fontSize: 'var(--fs-sm)', color: 'var(--muted)', marginTop: 4 }}>
                  {activeList.length - doneCount} goals still open {tab === 'weekly' ? 'this week' : 'today'}.
                </div>
              </div>
            </div>

            {/* By Area */}
            <div className="card glass">
              <div className="card-kicker" style={{ marginBottom: 14 }}>
                <Layers size={14} style={{ color: 'var(--accent)' }} />
                BY AREA
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {byArea.map((row) => (
                  <div
                    key={row.area}
                    style={{ display: 'grid', gridTemplateColumns: '95px 1fr 40px', alignItems: 'center', gap: 10 }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--fs-sm)' }}>
                      <span style={{ width: 7, height: 7, borderRadius: '50%', background: AREA_META[row.area].color }} />
                      <span>{AREA_META[row.area].label}</span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${row.pct}%` }} />
                    </div>
                    <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)', textAlign: 'right' }}>
                      {row.pct}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Goals List Card */}
          <div className="card glass">
            <div className="card-head">
              <span className="card-kicker">
                <Target size={14} style={{ color: 'var(--accent)' }} />
                {tab === 'weekly' ? "THIS WEEK'S GOALS" : "TODAY'S GOALS"}
              </span>
              <button type="button" className="btn btn--primary btn--sm" onClick={() => setNewModal('goal')}>
                <Plus size={14} />
                <span>Add goal</span>
              </button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
              <button
                type="button"
                className={`chip ${areaFilter === 'all' ? 'is-active' : ''}`}
                onClick={() => setAreaFilter('all')}
              >
                All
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
              {filteredGoals.map((g) => (
                <div key={g.id} className="goal-row" style={{ padding: '12px 0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                    <button
                      type="button"
                      className={`goal-check ${g.done ? 'is-done' : ''}`}
                      onClick={() => toggleGoalDone(g.id)}
                    >
                      {g.done && <Check size={13} strokeWidth={2.8} />}
                    </button>
                    <div>
                      <div
                        style={{
                          fontSize: 'var(--fs-md)',
                          fontWeight: 500,
                          textDecoration: g.done ? 'line-through' : 'none',
                          color: g.done ? 'var(--muted)' : 'var(--ink)',
                        }}
                      >
                        {g.title}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 'var(--fs-xs)', color: 'var(--muted)', marginTop: 2 }}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: AREA_META[g.area].color }} />
                        <span>{AREA_META[g.area].label}</span>
                        {(g.subtitle || g.dueLabel) && <span>· {g.subtitle || g.dueLabel}</span>}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    {g.target ? (
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                        <div className="progress-track" style={{ width: 140 }}>
                          <div
                            className="progress-fill"
                            style={{ width: `${Math.min(100, ((g.current ?? 0) / g.target) * 100)}%` }}
                          />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <button type="button" className="stepper-btn" onClick={() => stepGoalProgress(g.id, -1)}>
                            −
                          </button>
                          <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)', minWidth: 74, textAlign: 'center' }}>
                            {g.current ?? 0} / {g.target} {g.unit}
                          </span>
                          <button type="button" className="stepper-btn" onClick={() => stepGoalProgress(g.id, 1)}>
                            +
                          </button>
                        </div>
                      </div>
                    ) : (
                      <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
                        {g.done ? 'Done' : 'One step'}
                      </span>
                    )}

                    <button
                      type="button"
                      className="icon-btn"
                      style={{ width: 28, height: 28, background: 'transparent' }}
                      aria-label={`Delete ${g.title}`}
                      onClick={() => deleteGoal(g.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="card glass" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              <button
                type="button"
                className={`chip ${areaFilter === 'all' ? 'is-active' : ''}`}
                onClick={() => setAreaFilter('all')}
              >
                All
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
            <button type="button" className="btn btn--primary btn--sm" onClick={() => setMsFormOpen((o) => !o)}>
              <Plus size={14} />
              <span>New milestone</span>
            </button>
          </div>

          {msFormOpen && (
            <form
              className="card glass"
              onSubmit={(e) => {
                e.preventDefault();
                if (!msTitle.trim()) return;
                addMilestone({
                  title: msTitle.trim(),
                  area: msArea,
                  current: 0,
                  target: 100,
                  unit: 'percent',
                  dueDate: msDue,
                  paceLabel: 'Steady weekly steps',
                });
                setMsTitle('');
                setMsFormOpen(false);
              }}
              style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}
            >
              <input
                className="input"
                style={{ flex: '1 1 240px' }}
                value={msTitle}
                onChange={(e) => setMsTitle(e.target.value)}
                placeholder="Milestone title…"
              />
              <select className="input" style={{ width: 130 }} value={msArea} onChange={(e) => setMsArea(e.target.value as Area)}>
                {(Object.keys(AREA_META) as Area[]).map((a) => (
                  <option key={a} value={a} style={{ background: 'var(--solid)' }}>
                    {AREA_META[a].label}
                  </option>
                ))}
              </select>
              <input className="input" style={{ width: 140 }} value={msDue} onChange={(e) => setMsDue(e.target.value)} />
              <button type="submit" className="btn btn--primary">
                Save milestone
              </button>
            </form>
          )}

          <div className="grid-3">
            {filteredMilestones.map((m) => {
              const pct = Math.min(100, Math.round((m.current / m.target) * 100));
              const stepVal = m.unit === 'days' ? 1 : 5;
              return (
                <div key={m.id} className="card glass" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
                      <span style={{ width: 7, height: 7, borderRadius: '50%', background: AREA_META[m.area].color }} />
                      <span>{AREA_META[m.area].label}</span>
                    </div>
                    <h3 style={{ margin: '8px 0 4px', fontFamily: 'var(--font-head)', fontSize: 'var(--fs-xl)', fontWeight: 600 }}>
                      {m.title}
                    </h3>
                    {m.description && (
                      <p style={{ margin: 0, fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>{m.description}</p>
                    )}
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="progress-track" style={{ flex: 1 }}>
                        <div className="progress-fill" style={{ width: `${pct}%` }} />
                      </div>
                      <span style={{ fontSize: 'var(--fs-xs)', fontWeight: 600 }}>
                        {m.unit === 'days' ? `${m.current} / ${m.target} days` : `${m.current}%`}
                      </span>
                    </div>
                    <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)', marginTop: 8 }}>
                      Due {m.dueDate} · {m.paceLabel}
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                      <button type="button" className="btn btn--sm" onClick={() => stepMilestone(m.id, stepVal)}>
                        + {m.unit === 'days' ? '1' : '5%'}
                      </button>
                      <button type="button" className="btn btn--sm" onClick={() => deleteMilestone(m.id)}>
                        <Trash2 size={13} />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
