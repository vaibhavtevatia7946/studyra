import React, { useMemo, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { useCrestly } from '../context/CrestlyContext';
import { PageHeader } from '../components/PageHeader';

const FAQS = [
  {
    id: 'f1',
    area: 'Focus',
    q: 'How does the focus timer work?',
    a: 'Pick a task, press Start. A round is 25 minutes by default, then a 5-minute break; after four rounds you get a 15-minute long break. Change the lengths on Focus › Timer. Finished rounds land in Focus › Sessions and count towards your “Deep work sessions” goal.',
  },
  {
    id: 'f2',
    area: 'Focus',
    q: 'Can I keep the timer running while I use other pages?',
    a: 'Yes. The mini timer in the bottom of the sidebar stays live across every page, and ambient soundscapes continue playing while you navigate.',
  },
  {
    id: 'f3',
    area: 'Habits',
    q: 'I forgot to tick a habit yesterday. Can I fix it?',
    a: 'Open Habits › Tracker and tap any dot in the two-week grid to toggle that day on or off.',
  },
  {
    id: 'f4',
    area: 'Habits',
    q: 'What counts as a streak?',
    a: 'Consecutive days where the habit is ticked, ending today (or yesterday if today is not ticked yet).',
  },
  {
    id: 'f5',
    area: 'Planner',
    q: 'How do I move a block on the planner?',
    a: 'Drag any block up or down the time grid in Planner › Day, or focus it and use the arrow keys to nudge it by 15 minutes.',
  },
  {
    id: 'f6',
    area: 'Wellness',
    q: 'Why are my water reminders every 45 minutes?',
    a: 'That interval spreads eight glasses comfortably across your waking hours without crowding the evening.',
  },
  {
    id: 'f7',
    area: 'Appearance',
    q: 'Can I change the colours?',
    a: 'Yes — open Settings › Appearance to switch between Pine, Fjord, Alpenglow, Glacier and Clay, or pick custom Primary, Secondary and Tint colours.',
  },
  {
    id: 'f8',
    area: 'Data',
    q: 'Where is my data kept?',
    a: 'Everything is saved locally in your browser’s storage. You can export CSV or JSON anytime from Settings › Data.',
  },
];

export const HelpPage: React.FC = () => {
  const { state, route, navigate, setShortcutsOpen, sendContactMessage } = useCrestly();

  const activeTab = useMemo(() => {
    if (route.startsWith('/help/contact')) return 'contact';
    return 'guides';
  }, [route]);

  const tabs = [
    { id: 'guides', label: 'Guides', path: '/help/guides' },
    { id: 'contact', label: 'Contact us', path: '/help/contact' },
  ];

  const [faqQuery, setFaqQuery] = useState('');
  const [openFaqId, setOpenFaqId] = useState<string>('f1');

  const [topic, setTopic] = useState('Question');
  const [message, setMessage] = useState('');

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    if (!q) return FAQS;
    return FAQS.filter(
      (f) =>
        f.q.toLowerCase().includes(q) ||
        f.a.toLowerCase().includes(q) ||
        f.area.toLowerCase().includes(q),
    );
  }, [faqQuery]);

  return (
    <>
      <PageHeader
        title="Help"
        subtitle="Quick answers, keyboard shortcuts, and a real person when you need one."
        tabs={tabs}
        activeTab={activeTab}
        onTabClick={(path) => navigate(path)}
      />

      {activeTab === 'guides' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <section className="card glass">
            <div className="card-head">
              <h2>Questions</h2>
            </div>
            <div style={{ position: 'relative', marginBottom: 14 }}>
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
                aria-label="Search the guides"
                placeholder="Search the guides"
                value={faqQuery}
                onChange={(e) => setFaqQuery(e.target.value)}
                style={{ paddingLeft: 34 }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {filteredFaqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div
                    key={faq.id}
                    style={{
                      borderRadius: 'var(--r-md)',
                      background: 'var(--card-2)',
                      overflow: 'hidden',
                    }}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                        padding: '11px 14px',
                        background: 'transparent',
                        border: 0,
                        color: 'inherit',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className="pill" style={{ fontSize: 11 }}>{faq.area}</span>
                        <span style={{ fontSize: 'var(--fs-sm)', fontWeight: 600 }}>{faq.q}</span>
                      </div>
                      <ChevronDown
                        className="ico"
                        style={{
                          width: 15,
                          height: 15,
                          flexShrink: 0,
                          transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.16s ease',
                        }}
                      />
                    </button>
                    {isOpen && (
                      <div
                        style={{
                          padding: '0 14px 12px',
                          fontSize: 'var(--fs-sm)',
                          color: 'var(--ink-2)',
                          lineHeight: 1.55,
                        }}
                      >
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--gap)' }}>
            <section className="card glass">
              <div className="card-head">
                <h2>Shortcuts</h2>
                <button type="button" className="btn" onClick={() => setShortcutsOpen(true)}>
                  All shortcuts
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 'var(--fs-sm)' }}>
                {[
                  ['Search everything', '⌘ K'],
                  ['Start or pause the timer', 'F'],
                  ['New goal, habit, block or entry', 'N'],
                  ['Back to Today', 'G then T'],
                  ['Fold the sidebar', '['],
                  ['All shortcuts', '?'],
                ].map(([label, key]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--ink-2)' }}>{label}</span>
                    <kbd className="kbd">{key}</kbd>
                  </div>
                ))}
              </div>
            </section>

            <section className="card glass">
              <div className="card-head">
                <h2>A calm start</h2>
              </div>
              <p style={{ margin: 0, fontSize: 'var(--fs-sm)', color: 'var(--ink-2)', lineHeight: 1.6 }}>
                Open Today, tick “Plan my day”, start one focus round before email. That’s the whole method.
              </p>
            </section>
          </div>
        </div>
      )}

      {activeTab === 'contact' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <section className="card glass">
            <div className="card-head">
              <h2>Write to us</h2>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!message.trim()) return;
                sendContactMessage(topic, message);
                setMessage('');
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
            >
              <label className="field">
                <span>Topic</span>
                <select className="input" value={topic} onChange={(e) => setTopic(e.target.value)}>
                  <option value="Question">Question</option>
                  <option value="Bug report">Bug report</option>
                  <option value="Feature idea">Feature idea</option>
                  <option value="Feedback">Feedback</option>
                </select>
              </label>
              <label className="field">
                <span>Message</span>
                <textarea
                  className="input"
                  rows={5}
                  placeholder="How can we help?"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </label>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn--primary">
                  Send message
                </button>
              </div>
            </form>
          </section>

          <section className="card glass">
            <div className="card-head">
              <h2>Sent messages</h2>
            </div>
            {state.contactMessages.length === 0 ? (
              <p style={{ margin: 0, fontSize: 'var(--fs-sm)', color: 'var(--muted)' }}>
                No messages sent yet. We usually reply within one working day.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {state.contactMessages.map((msg) => (
                  <div
                    key={msg.id}
                    style={{
                      padding: 12,
                      borderRadius: 'var(--r-md)',
                      background: 'var(--card-2)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--fs-xs)', color: 'var(--muted)', marginBottom: 4 }}>
                      <span>{msg.topic}</span>
                      <span>{msg.status}</span>
                    </div>
                    <div style={{ fontSize: 'var(--fs-sm)' }}>{msg.message}</div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </>
  );
};
