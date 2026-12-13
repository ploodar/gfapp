import { useEffect, useState } from 'react';
import { useCtx } from '../ctx';
import { connectGoogle, disconnectGoogle, gcalConfigured, hasRefresh, isLinked, listCalendars, type GCalendar } from '../gcal';
import { IClose } from '../icons';
import { isCloud, put, resetLocalDemo, signOut, useStore } from '../store';
import { PAL } from '../theme';
import type { ColorName, Settings as S } from '../types';

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
    <div className="group-label">{title}</div>
    {children}
  </div>
);

export function Settings({ close }: { close: () => void }) {
  const { settings, N, refreshCal, calStatus } = useCtx();
  const { session } = useStore();
  const save = (p: Partial<S>) => put('settings', { ...settings, ...p });
  const [names, setNames] = useState({ a: settings.nameA, b: settings.nameB });
  const [loc, setLoc] = useState({ lat: String(settings.lat), lon: String(settings.lon) });
  const [linked, setLinked] = useState(isLinked());
  const [cals, setCals] = useState<GCalendar[] | null>(null);
  const [gErr, setGErr] = useState('');

  useEffect(() => {
    if (!linked) return;
    listCalendars()
      .then(setCals)
      .catch(() => setGErr('Could not list calendars. Try reconnecting.'));
  }, [linked]);

  const connect = async () => {
    setGErr('');
    try {
      await connectGoogle();
      setLinked(true);
      refreshCal();
    } catch {
      setGErr('Google sign-in was cancelled or blocked (allow pop-ups for this site).');
    }
  };

  const colorRow = (key: 'colorA' | 'colorB') => (
    <div style={{ display: 'flex', gap: 6 }}>
      {(Object.keys(PAL) as ColorName[]).map((k) => (
        <button key={k} aria-label={k} onClick={() => save({ [key]: k })}
          style={{ width: 44, height: 44, borderRadius: '50%', border: `2px solid ${settings[key] === k ? 'var(--text)' : 'transparent'}`, background: 'transparent', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          <span style={{ width: 32, height: 32, borderRadius: '50%', background: PAL[k].c }} />
        </button>
      ))}
    </div>
  );

  const calSelect = (key: 'calA' | 'calB' | 'calBoth', label: string) => (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, fontWeight: 600 }}>
      {label}
      <select className="field sm" value={settings[key]} onChange={(e) => save({ [key]: e.target.value })}>
        <option value="">— None —</option>
        {(cals || []).map((c) => (
          <option key={c.id} value={c.id}>{c.summary}{c.primary ? ' (your primary)' : ''}</option>
        ))}
        {settings[key] && cals && !cals.some((c) => c.id === settings[key]) && <option value={settings[key]}>{settings[key]}</option>}
      </select>
    </label>
  );

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div className="head" style={{ flex: 1, fontSize: 28 }}>Settings</div>
        <button className="icon-btn" aria-label="Close" onClick={close}><IClose /></button>
      </div>

      <Section title="People">
        {(['a', 'b'] as const).map((k) => (
          <div key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <input className="field sm" style={{ flex: 1, minWidth: 160 }} value={names[k]}
              onChange={(e) => setNames({ ...names, [k]: e.target.value })}
              onBlur={() => save(k === 'a' ? { nameA: names.a.trim() || 'Derek' } : { nameB: names.b.trim() || 'Irene' })} />
            {colorRow(k === 'a' ? 'colorA' : 'colorB')}
          </div>
        ))}
      </Section>

      <Section title="Google Calendar">
        {!gcalConfigured ? (
          <div className="muted" style={{ fontSize: 14, lineHeight: 1.5 }}>
            Not set up yet. Add <code>VITE_GOOGLE_CLIENT_ID</code> to your hosting environment (see the setup guide), then reload. Until then the calendar shows demo events and quick-add saves events in the app.
          </div>
        ) : !linked ? (
          <>
            <div className="muted" style={{ fontSize: 14, lineHeight: 1.5 }}>
              Sign in with one Google account. Any calendars shared with it ({N.b}'s, a shared “Us” calendar) can then be mapped below.
            </div>
            <button className="pill accent-btn" style={{ alignSelf: 'flex-start' }} onClick={connect}>Connect Google Calendar</button>
          </>
        ) : (
          <>
            {calSelect('calA', `${N.a}'s calendar`)}
            {calSelect('calB', `${N.b}'s calendar`)}
            {calSelect('calBoth', 'Together calendar (optional)')}
            <div className="muted" style={{ fontSize: 13, lineHeight: 1.5 }}>
              Events on both people's calendars show as Together. Without a Together calendar, “Together” quick-adds go on {N.a}'s calendar with {N.b} invited.
            </div>
            {!hasRefresh() && (
              <div className="muted" style={{ fontSize: 13, lineHeight: 1.5 }}>
                This device has a short-lived connection. Deploy with <code>GOOGLE_CLIENT_SECRET</code> set (see the setup guide) and reconnect to keep it signed in.
              </div>
            )}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {(calStatus === 'auth' || calStatus === 'error' || !hasRefresh()) && (
                <button className="pill accent-btn" onClick={connect}>Reconnect</button>
              )}
              <button className="pill" style={{ background: 'var(--chip)', color: 'var(--text)' }}
                onClick={() => { disconnectGoogle(); setLinked(false); setCals(null); }}>Disconnect Google on this device</button>
            </div>
          </>
        )}
        {gErr && <div style={{ color: '#F27BAA', fontSize: 14, fontWeight: 600 }}>{gErr}</div>}
      </Section>

      <Section title="Weather location">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input className="field sm" style={{ flex: 1, minWidth: 120 }} inputMode="decimal" value={loc.lat} onChange={(e) => setLoc({ ...loc, lat: e.target.value })} placeholder="Latitude"
            onBlur={() => !isNaN(+loc.lat) && save({ lat: +loc.lat })} />
          <input className="field sm" style={{ flex: 1, minWidth: 120 }} inputMode="decimal" value={loc.lon} onChange={(e) => setLoc({ ...loc, lon: e.target.value })} placeholder="Longitude"
            onBlur={() => !isNaN(+loc.lon) && save({ lon: +loc.lon })} />
          <button className="pill" style={{ background: 'var(--chip)', color: 'var(--text)' }}
            onClick={() => navigator.geolocation?.getCurrentPosition((p) => {
              const lat = +p.coords.latitude.toFixed(4), lon = +p.coords.longitude.toFixed(4);
              setLoc({ lat: String(lat), lon: String(lon) });
              save({ lat, lon });
            })}>Use my location</button>
        </div>
      </Section>

      <Section title="Sync">
        {isCloud ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div className="muted" style={{ flex: 1, fontSize: 14 }}>Syncing across devices · signed in as {session?.user.email}</div>
            <button className="pill" style={{ background: 'var(--chip)', color: 'var(--text)' }} onClick={() => { close(); void signOut(); }}>Sign out</button>
          </div>
        ) : (
          <>
            <div className="muted" style={{ fontSize: 14, lineHeight: 1.5 }}>
              Saved on this device only. Add Supabase keys (see the setup guide) to sync the tablet and both phones.
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button className="pill" style={{ background: 'var(--chip)', color: 'var(--text)' }} onClick={() => resetLocalDemo(false)}>Start empty</button>
              <button className="pill" style={{ background: 'var(--chip)', color: 'var(--text)' }} onClick={() => resetLocalDemo(true)}>Reload demo data</button>
            </div>
          </>
        )}
      </Section>
    </>
  );
}
