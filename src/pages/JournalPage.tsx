import React, { useMemo, useState } from 'react';
import { BookOpen, Edit3, Heart, Plus, Search, Trash2, X } from 'lucide-react';
import { useCrestly } from '../context/CrestlyContext';
import { PageHeader } from '../components/PageHeader';
import { MOOD_LABELS } from '../data/seedData';
import { MoodLevel } from '../types/crestly';

export const JournalPage: React.FC = () => {
  const {
    state,
    todayIso,
    route,
    navigate,
    setNewModal,
    updateJournalEntry,
    deleteJournalEntry,
    addGratitude,
    deleteGratitude,
  } = useCrestly();

  const activeTab = useMemo(() => {
    if (route.startsWith('/journal/gratitude')) return 'gratitude';
    return 'entries';
  }, [route]);

  const selectedEntryId = useMemo(() => {
    const match = route.match(/^\/journal\/entries\/([^/]+)$/);
    return match ? match[1] : null;
  }, [route]);

  const selectedEntry = useMemo(
    () => state.journalEntries.find((e) => e.id === selectedEntryId) ?? null,
    [state.journalEntries, selectedEntryId],
  );

  const [query, setQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [gratitudeInput, setGratitudeInput] = useState('');

  // Drawer editing state
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editBody, setEditBody] = useState('');
  const [editMood, setEditMood] = useState<MoodLevel>(4);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    state.journalEntries.forEach((e) => e.tags.forEach((t) => set.add(t)));
    return ['family', 'focus', 'health', 'home', 'learning', 'outdoors', 'rest', 'work'].filter(
      (t) => set.has(t) || ['family', 'focus', 'health', 'home', 'learning', 'outdoors', 'rest', 'work'].includes(t),
    );
  }, [state.journalEntries]);

  const filteredEntries = useMemo(() => {
    return state.journalEntries.filter((e) => {
      if (selectedTag !== 'all' && !e.tags.includes(selectedTag)) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          e.title.toLowerCase().includes(q) ||
          e.body.toLowerCase().includes(q) ||
          e.tags.some((t) => t.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [state.journalEntries, selectedTag, query]);

  const hasTodayEntry = useMemo(
    () => state.journalEntries.some((e) => e.date === todayIso),
    [state.journalEntries, todayIso],
  );

  const todayGratitudeCount = useMemo(
    () => state.gratitudeItems.filter((g) => g.date === todayIso).length,
    [state.gratitudeItems, todayIso],
  );

  const groupedGratitude = useMemo(() => {
    const groups: { label: string; items: typeof state.gratitudeItems }[] = [];
    state.gratitudeItems.forEach((item) => {
      const existing = groups.find((g) => g.label === item.dateLabel);
      if (existing) existing.items.push(item);
      else groups.push({ label: item.dateLabel, items: [item] });
    });
    return groups;
  }, [state.gratitudeItems]);

  const tabs = [
    { id: 'entries', label: 'Entries', count: state.journalEntries.length, path: '/journal/entries' },
    { id: 'gratitude', label: 'Gratitude', path: '/journal/gratitude' },
  ];

  const openEntry = (id: string) => {
    setEditing(false);
    navigate(`/journal/entries/${id}`);
  };

  const startEdit = () => {
    if (!selectedEntry) return;
    setEditTitle(selectedEntry.title);
    setEditBody(selectedEntry.body);
    setEditMood(selectedEntry.mood);
    setEditing(true);
  };

  return (
    <>
      <PageHeader
        title="Journal"
        subtitle="A few honest lines a day. Patterns show up on their own."
        action={
          <button type="button" className="btn btn--primary" onClick={() => setNewModal('entry')}>
            <Plus className="ico" style={{ width: 15, height: 15 }} />
            New entry
          </button>
        }
        tabs={tabs}
        activeTab={activeTab}
        onTabClick={(path) => navigate(path)}
      />

      {activeTab === 'entries' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--gap)' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
            <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 340 }}>
              <Search
                className="ico"
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: 15,
                  height: 15,
                  color: 'var(--muted)',
                }}
              />
              <input
                className="input"
                type="search"
                placeholder="Search entries"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                style={{ paddingLeft: 34 }}
              />
            </div>

            <div className="chips">
              <button
                type="button"
                className={`chip ${selectedTag === 'all' ? 'is-active' : ''}`}
                onClick={() => setSelectedTag('all')}
              >
                All
              </button>
              {allTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={`chip ${selectedTag === tag ? 'is-active' : ''}`}
                  onClick={() => setSelectedTag(tag)}
                >
                  #{tag}
                </button>
              ))}
            </div>
          </div>

          {!hasTodayEntry && (
            <section className="card glass" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
              <div>
                <h2 style={{ fontSize: 'var(--fs-md)', marginBottom: 4 }}>Today’s page is empty.</h2>
                <p style={{ margin: 0, color: 'var(--muted)', fontSize: 'var(--fs-sm)' }}>
                  What would make today feel well spent? Two lines are enough.
                </p>
              </div>
              <button type="button" className="btn btn--primary" onClick={() => setNewModal('entry')}>
                Write
              </button>
            </section>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filteredEntries.map((entry) => (
              <button
                key={entry.id}
                type="button"
                className="card glass"
                onClick={() => openEntry(entry.id)}
                style={{
                  textAlign: 'left',
                  border: 0,
                  color: 'inherit',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
                  <span className="pill">{MOOD_LABELS[entry.mood]}</span>
                  <span>{entry.dateLabel}</span>
                </div>
                <h3 style={{ margin: 0, fontSize: 'var(--fs-lg)' }}>{entry.title}</h3>
                <p
                  style={{
                    margin: 0,
                    fontSize: 'var(--fs-sm)',
                    color: 'var(--ink-2)',
                    lineHeight: 1.5,
                  }}
                >
                  {entry.body}
                </p>
                {entry.tags.length > 0 && (
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 2 }}>
                    {entry.tags.map((t) => (
                      <span key={t} style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)' }}>
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </button>
            ))}

            {filteredEntries.length === 0 && (
              <div className="card glass" style={{ textAlign: 'center', color: 'var(--muted)', padding: 32 }}>
                <BookOpen className="ico" style={{ width: 22, height: 22, marginBottom: 8 }} />
                <div>No journal entries match your filter.</div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'gratitude' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <section className="card glass">
            <div className="card-head">
              <h2>Three good things</h2>
              <span className="pill">
                <Heart className="ico" style={{ width: 13, height: 13 }} />
                {todayGratitudeCount} of 3 today
              </span>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!gratitudeInput.trim()) return;
                addGratitude(gratitudeInput);
                setGratitudeInput('');
              }}
              style={{ display: 'flex', gap: 10 }}
            >
              <input
                className="input"
                type="text"
                placeholder="Something you’re grateful for"
                value={gratitudeInput}
                onChange={(e) => setGratitudeInput(e.target.value)}
              />
              <button type="submit" className="btn btn--primary">
                Add
              </button>
            </form>
          </section>

          <section className="card glass">
            <div className="card-head">
              <h2>The list</h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {groupedGratitude.map((group) => (
                <div key={group.label}>
                  <div
                    style={{
                      fontSize: 'var(--fs-xs)',
                      fontWeight: 600,
                      color: 'var(--muted)',
                      marginBottom: 8,
                    }}
                  >
                    {group.label}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {group.items.map((item) => (
                      <div
                        key={item.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 10,
                          padding: '10px 12px',
                          borderRadius: 'var(--r-md)',
                          background: 'var(--card-2)',
                        }}
                      >
                        <div>
                          <div style={{ fontSize: 'var(--fs-sm)' }}>{item.text}</div>
                          <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)', marginTop: 2 }}>
                            {item.timeLabel}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn"
                          aria-label={`Remove ${item.text}`}
                          onClick={() => deleteGratitude(item.id)}
                          style={{ padding: 6 }}
                        >
                          <Trash2 className="ico" style={{ width: 14, height: 14 }} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {selectedEntry && (
        <div
          className="drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={selectedEntry.title}
          onClick={() => navigate('/journal/entries')}
        >
          <div className="drawer-panel popover-surface" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 'var(--fs-xl)' }}>{selectedEntry.title}</h2>
                <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--muted)', marginTop: 4 }}>
                  {selectedEntry.dateLabel} · {selectedEntry.timeLabel}
                </div>
              </div>
              <button
                type="button"
                className="btn"
                aria-label="Close"
                onClick={() => navigate('/journal/entries')}
              >
                <X className="ico" style={{ width: 16, height: 16 }} />
              </button>
            </div>

            {!editing ? (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="pill">{MOOD_LABELS[selectedEntry.mood]}</span>
                  {selectedEntry.tags.map((t) => (
                    <span key={t} className="pill">
                      #{t}
                    </span>
                  ))}
                </div>
                <p style={{ margin: 0, lineHeight: 1.65, fontSize: 'var(--fs-md)', color: 'var(--ink)' }}>
                  {selectedEntry.body}
                </p>
                <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', paddingTop: 14, borderTop: '1px solid var(--line)' }}>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => {
                      deleteJournalEntry(selectedEntry.id);
                      navigate('/journal/entries');
                    }}
                  >
                    <Trash2 className="ico" style={{ width: 14, height: 14 }} />
                    Delete
                  </button>
                  <button type="button" className="btn btn--primary" onClick={startEdit}>
                    <Edit3 className="ico" style={{ width: 14, height: 14 }} />
                    Edit
                  </button>
                </div>
              </>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateJournalEntry(selectedEntry.id, {
                    title: editTitle.trim() || selectedEntry.title,
                    body: editBody.trim() || selectedEntry.body,
                    mood: editMood,
                  });
                  setEditing(false);
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}
              >
                <label className="field">
                  <span>Title</span>
                  <input className="input" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
                </label>
                <div className="field">
                  <span>Mood</span>
                  <div className="chips">
                    {([1, 2, 3, 4, 5] as MoodLevel[]).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        className={`chip ${editMood === lvl ? 'is-active' : ''}`}
                        onClick={() => setEditMood(lvl)}
                      >
                        {MOOD_LABELS[lvl]}
                      </button>
                    ))}
                  </div>
                </div>
                <label className="field" style={{ flex: 1 }}>
                  <span>Entry</span>
                  <textarea
                    className="input"
                    rows={7}
                    value={editBody}
                    onChange={(e) => setEditBody(e.target.value)}
                  />
                </label>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                  <button type="button" className="btn" onClick={() => setEditing(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn--primary">
                    Save
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
};
