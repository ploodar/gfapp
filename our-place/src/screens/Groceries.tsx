import { useState } from 'react';
import { useCtx } from '../ctx';
import { del, put, uid } from '../store';
import { Check } from '../ui';

export function Groceries() {
  const { data, N, me } = useCtx();
  const [draft, setDraft] = useState('');
  const open = data.grocery.filter((g) => !g.done).length;
  const list = [...data.grocery].sort((x, y) => Number(x.done) - Number(y.done) || y.createdAt - x.createdAt);
  const add = () => {
    const text = draft.trim();
    if (!text) return;
    put('grocery', { id: uid(), text, by: me, done: false, createdAt: Date.now() });
    setDraft('');
  };
  return (
    <div className="screen">
      <div className="titlebar">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="eyebrow">{open} to get</div>
          <div className="h1">Groceries</div>
        </div>
        <button className="pill" style={{ background: 'var(--chip)', color: 'var(--text)' }} onClick={() => data.grocery.filter((g) => g.done).forEach((g) => del('grocery', g.id))}>
          Clear checked
        </button>
      </div>
      <div className="addbar">
        <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} placeholder="Add an item" />
        <button className="pill accent-btn" style={{ fontSize: 15, padding: '0 22px' }} onClick={add}>Add</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: '0 16px' }}>
        {list.length === 0 && <div className="muted" style={{ padding: '24px 16px', fontSize: 16 }}>The list is empty.</div>}
        {list.map((g) => (
          <button key={g.id} className="row-btn" onClick={() => put('grocery', { ...g, done: !g.done })} style={{ gap: 16, minHeight: 60, padding: '0 12px', borderBottom: '1px solid var(--line)', borderRadius: 0 }}>
            <Check on={g.done} size={26} />
            <div style={{ flex: 1, fontSize: 17, color: g.done ? '#94A3B8' : 'var(--text)', textDecoration: g.done ? 'line-through' : 'none' }}>{g.text}</div>
            <div className="muted" style={{ fontSize: 12 }}>{N[g.by]}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
