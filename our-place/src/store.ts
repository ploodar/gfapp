import { createClient, type Session, type SupabaseClient } from '@supabase/supabase-js';
import { useSyncExternalStore } from 'react';
import type { Collections, Kind, Settings } from './types';
import { addDays, ymd } from './dates';

/*
 * One tiny store for all shared household data.
 *  - With VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY set: data lives in a Supabase
 *    `items` table (id, kind, data jsonb) with realtime updates, so the tablet and
 *    both phones stay in sync.
 *  - Without them: data lives in this browser's localStorage (seeded with demo data).
 */

const URL_ = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export const supabase: SupabaseClient | null = URL_ && KEY ? createClient(URL_, KEY) : null;
export const isCloud = !!supabase;

const LS_DATA = 'ourplace-data-v1';

export const DEFAULT_SETTINGS: Settings = {
  id: 'settings',
  nameA: 'Derek',
  nameB: 'Irene',
  colorA: 'blue',
  colorB: 'pink',
  calA: '',
  calB: '',
  calBoth: '',
  lat: 40.7608, // Salt Lake City
  lon: -111.891,
};

const empty = (): Collections => ({ todo: [], chore: [], chorelog: [], grocery: [], note: [], event: [], settings: [] });

type Status = 'loading' | 'signed-out' | 'ready' | 'error';
interface State {
  data: Collections;
  status: Status;
  session: Session | null;
  error?: string;
}

let state: State = { data: empty(), status: isCloud ? 'loading' : 'ready', session: null };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const set = (patch: Partial<State>) => {
  state = { ...state, ...patch };
  emit();
};
const setData = (fn: (d: Collections) => Collections) => {
  state = { ...state, data: fn(state.data) };
  if (!isCloud) {
    try {
      localStorage.setItem(LS_DATA, JSON.stringify(state.data));
    } catch {
      /* storage full / private mode */
    }
  }
  emit();
};

export const uid = () =>
  (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36));

/* ---------------- demo seed (local mode only) ---------------- */
function seed(): Collections {
  const t = new Date();
  const d = (n: number) => ymd(addDays(t, n));
  const now = Date.now();
  const c = empty();
  c.todo = [
    ['shared', "Book flights for New Year's", d(3)],
    ['shared', "Renew renter's insurance", d(8)],
    ['shared', 'Order a new shower curtain', ''],
    ['shared', 'Plan holiday party menu', d(6)],
    ['a', 'Return Amazon package', d(0)],
    ['a', 'Schedule car service', ''],
    ['b', 'Email landlord about the heater', d(0)],
    ['b', 'Buy a gift for Mia', d(4)],
  ].map(([owner, text, due], i) => ({ id: uid(), owner: owner as 'a', text, due: due || undefined, done: false, createdAt: now - i }));
  c.chore = (
    [
      ['Dishes', 'Kitchen', 'Daily', 'a', true, 0],
      ['Take out trash', 'Kitchen', 'Twice a week', 'b', true, 0],
      ['Wipe counters', 'Kitchen', 'Daily', 'b', false, 0],
      ['Water plants', 'Living room', 'Every 3 days', 'b', false, -1],
      ['Laundry', 'Laundry', 'Twice a week', 'a', true, 0],
      ['Vacuum', 'Living room', 'Weekly', 'a', true, 1],
      ['Clean bathroom', 'Bathroom', 'Weekly', 'b', true, 2],
      ['Change sheets', 'Bedroom', 'Every 2 weeks', 'a', false, 4],
    ] as const
  ).map(([name, room, every, who, rotate, due], i) => ({ id: uid(), name, room, every, who, rotate, nextDue: d(due), createdAt: now - i }));
  c.grocery = [
    ['Oat milk', 'b'], ['Eggs', 'a'], ['Spinach', 'b'], ['Sourdough loaf', 'a'],
    ['Coffee beans', 'a'], ['Lemons', 'b'], ['Chicken thighs', 'a'], ['Parmesan', 'b'],
  ].map(([text, by], i) => ({ id: uid(), text, by: by as 'a', done: false, createdAt: now - i }));
  c.note = [
    ['b', "Plumber's coming Tuesday between 9 and 11."],
    ['a', "Picked up your prescription. It's on the counter."],
    ['b', 'Your turn to pick the movie this week.'],
  ].map(([from, text], i) => ({ id: uid(), from: from as 'a', text, createdAt: now - i * 1000 }));
  // A few chore completions so points/streaks aren't zero
  for (let i = 0; i < 6; i++) c.chorelog.push({ id: uid(), choreId: '', by: 'a', at: addDays(t, -(i % 4)).getTime() + 3600e3 });
  for (let i = 0; i < 8; i++) c.chorelog.push({ id: uid(), choreId: '', by: 'b', at: addDays(t, -(i % 6)).getTime() + 3600e3 });
  // Demo events for the current week (only shown while Google Calendar isn't connected)
  const ev: [number, 'a' | 'b' | 'both', number, number, string][] = [
    [-2, 'a', 9, 10.5, 'Planning sync'], [-1, 'b', 8, 9, 'Pilates'], [-1, 'both', 20, 21.5, 'Movie night'],
    [0, 'both', 9.5, 10.5, 'Farmers market'], [0, 'b', 12, 13.5, 'Haircut'], [0, 'a', 15, 16, 'Call with Mom'],
    [0, 'both', 19, 21.5, 'Dinner with the Parks'], [1, 'both', 10, 12, 'Brunch with Sam and Jo'],
    [1, 'b', 16, 17, 'Yoga'], [2, 'a', 18, 19, 'Run club'], [3, 'both', 18.5, 21, 'Dinner out'],
  ];
  c.event = ev.map(([day, who, s, e, title]) => {
    const base = addDays(t, day).getTime();
    return { id: uid(), title, who, start: base + s * 3600e3, end: base + e * 3600e3, createdAt: now };
  });
  return c;
}

