import { useCtx } from '../ctx';
import { useNext } from '../derive';
import { ICal, IChores, IGear, IGroc, IHome, IMoon, ISun, ITodos } from '../icons';
import type { Screen, Who } from '../types';

const NAV: [Screen, string, () => JSX.Element][] = [
  ['home', 'Home', () => <IHome />],
  ['cal', 'Calendar', () => <ICal />],
  ['todos', 'To-dos', () => <ITodos />],
  ['chores', 'Chores', () => <IChores />],
  ['groc', 'Groceries', () => <IGroc />],
];

export function useDueCount() {
  const { data, mine, choreDays } = useCtx();
  return data.chore.filter((c) => choreDays(c) <= 0 && mine(c.who)).length;
}

function PersonButton({ k, size }: { k: Who; size: number }) {
  const { C, FG, N, me, setUI } = useCtx();
  const inner = size - 10;
  const small = Math.round(inner * 0.72);
  return (
    <button
      onClick={() => setUI({ me: k })}
      aria-label={k === 'both' ? 'Together view' : `${N[k]}'s view`}
      style={{ width: size, height: size, borderRadius: '50%', border: `2px solid ${me === k ? 'var(--text)' : 'transparent'}`, background: 'transparent', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flex: 'none' }}
    >
      {k !== 'both' ? (
        <span style={{ width: inner, height: inner, borderRadius: '50%', background: C[k], color: FG[k], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.round(inner * 0.37), fontWeight: 700 }}>{N[k][0]}</span>
      ) : (
        <span style={{ position: 'relative', width: inner, height: inner, display: 'block' }}>
          <span style={{ position: 'absolute', left: 0, top: (inner - small) / 2, width: small, height: small, borderRadius: '50%', background: C.a, color: FG.a, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700 }}>{N.a[0]}</span>
          <span style={{ position: 'absolute', right: 0, top: (inner - small) / 2, width: small, height: small, borderRadius: '50%', background: C.b, color: FG.b, boxShadow: '0 0 0 2px var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700 }}>{N.b[0]}</span>
        </span>
      )}
    </button>
  );
}

function ThemeToggle({ size = 44 }: { size?: number }) {
  const { ui, setUI } = useCtx();
  return (
    <button className="icon-btn" style={{ width: size, height: size }} aria-label="Toggle theme" onClick={() => setUI((u) => ({ theme: u.theme === 'light' ? 'dark' : 'light' }))}>
      {ui.theme === 'dark' ? <ISun /> : <IMoon />}
    </button>
  );
}

function SettingsBtn({ size = 44 }: { size?: number }) {
  const { setSheet } = useCtx();
  return (
    <button className="icon-btn" style={{ width: size, height: size }} aria-label="Settings" onClick={() => setSheet({ type: 'settings' })}>
      <IGear />
    </button>
  );
}

export function PhoneTopStrip() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '16px 10px 0 14px' }}>
      <div style={{ width: 28, height: 28, borderRadius: 9, background: '#235CF3', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
        <IHome size={16} sw={2} />
      </div>
      <div className="head" style={{ flex: 1, minWidth: 0, fontSize: 20, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Our place</div>
      <SettingsBtn size={40} />
      <ThemeToggle size={40} />
      {(['a', 'b', 'both'] as Who[]).map((k) => <PersonButton key={k} k={k} size={42} />)}
    </div>
  );
}

export function BottomNav() {
  const { ui, setUI, isPhone, w } = useCtx();
  const next = useNext();
  const due = useDueCount();
  const showMini = !isPhone && w >= 900;
  return (
    <nav style={{ gridRow: 2, display: 'flex', alignItems: 'center', gap: 12, padding: '4px 8px', minWidth: 0 }}>
      {showMini && (
        <button className="btn" onClick={() => setUI({ screen: 'cal' })} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, padding: 0, textAlign: 'left' }}>
          <div style={{ width: 52, height: 52, flex: 'none', borderRadius: 6, background: next.color, color: next.fg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ICal size={22} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{next.title}</div>
            <div className="muted" style={{ fontSize: 12, whiteSpace: 'nowrap' }}>{next.eyebrowShort}</div>
          </div>
        </button>
      )}
      <div style={{ flex: isPhone ? 1 : '0 1 auto', display: 'flex', justifyContent: 'center', gap: 4, padding: 6, borderRadius: 999, background: 'var(--panel)' }}>
        {NAV.map(([k, label, icon]) => {
          const on = ui.screen === k;
          return (
            <button
              key={k}
              onClick={() => setUI({ screen: k })}
              style={{ position: 'relative', flex: 1, maxWidth: 120, minWidth: isPhone ? 0 : 60, padding: isPhone ? 0 : '0 14px', height: 60, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, border: 0, borderRadius: 999, background: on ? 'var(--inv-bg)' : 'transparent', color: on ? 'var(--inv-fg)' : 'var(--muted)', fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'background 150ms' }}
            >
              {icon()}
              <span>{label}</span>
              {k === 'chores' && due > 0 && (
                <span style={{ position: 'absolute', top: 6, left: 'calc(50% + 8px)', minWidth: 18, height: 18, padding: '0 5px', boxSizing: 'border-box', borderRadius: 999, background: '#F0FFB1', color: '#101014', fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{due}</span>
              )}
            </button>
          );
        })}
      </div>
      {!isPhone && (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8 }}>
          <SettingsBtn />
          <ThemeToggle />
          {(['a', 'b', 'both'] as Who[]).map((k) => <PersonButton key={k} k={k} size={48} />)}
        </div>
      )}
    </nav>
  );
}
