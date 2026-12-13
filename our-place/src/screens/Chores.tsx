import { useCtx } from '../ctx';
import { dueLabel } from '../dates';
import { ICheck, IPencil, IPlus } from '../icons';
import { ROOM_NAMES, ROOMS } from '../theme';
import type { Person } from '../types';
import { Avatar, Tabs } from '../ui';

export const dueColor = (d: number, theme: 'dark' | 'light') =>
  d < 0 ? (theme === 'dark' ? '#F0FFB1' : '#B45309') : d === 0 ? 'var(--text)' : 'var(--muted)';

export function Chores() {
  const c = useCtx();
  const { ui, setUI, data, N, C, FG, solo, me, mine, choreDays, points, streak } = c;
  const dueN = data.chore.filter((ch) => choreDays(ch) <= 0 && mine(ch.who)).length;
  const filt = { due: (d: number) => d <= 0, week: (d: number) => d <= 7, all: () => true }[ui.choreFilter];
  const list = data.chore
    .filter((ch) => mine(ch.who) && filt(choreDays(ch)))
    .sort((x, y) => choreDays(x) - choreDays(y));
  const groups = ROOM_NAMES.map((room) => ({ room, items: list.filter((ch) => ch.room === room) })).filter((g) => g.items.length);

  return (
    <div className="screen">
      <div className="titlebar">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="eyebrow">{dueN} due today · rotating chores swap owners when done</div>
          <div className="h1">Chores</div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Tabs
            items={([['due', 'Due now'], ['week', 'This week'], ['all', 'All']] as const).map(([k, label]) => ({
              key: k, label, active: ui.choreFilter === k, onClick: () => setUI({ choreFilter: k }),
            }))}
          />
          <button className="pill accent-btn" style={{ paddingLeft: 14 }} onClick={() => c.openSheet('chore')}><IPlus size={18} />Add chore</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 12 }}>
        {((solo ? [me] : ['a', 'b']) as Person[]).map((k) => (
          <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px', borderRadius: 12, background: 'var(--card)' }}>
            <Avatar color={C[k]} fg={FG[k]} initial={N[k][0]} size={52} style={{ fontFamily: 'var(--font-head)', fontSize: 22, fontWeight: 500 }} />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <div style={{ fontSize: 16, fontWeight: 600 }}>{N[k]}</div>
              <div className="muted" style={{ fontSize: 13 }}>{streak[k]}-day streak</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
              <div className="head" style={{ fontSize: 36, lineHeight: 1 }}>{points[k]}</div>
              <div className="muted" style={{ fontSize: 12 }}>points this week</div>
            </div>
          </div>
        ))}
      </div>

      {groups.length === 0 && (
        <div className="muted" style={{ padding: 28, borderRadius: 12, background: 'var(--card)', fontSize: 16 }}>
          {ui.choreFilter === 'due' ? "Everything's done for today." : 'No chores yet. Add one to get started.'}
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,380px),1fr))', gap: 16, alignItems: 'start' }}>
        {groups.map((g) => (
          <div key={g.room} style={{ background: 'var(--card)', borderRadius: 12, padding: '16px 16px 6px', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingBottom: 8 }}>
              <div style={{ width: 32, height: 32, borderRadius: 6, background: ROOMS[g.room].bg }} />
              <div className="head" style={{ flex: 1, fontSize: 22 }}>{g.room}</div>
              <div className="muted" style={{ fontSize: 13 }}>{g.items.length}</div>
            </div>
            {g.items.map((ch) => {
              const d = choreDays(ch);
              return (
                <div key={ch.id} style={{ display: 'flex', alignItems: 'center', gap: 14, minHeight: 64, borderTop: '1px solid var(--line)' }}>
                  <button className="ring-btn" aria-label="Mark done" onClick={() => c.doneChore(ch)} style={{ border: `2px solid ${d <= 0 ? '#0FCF52' : 'var(--line)'}` }}>
                    <ICheck sw={2.4} />
                  </button>
                  <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <div style={{ fontSize: 16, fontWeight: 600 }}>{ch.name}</div>
                    <div className="muted" style={{ fontSize: 13 }}>{ch.every}{ch.rotate ? ' · Rotates' : ''}</div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600 }}>
                      <Avatar color={C[ch.who]} fg={FG[ch.who]} initial={N[ch.who][0]} size={20} />
                      {N[ch.who]}
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 500, color: dueColor(d, ui.theme) }}>{dueLabel(d)}</div>
                  </div>
                  <button className="icon-btn ghost-btn" aria-label="Edit chore" onClick={() => c.editChore(ch)} style={{ background: 'transparent', color: 'var(--muted)' }}>
                    <IPencil />
                  </button>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
