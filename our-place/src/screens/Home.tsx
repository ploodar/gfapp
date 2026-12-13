import { useCtx } from '../ctx';
import { DAY_LONG, fmtT, MONTHS, wd } from '../dates';
import { useNext } from '../derive';
import { IHeart, IPlus, IWeather } from '../icons';
import { del } from '../store';
import type { Who } from '../types';
import { useWeather } from '../weather';

/** Home, "Glance" layout (2a): open, readable from across the room, few boxes. */
export function Home() {
  const c = useCtx();
  const { ui, setUI, data, settings, N, C, FG, NOTE_BG, solo, me, mine, now, isNarrow } = c;
  const next = useNext();
  const weather = useWeather(settings.lat, settings.lon);

  const hr = now.getHours();
  const greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  const clock = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M/i, '');
  const dateLine = `${DAY_LONG[wd(now)]}, ${MONTHS[now.getMonth()]} ${now.getDate()}`;

  const todayShown = next.todayEv.filter((e) => ui.todayShow[e.who]);
  const notes = [...data.note].sort((x, y) => y.createdAt - x.createdAt).slice(0, 2);
  const dueCh = data.chore.filter((ch) => c.choreDays(ch) <= 0 && mine(ch.who)).length;
  const listOwner = solo ? me : 'shared';
  const openTodos = data.todo.filter((t) => t.owner === listOwner && !t.done).length;
  const grocOpen = data.grocery.filter((g) => !g.done).length;

  const tiles = [
    { count: dueCh, label: solo ? 'chores for you' : 'chores due today', color: '#F0FFB1', go: () => setUI({ screen: 'chores', choreFilter: 'due' }) },
    { count: openTodos, label: solo ? 'on your list' : 'shared to-dos', color: solo ? C[me] : '#0FCF52', go: () => setUI({ screen: 'todos', todoTab: listOwner }) },
    { count: grocOpen, label: 'groceries to get', color: '#A46FEF', go: () => setUI({ screen: 'groc' }) },
  ];
  const quickAdds: ['event' | 'todo' | 'chore' | 'groc' | 'note', string][] = [
    ['event', 'Event'], ['todo', 'To-do'], ['chore', 'Chore'], ['groc', 'Grocery'], ['note', 'Note'],
  ];
  const eyebrow = { fontSize: 12, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--eyebrow)' } as const;
  const big = { fontFamily: 'var(--font-head)', fontSize: 'clamp(28px,3cqw,40px)', lineHeight: 1.1, letterSpacing: '-0.02em' } as const;

  return (
    <div style={{ minHeight: '100%', boxSizing: 'border-box', padding: 'clamp(20px,3.2cqw,48px)', display: 'grid', gridTemplateColumns: isNarrow ? 'minmax(0,1fr)' : 'minmax(0,5fr) minmax(0,6fr)', gap: 'clamp(28px,4cqw,64px)' }}>
      {/* Left: clock, up next, notes */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 28, minWidth: 0 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={eyebrow}>{dateLine}</div>
          <div className="head" style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
            <span style={{ fontSize: 'clamp(96px,11cqw,168px)', lineHeight: 0.85, letterSpacing: '-0.05em', fontWeight: 300 }}>{clock}</span>
            <span className="muted" style={{ fontSize: 28 }}>{hr >= 12 ? 'PM' : 'AM'}</span>
          </div>
          <div style={{ ...big, paddingTop: 8 }}>{greet}, {solo ? N[me] : `${N.a} & ${N.b}`}</div>
          {weather && (
            <div className="muted" style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 18 }}>
              <span style={{ display: 'flex', transform: 'scale(.86)', transformOrigin: 'left center', width: 24 }}><IWeather kind={weather.icon} /></span>
              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{weather.temp} · {weather.desc}</span>
            </div>
          )}
        </div>

        <button className="btn" onClick={() => setUI({ screen: 'cal' })} style={{ paddingTop: 24, borderTop: '1px solid var(--line)', display: 'flex', flexDirection: 'column', gap: 8, textAlign: 'left', padding: '24px 0 0' }}>
          <div style={eyebrow}>{next.eyebrow}</div>
          <div style={{ ...big, textWrap: 'pretty' } as React.CSSProperties}>{next.title}</div>
          <div className="muted" style={{ fontSize: 18 }}>{next.time}</div>
        </button>

        <div style={{ marginTop: 'auto', display: 'flex', gap: 16, alignItems: 'flex-end', flexWrap: 'wrap', paddingTop: 8 }}>
          {notes.map((n, i) => {
            const isNew = c.lastNote === n.id;
            const rot = [-1.5, 1][i % 2];
            return (
              <div key={n.id} style={{ position: 'relative', flex: '1 1 160px', maxWidth: 190, minHeight: 150, padding: '16px 16px 14px', boxSizing: 'border-box', borderRadius: 12, background: NOTE_BG[n.from], color: '#101014', ['--rot' as string]: `${rot}deg`, transform: `rotate(${rot}deg)`, animation: isNew ? 'notePost 700ms cubic-bezier(0.4,0,0.2,1) both' : 'none', boxShadow: '0 20px 23px rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12 }}>
                {isNew && (
                  <span style={{ position: 'absolute', left: '50%', top: -6, color: C[n.from], animation: 'heartRise 1200ms 350ms cubic-bezier(0.4,0,0.2,1) both', pointerEvents: 'none' }}>
                    <IHeart />
                  </span>
                )}
                <div className="head" style={{ fontSize: 18, lineHeight: 1.25, paddingRight: 18, letterSpacing: 0, textWrap: 'pretty', wordBreak: 'break-word' } as React.CSSProperties}>{n.text}</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#334155' }}>— {N[n.from]}</div>
                <button onClick={() => del('note', n.id)} aria-label="Remove note" style={{ position: 'absolute', top: 4, right: 4, width: 36, height: 36, border: 0, background: 'transparent', color: '#334155', fontSize: 20, cursor: 'pointer' }}>×</button>
              </div>
            );
          })}
          <button className="note-add" onClick={() => c.openSheet('note')}>
            <IPlus size={28} sw={1.8} />
            Leave a note
          </button>
        </div>
      </div>

      {/* Right: today, counts, quick adds */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <div className="head" style={{ flex: 1, fontSize: 32 }}>Today</div>
          {((solo ? [me, 'both'] : ['a', 'b', 'both']) as Who[]).map((k) => {
            const on = ui.todayShow[k];
            return (
              <button key={k} aria-label={`${on ? 'Hide' : 'Show'} ${N[k]}`} aria-pressed={on} onClick={() => setUI((u) => ({ todayShow: { ...u.todayShow, [k]: !u.todayShow[k] } }))}
                style={{ width: 44, height: 44, borderRadius: '50%', border: `2px solid ${on ? 'var(--text)' : 'transparent'}`, background: 'transparent', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                <span style={{ width: 32, height: 32, borderRadius: '50%', background: C[k], color: FG[k], opacity: on ? 1 : 0.3, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, transition: 'opacity 150ms' }}>
                  {k === 'both' ? '+' : N[k][0]}
                </span>
              </button>
            );
          })}
          <button className="link-btn" style={{ fontSize: 15 }} onClick={() => setUI({ screen: 'cal', calRange: 'week' })}>Week</button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {todayShown.length === 0 && <div className="muted" style={{ padding: '16px 0', fontSize: 18 }}>Nothing scheduled for this view.</div>}
          {todayShown.map((e) => (
            <div key={e.id} style={{ display: 'flex', alignItems: 'center', gap: 18, minHeight: 68, borderBottom: '1px solid var(--line)', opacity: !e.allDay && e.end <= now ? 0.45 : 1 }}>
              <div className="head" style={{ width: 104, flex: 'none', fontSize: 22, letterSpacing: '-0.01em' }}>{e.allDay ? 'All day' : fmtT(e.start)}</div>
              <div style={{ width: 12, height: 12, flex: 'none', borderRadius: '50%', background: C[e.who] }} />
              <div style={{ flex: 1, minWidth: 0, fontSize: 20, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{e.title}</div>
              <div className="muted" style={{ fontSize: 15 }}>{N[e.who]}</div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 'auto', display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 12 }}>
          {tiles.map((t) => (
            <button key={t.label} className="count-tile" onClick={t.go}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%' }}>
                <span className="head" style={{ fontSize: 52, lineHeight: 1, letterSpacing: '-0.03em' }}>{t.count}</span>
                <span style={{ marginLeft: 'auto', width: 14, height: 14, borderRadius: 4, background: t.color }} />
              </div>
              <div className="muted" style={{ fontSize: 16 }}>{t.label}</div>
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {quickAdds.map(([k, label]) => (
            <button key={k} className="quick-add" onClick={() => c.openSheet(k)}>
              <IPlus size={18} sw={2.2} />
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
