import { useCallback, useEffect, useRef, useState } from 'react';
import type { CalEvent, Settings, Who } from './types';

/*
 * Google Calendar, entirely in the browser via Google Identity Services.
 * One Google account signs in per device. Irene's calendar (and an optional
 * shared "Us" calendar) just need to be shared with that account; then all
 * three are read through it. Access tokens last ~1h and are refreshed silently.
 */

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;
export const gcalConfigured = !!CLIENT_ID;
const SCOPES = 'https://www.googleapis.com/auth/calendar.readonly https://www.googleapis.com/auth/calendar.events';
const LS_TOKEN = 'ourplace-gtoken';
const LS_LINKED = 'ourplace-glinked';
const LS_REFRESH = 'ourplace-grefresh';
const TOKEN_URL = '/api/google-token';
const API = 'https://www.googleapis.com/calendar/v3';

declare global {
  interface Window {
    google?: any;
  }
}

let token: { access_token: string; expires_at: number } | null = (() => {
  try {
    return JSON.parse(localStorage.getItem(LS_TOKEN) || 'null');
  } catch {
    return null;
  }
})();
let client: any = null;
let pending: { resolve: (t: string) => void; reject: (e: any) => void } | null = null;

function saveToken(access_token: string, expires_in: number | string) {
  token = { access_token, expires_at: Date.now() + (Number(expires_in) - 60) * 1000 };
  localStorage.setItem(LS_TOKEN, JSON.stringify(token));
  localStorage.setItem(LS_LINKED, '1');
}

async function tokenServer(body: object) {
  const r = await fetch(TOKEN_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok || !(r.headers.get('content-type') || '').includes('json')) throw new Error(`token server ${r.status}`);
  return r.json();
}

/** Long-lived sign-in: a one-time code goes to /api/google-token, which returns a refresh token. */
function connectWithCode() {
  return waitForGis().then(
    () =>
      new Promise<void>((resolve, reject) => {
        const codeClient = window.google.accounts.oauth2.initCodeClient({
          client_id: CLIENT_ID,
          scope: SCOPES,
          ux_mode: 'popup',
          callback: async (r: any) => {
            if (r.error || !r.code) return reject(r);
            try {
              const j = await tokenServer({ code: r.code });
              if (j.refresh_token) localStorage.setItem(LS_REFRESH, j.refresh_token);
              saveToken(j.access_token, j.expires_in);
              resolve();
            } catch (e) {
              reject(e);
            }
          },
          error_callback: reject,
        });
        codeClient.requestCode();
      }),
  );
}

const waitForGis = () =>
  new Promise<void>((res, rej) => {
    let n = 0;
    const tick = () => {
      if (window.google?.accounts?.oauth2) return res();
      if (++n > 100) return rej(new Error('Google sign-in script did not load'));
      setTimeout(tick, 100);
    };
    tick();
  });

async function getClient() {
  if (client) return client;
  await waitForGis();
  client = window.google.accounts.oauth2.initTokenClient({
    client_id: CLIENT_ID,
    scope: SCOPES,
    callback: (r: any) => {
      if (r.error) {
        pending?.reject(r);
      } else {
        saveToken(r.access_token, r.expires_in);
        pending?.resolve(token!.access_token);
      }
      pending = null;
    },
    error_callback: (e: any) => {
      pending?.reject(e);
      pending = null;
    },
  });
  return client;
}

function requestToken(prompt: '' | 'consent') {
  return getClient().then(
    (c) =>
      new Promise<string>((resolve, reject) => {
        pending = { resolve, reject };
        c.requestAccessToken({ prompt });
      }),
  );
}

export const isLinked = () => gcalConfigured && localStorage.getItem(LS_LINKED) === '1';

/** Prefer the long-lived flow (needs the /api function + GOOGLE_CLIENT_SECRET); fall back to browser-only tokens. */
export async function connectGoogle() {
  try {
    await connectWithCode();
  } catch (e: any) {
    if (e?.type === 'popup_closed' || e?.error === 'access_denied') throw e;
    console.warn('Long-lived Google sign-in unavailable, using 1-hour tokens', e);
    await requestToken('consent');
  }
}
export const hasRefresh = () => !!localStorage.getItem(LS_REFRESH);
export function disconnectGoogle() {
  if (token && window.google?.accounts?.oauth2) window.google.accounts.oauth2.revoke(token.access_token, () => {});
  token = null;
  localStorage.removeItem(LS_TOKEN);
  localStorage.removeItem(LS_LINKED);
  localStorage.removeItem(LS_REFRESH);
}

async function accessToken(): Promise<string> {
  if (token && token.expires_at > Date.now()) return token.access_token;
  const rt = localStorage.getItem(LS_REFRESH);
  if (rt) {
    const j = await tokenServer({ refresh_token: rt });
    saveToken(j.access_token, j.expires_in);
    return j.access_token;
  }
  return requestToken(''); // browser-only fallback: works while the Google session is alive
}

