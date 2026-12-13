import { useState } from 'react';
import { useCtx } from '../ctx';
import { todoDueLabel } from '../dates';
import { del, put, uid } from '../store';
import type { Owner } from '../types';
import { Check, Tabs } from '../ui';

export function Todos() {
  const { ui, setUI, data, N, C, FG, solo, me, today } = useCtx();
  const [draft, setDraft] = useState('');
  const open = (o: Owner) => data.todo.filter((t) => t.owner === o && !t.done).length;
  const tabKeys = solo ? [me, 'shared'] : ['shared', 'a', 'b', 'all'];
  const tab = tabKeys.includes(ui.todoTab) ? ui.todoTab : tabKeys[0];
  const labels: Record<string, string> = solo ? { [me]: 'Mine', shared: 'Shared' } : { shared: 'Shared', a: N.a, b: N.b, all: 'All' };
  const list = (tab === 'all' ? data.todo : data.todo.filter((t) => t.owner === tab)).sort(
    (x, y) => Number(x.done) - Number(y.done) || (x.due || '9').localeCompare(y.due || '9') || y.createdAt - x.createdAt,
  );
  const placeholder = tab === 'all' || tab === 'shared' ? 'Add a shared to-do' : tab === me ? 'Add to my list' : `Add to ${N[tab as 'a']}'s list`;
  const add = () => {
    const text = draft.trim();
    if (!text) return;
    const owner: Owner = tab === 'a' || tab === 'b' ? tab : 'shared';
    put('todo', { id: uid(), owner, text, done: false, createdAt: Date.now() });
    setDraft('');
  };
  const doneCount = list.filter((t) => t.done).length;

  return (
    <div className="screen">
      <div className="titlebar">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="eyebrow">
            {solo ? `${open(me as Owner)} on your list · ${open('shared')} shared` : `${data.todo.filter((t) => !t.done).length} open across both of you`}
          </div>
          <div className="h1">To-dos</div>
        </div>
        {doneCount > 0 && (
          <button className="pill" style={{ background: 'var(--chip)', color: 'var(--text)' }} onClick={() => list.filter((t) => t.done).forEach((t) => del('todo', t.id))}>
            Clear done
          </button>
        )}
      </div>
      <Tabs
        items={tabKeys.map((k) => ({
          key: k,
          label: (<>{labels[k]}<span style={{ opacity: 0.6 }}>{k === 'all' ? data.todo.filter((t) => !t.done).length : open(k as Owner)}</span></>),
          active: tab === k,
          onClick: () => setUI({ todoTab: k }),
        }))}
      />
      <div className="addbar">
        <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} placeholder={placeholder} />
        <button className="pill accent-btn" style={{ fontSize: 15, padding: '0 22px' }} onClick={add}>Add</button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {list.length === 0 && <div className="muted" style={{ padding: '24px 16px', fontSize: 16 }}>Nothing here yet.</div>}
        {list.map((t) => (
          <button key={t.id} className="row-btn hover" onClick={() => put('todo', { ...t, done: !t.done })} style={{ gap: 16, minHeight: 60, padding: '0 16px' }}>
            <Check on={t.done} size={26} />
            <div style={{ flex: 1, fontSize: 17, color: t.done ? '#94A3B8' : 'var(--text)', textDecoration: t.done ? 'line-through' : 'none' }}>{t.text}</div>
            <div className="muted" style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
              {tab === 'all' && <span>{N[t.owner]}</span>}
              {t.owner === 'shared' ? (
                <span title="Shared" style={{ position: 'relative', width: 40, height: 28, flex: 'none', display: 'block', opacity: t.done ? 0.45 : 1 }}>
                  <span style={{ position: 'absolute', right: 0, top: 0, width: 28, height: 28, borderRadius: '50%', background: C.b, color: FG.b, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 6, boxSizing: 'border-box', fontSize: 11, fontWeight: 700 }}>{N.b[0]}</span>
                  <span style={{ position: 'absolute', left: 0, top: 0, zIndex: 1, width: 28, height: 28, borderRadius: '50%', background: C.a, color: FG.a, boxShadow: '0 0 0 2px var(--panel)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700 }}>{N.a[0]}</span>
                </span>
              ) : (
                <span title={N[t.owner]} style={{ width: 28, height: 28, flex: 'none', borderRadius: '50%', background: C[t.owner], color: FG[t.owner], opacity: t.done ? 0.45 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700 }}>{N[t.owner][0]}</span>
              )}
            </div>
            <div style={{ minWidth: 56, textAlign: 'right', fontSize: 13, color: todoDueLabel(t.due, today) === 'Overdue' && !t.done ? (ui.theme === 'dark' ? '#F0FFB1' : '#B45309') : 'var(--muted)' }}>
              {todoDueLabel(t.due, today)}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
