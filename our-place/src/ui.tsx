import type { CSSProperties, ReactNode } from 'react';
import { ICheck, IPlus } from './icons';

export const Check = ({ on, size = 22 }: { on: boolean; size?: number }) => (
  <div className={`check${on ? ' on' : ''}`} style={{ width: size, height: size }}>
    {on && (
      <svg width={size * 0.58} height={size * 0.58} viewBox="0 0 24 24" fill="none" stroke="#002804" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
    )}
  </div>
);

export const PlusBtn = ({ onClick, label }: { onClick: () => void; label: string }) => (
  <button className="icon-btn" onClick={onClick} aria-label={label}>
    <IPlus />
  </button>
);

export const DoneBtn = ({ onClick, size = 44, style }: { onClick: () => void; size?: number; style?: CSSProperties }) => (
  <button
    className="icon-btn"
    onClick={onClick}
    aria-label="Mark done"
    style={{ width: size, height: size, background: '#0FCF52', color: '#002804', ...style }}
  >
    <ICheck size={size > 48 ? 24 : 20} />
  </button>
);

export const Avatar = ({ color, fg, initial, size = 30, style }: { color: string; fg: string; initial: string; size?: number; style?: CSSProperties }) => (
  <div
    style={{
      width: size, height: size, flex: 'none', borderRadius: '50%', background: color, color: fg,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.round(size * 0.4), fontWeight: 700, ...style,
    }}
  >
    {initial}
  </div>
);

export const Seg = <T extends string>({ items, value, onPick }: { items: [T, ReactNode][]; value: T; onPick: (v: T) => void }) => (
  <div style={{ display: 'flex', gap: 2, padding: 3, borderRadius: 999, background: 'var(--chip)' }}>
    {items.map(([k, label]) => (
      <button
        key={k}
        className="pill"
        onClick={() => onPick(k)}
        style={{ background: value === k ? 'var(--inv-bg)' : 'transparent', color: value === k ? 'var(--inv-fg)' : 'var(--text)' }}
      >
        {label}
      </button>
    ))}
  </div>
);

export const Tabs = ({ items }: { items: { key: string; label: ReactNode; active: boolean; onClick: () => void }[] }) => (
  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
    {items.map((t) => (
      <button
        key={t.key}
        className="pill"
        onClick={t.onClick}
        style={{ background: t.active ? 'var(--inv-bg)' : 'var(--chip)', color: t.active ? 'var(--inv-fg)' : 'var(--text)' }}
      >
        {t.label}
      </button>
    ))}
  </div>
);

export const FilterPill = ({ on, dot, label, onClick, initial, dotFg, small }: { on: boolean; dot: string; label: string; onClick: () => void; initial?: string; dotFg?: string; small?: boolean }) => (
  <button
    className="pill"
    onClick={onClick}
    style={{
      padding: small ? '0 14px 0 10px' : '0 18px 0 14px', fontSize: small ? 13 : 14,
      border: `1px solid ${on ? 'transparent' : 'var(--line)'}`, background: on ? 'var(--chip)' : 'transparent', color: on ? 'var(--text)' : 'var(--muted)',
    }}
  >
    {initial !== undefined ? (
      <span style={{ width: 22, height: 22, borderRadius: '50%', background: dot, color: dotFg, opacity: on ? 1 : 0.3, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, transition: 'opacity 150ms' }}>
        {initial}
      </span>
    ) : (
      <span style={{ width: 12, height: 12, borderRadius: '50%', background: dot, opacity: on ? 1 : 0.35 }} />
    )}
    {label}
  </button>
);