async function api(path: string, init?: RequestInit): Promise<any> {
  const t = await accessToken();
  const r = await fetch(API + path, {
    ...init,
    headers: { Authorization: `Bearer ${t}`, 'Content-Type': 'application/json', ...(init?.headers || {}) },
  });
  if (r.status === 401) {
    token = null;
    localStorage.removeItem(LS_TOKEN);
    throw new Error('auth');
  }
  if (!r.ok) throw new Error(`Google Calendar error ${r.status}`);
  return r.status === 204 ? null : r.json();
}

export interface GCalendar {
  id: string;
  summary: string;
  primary?: boolean;
}
export async function listCalendars(): Promise<GCalendar[]> {
  const r = await api('/users/me/calendarList?minAccessRole=reader');
  return (r.items || []).map((c: any) => ({ id: c.id, summary: c.summaryOverride || c.summary, primary: c.primary }));
}

async function listEvents(calId: string, from: Date, to: Date): Promise<any[]> {
  const q = new URLSearchParams({
    timeMin: from.toISOString(),
    timeMax: to.toISOString(),
    singleEvents: 'true',
    orderBy: 'startTime',
    maxResults: '500',
  });
  const r = await api(`/calendars/${encodeURIComponent(calId)}/events?${q}`);
  return (r.items || []).filter((e: any) => e.status !== 'cancelled');
}

export async function createEvent(calId: string, title: string, start: Date, end: Date, attendees: string[] = []) {
  return api(`/calendars/${encodeURIComponent(calId)}/events`, {
    method: 'POST',
    body: JSON.stringify({
      summary: title,
      start: { dateTime: start.toISOString() },
      end: { dateTime: end.toISOString() },
      ...(attendees.length ? { attendees: attendees.map((email) => ({ email })) } : {}),
    }),
  });
}

/** Which calendar to write a quick-add event to. */
export function targetCalendar(s: Settings, who: Who): { cal: string; attendees: string[] } | null {
  if (who === 'a') return s.calA ? { cal: s.calA, attendees: [] } : null;
  if (who === 'b') return s.calB ? { cal: s.calB, attendees: [] } : null;
  if (s.calBoth) return { cal: s.calBoth, attendees: [] };
  // No shared calendar: put it on A's calendar and invite B
  if (s.calA) return { cal: s.calA, attendees: s.calB && s.calB.includes('@') ? [s.calB] : [] };
  return null;
}

const toDate = (x: any) => (x.dateTime ? new Date(x.dateTime) : (() => { const [y, m, d] = x.date.split('-').map(Number); return new Date(y, m - 1, d); })());

/** Fetch events for [from, to) from the mapped calendars, refresh every 5 minutes. */
export function useGoogleEvents(s: Settings, from: Date, to: Date, enabled: boolean) {
  const [events, setEvents] = useState<CalEvent[]>([]);
  const [status, setStatus] = useState<'off' | 'loading' | 'ok' | 'error' | 'auth'>('off');
  const [tick, setTick] = useState(0);
  const key = `${s.calA}|${s.calB}|${s.calBoth}|${from.getTime()}|${to.getTime()}`;
  const inflight = useRef(0);

  const refresh = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    if (!enabled) {
      setStatus('off');
      return;
    }
    const slots: [string, Who][] = (
      [
        [s.calA, 'a'],
        [s.calB, 'b'],
        [s.calBoth, 'both'],
      ] as [string, Who][]
    ).filter(([id], i, arr) => id && arr.findIndex(([x]) => x === id) === i);
    if (!slots.length) {
      setStatus('ok');
      setEvents([]);
      return;
    }
    const n = ++inflight.current;
    setStatus((st) => (st === 'ok' ? st : 'loading'));
    Promise.all(slots.map(([id, who]) => listEvents(id, from, to).then((items) => items.map((e) => ({ e, who })))))
      .then((lists) => {
        if (n !== inflight.current) return;
        // Same event on both people's calendars => Together
        const byKey = new Map<string, CalEvent>();
        for (const { e, who } of lists.flat()) {
          const start = toDate(e.start);
          const k = `${e.iCalUID || e.id}|${start.getTime()}`;
          const prev = byKey.get(k);
          if (prev) {
            if (prev.who !== who) prev.who = 'both';
            continue;
          }
          byKey.set(k, {
            id: e.id,
            title: e.summary || '(No title)',
            who,
            start,
            end: toDate(e.end),
            allDay: !e.start.dateTime,
            source: 'google',
          });
        }
        setEvents([...byKey.values()]);
        setStatus('ok');
      })
      .catch((err) => {
        if (n !== inflight.current) return;
        console.error(err);
        setStatus(err?.message === 'auth' || err?.type === 'popup_failed_to_open' || err?.error ? 'auth' : 'error');
      });
  }, [key, enabled, tick]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!enabled) return;
    const id = setInterval(refresh, 5 * 60 * 1000);
    const vis = () => document.visibilityState === 'visible' && refresh();
    document.addEventListener('visibilitychange', vis);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', vis);
    };
  }, [enabled, refresh]);

  return { events, status, refresh };
}
