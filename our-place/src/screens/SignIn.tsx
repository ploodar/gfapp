import { useState } from 'react';
import { IHome } from '../icons';
import { signIn } from '../store';

export function SignIn({ status, error }: { status: string; error?: string }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    setErr((await signIn(email.trim(), password)) || '');
    setBusy(false);
  };
  return (
    <main className="main" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, ['--tint' as string]: '#092264' }}>
      <div className="sheet" style={{ animation: 'none', boxShadow: 'none', background: 'var(--card)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: '#235CF3', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
            <IHome size={22} sw={2} />
          </div>
          <div className="head" style={{ fontSize: 28 }}>Our place</div>
        </div>
        {status === 'loading' ? (
          <div className="muted" style={{ fontSize: 16 }}>Loading…</div>
        ) : status === 'error' ? (
          <div style={{ color: '#F27BAA', fontSize: 15, lineHeight: 1.5 }}>
            Couldn't load data: {error}. Check that the <code>items</code> table exists (see the setup guide).
          </div>
        ) : (
          <>
            <div className="muted" style={{ fontSize: 15 }}>Sign in once on this device. It stays signed in.</div>
            <input className="field" type="email" autoComplete="username" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input className="field" type="password" autoComplete="current-password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} />
            {err && <div style={{ color: '#F27BAA', fontSize: 14, fontWeight: 600 }}>{err}</div>}
            <button className="pill accent-btn" style={{ height: 52, justifyContent: 'center', fontSize: 16, opacity: busy ? 0.6 : 1 }} onClick={submit}>
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
          </>
        )}
      </div>
    </main>
  );
}