/* ---------------- local mode ---------------- */
function initLocal() {
  let data: Collections | null = null;
  try {
    data = JSON.parse(localStorage.getItem(LS_DATA) || 'null');
  } catch {
    /* ignore */
  }
  state = { ...state, data: data ? { ...empty(), ...data } : seed(), status: 'ready' };
  if (!data) localStorage.setItem(LS_DATA, JSON.stringify(state.data));
  window.addEventListener('storage', (e) => {
    if (e.key === LS_DATA && e.newValue) {
      state = { ...state, data: { ...empty(), ...JSON.parse(e.newValue) } };
      emit();
    }
  });
}

/* ---------------- cloud mode ---------------- */
type Row = { id: string; kind: Kind; data: any };
let channelStarted = false;

async function loadCloud() {
  if (!supabase) return;
  const { data, error } = await supabase.from('items').select('id,kind,data');
  if (error) return set({ status: 'error', error: error.message });
  const c = empty();
  for (const r of (data || []) as Row[]) if (c[r.kind]) (c[r.kind] as any[]).push({ ...r.data, id: r.id });
  // keep only recent chore logs in memory
  set({ data: c, status: 'ready' });
  if (!channelStarted) {
    channelStarted = true;
    supabase
      .channel('items')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'items' }, (p: any) => {
        if (p.eventType === 'DELETE') {
          const id = p.old?.id;
          setData((d) => {
            const n = { ...d } as any;
            for (const k of Object.keys(n)) n[k] = n[k].filter((x: any) => x.id !== id);
            return n;
          });
        } else {
          const r = p.new as Row;
          upsertLocal(r.kind, { ...r.data, id: r.id });
        }
      })
      .subscribe((s) => {
        // after a reconnect, reload to catch anything missed
        if (s === 'SUBSCRIBED' && state.status === 'ready') void reloadQuiet();
      });
    // Tablets sleep; refresh when the page becomes visible again.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') void reloadQuiet();
    });
  }
}
async function reloadQuiet() {
  if (!supabase || !state.session) return;
  const { data } = await supabase.from('items').select('id,kind,data');
  if (!data) return;
  const c = empty();
  for (const r of data as Row[]) if (c[r.kind]) (c[r.kind] as any[]).push({ ...r.data, id: r.id });
  set({ data: c });
}

function initCloud() {
  if (!supabase) return;
  supabase.auth.getSession().then(({ data }) => {
    set({ session: data.session, status: data.session ? 'loading' : 'signed-out' });
    if (data.session) void loadCloud();
  });
  supabase.auth.onAuthStateChange((_e, session) => {
    const was = !!state.session;
    set({ session, status: session ? (was ? state.status : 'loading') : 'signed-out' });
    if (session && !was) void loadCloud();
  });
}

if (isCloud) initCloud();
else initLocal();

/* ---------------- public API ---------------- */
function upsertLocal(kind: Kind, obj: any) {
  setData((d) => {
    const list = d[kind] as any[];
    const i = list.findIndex((x) => x.id === obj.id);
    const next = i >= 0 ? list.map((x) => (x.id === obj.id ? obj : x)) : [...list, obj];
    return { ...d, [kind]: next };
  });
}

export function put<K extends Kind>(kind: K, obj: Collections[K][number]) {
  upsertLocal(kind, obj);
  if (supabase) {
    const { id, ...data } = obj as any;
    supabase
      .from('items')
      .upsert({ id, kind, data, updated_at: new Date().toISOString() })
      .then(({ error }) => error && console.error('save failed', error));
  }
}

export function del(kind: Kind, id: string) {
  setData((d) => ({ ...d, [kind]: (d[kind] as any[]).filter((x) => x.id !== id) }));
  if (supabase) supabase.from('items').delete().eq('id', id).then(({ error }) => error && console.error('delete failed', error));
}

export async function signIn(email: string, password: string) {
  if (!supabase) return 'Supabase is not configured';
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  return error?.message;
}
export async function signOut() {
  if (supabase) await supabase.auth.signOut();
}

export function resetLocalDemo(withSeed: boolean) {
  if (isCloud) return;
  setData(() => (withSeed ? seed() : empty()));
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const useStore = () => useSyncExternalStore(subscribe, () => state);

export const getSettings = (d: Collections): Settings => ({ ...DEFAULT_SETTINGS, ...(d.settings[0] || {}) });
