import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CtxReact, type Ctx, type SheetState, type UI } from './ctx';
import { addDays, daysBetween, hoursOf, parseYmd, startOfDay, startOfWeek, ymd } from './dates';
import { isLinked, useGoogleEvents } from './gcal';
import { getSettings, isCloud, put, uid, useStore } from './store';
import { CADENCE, GREEN, GREEN_FG, PAL, THEMES, TINTS } from './theme';
import type { CalEvent, Chore, Person, Who } from './types';
import { BottomNav, PhoneTopStrip } from './screens/Nav';
import { Home } from './screens/Home';
import { CalendarScreen } from './screens/Calendar';
import { Todos } from './screens/Todos';
import { Chores } from './screens/Chores';
import { Groceries } from './screens/Groceries';
import { Sheet } from './screens/Sheet';
import { SignIn } from './screens/SignIn';

const LS_UI = 'ourplace-ui-v1';
const defaultUI = (): UI => ({
  screen: 'home',
  me: 'both',
  theme: 'dark',
  todoTab: 'shared',
  choreFilter: 'due',
  calRange: 'week',
  calAnchor: ymd(new Date()),
  calShow: { a: true, b: true, both: true },
  todayShow: { a: true, b: true, both: true },
  noteAuthor: 'a',
});

export default function App() {
  const store = useStore();
  const [ui, setUIState] = useState<UI>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LS_UI) || 'null');
      // per-device: who's using it, theme and filters; calendar always opens on today
      return { ...defaultUI(), ...(saved || {}), screen: 'home', calAnchor: ymd(new Date()) };
    } catch {
      return defaultUI();
    }
  });
  const setUI = useCallback((p: Partial<UI> | ((u: UI) => Partial<UI>)) => setUIState((u) => ({ ...u, ...(typeof p === 'function' ? p(u) : p) })), []);
  useEffect(() => {
    const { me, theme, calShow, todayShow, noteAuthor, calRange, choreFilter } = ui;
    localStorage.setItem(LS_UI, JSON.stringify({ me, theme, calShow, todayShow, noteAuthor, calRange, choreFilter }));
  }, [ui]);

  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);
  const today = useMemo(() => startOfDay(now), [now.toDateString()]); // eslint-disable-line react-hooks/exhaustive-deps

  // Breakpoints are measured on the root's width, not the viewport
  const rootRef = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(typeof window !== 'undefined' ? window.innerWidth : 1368);
  useEffect(() => {
    if (!rootRef.current) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(rootRef.current);
    return () => ro.disconnect();
  }, [store.status]);
  const isPhone = w < 640;
  const isNarrow = w < 1100;

  const data = store.data;
  const settings = getSettings(data);
  const pa = PAL[settings.colorA] || PAL.blue;
  const pb = PAL[settings.colorB] || PAL.pink;
  const N = { a: settings.nameA || 'Derek', b: settings.nameB || 'Irene', both: 'Together', shared: 'Shared' };
  const C = { a: pa.c, b: pb.c, both: GREEN, shared: GREEN };
  const FG = { a: pa.fg, b: pb.fg, both: GREEN_FG, shared: GREEN_FG };
  const NOTE_BG = { a: pa.light, b: pb.light };
  const me: Who = ui.me === 'a' || ui.me === 'b' ? ui.me : 'both';
  const solo = me !== 'both';
  const other: Person = me === 'a' ? 'b' : 'a';
  const mine = (wh: Who) => !solo || wh === me || wh === 'both';
  const persona = solo ? (me === 'a' ? pa : pb) : null;

  /* ---------- calendar events ---------- */
  const linked = isLinked();
  const anchor = parseYmd(ui.calAnchor);
  const winFrom = useMemo(() => {
    const m = startOfWeek(new Date(anchor.getFullYear(), anchor.getMonth(), 1));
    return [m, startOfWeek(today), startOfWeek(anchor)].reduce((a, b) => (a < b ? a : b));
  }, [ui.calAnchor, today]); // eslint-disable-line react-hooks/exhaustive-deps
  const winTo = useMemo(() => {
    const m = addDays(startOfWeek(new Date(anchor.getFullYear(), anchor.getMonth(), 1)), 42);
    return [m, addDays(startOfWeek(today), 8), addDays(startOfWeek(anchor), 8)].reduce((a, b) => (a > b ? a : b));
  }, [ui.calAnchor, today]); // eslint-disable-line react-hooks/exhaustive-deps
  const g = useGoogleEvents(settings, winFrom, winTo, linked && store.status === 'ready');
  const localEvents: CalEvent[] = useMemo(
    () => data.event.map((e) => ({ id: e.id, title: e.title, who: e.who, start: new Date(e.start), end: new Date(e.end), allDay: false, source: 'local' as const })),
    [data.event],
  );
  const events = linked ? g.events : localEvents;

  /* ---------- chores ---------- */
  const choreDays = (c: Chore) => daysBetween(today, parseYmd(c.nextDue));
  const weekStart = startOfWeek(today).getTime();
  const points = { a: 0, b: 0 } as Record<Person, number>;
  const daysDone: Record<Person, Set<string>> = { a: new Set(), b: new Set() };
  for (const l of data.chorelog) {
    if (l.at >= weekStart) points[l.by]++;
    daysDone[l.by]?.add(ymd(new Date(l.at)));
  }
  const streakOf = (p: Person) => {
    let d = daysDone[p].has(ymd(today)) ? today : addDays(today, -1);
    let n = 0;
    while (daysDone[p].has(ymd(d))) {
      n++;
      d = addDays(d, -1);
    }
    return n;
  };
  const streak = { a: streakOf('a'), b: streakOf('b') };

  const doneChore = (c: Chore) => {
    put('chorelog', { id: uid(), choreId: c.id, by: c.who, at: Date.now() });
    put('chore', { ...c, nextDue: ymd(addDays(today, CADENCE[c.every] || 7)), who: c.rotate ? (c.who === 'a' ? 'b' : 'a') : c.who });
  };

  /* ---------- notes ---------- */
  const [lastNote, setLastNote] = useState<string | null>(null);
  const noteT = useRef<number>();
  const postNote = (text: string, from?: Person) => {
    const id = uid();
    const author = from || (me === 'both' ? ui.noteAuthor : me);
    if (me === 'both') setUI({ noteAuthor: author });
    put('note', { id, from: author, text, createdAt: Date.now() });
    setLastNote(id);
    clearTimeout(noteT.current);
    noteT.current = window.setTimeout(() => setLastNote(null), 1800);
  };

  /* ---------- sheet ---------- */
  const [sheet, setSheetState] = useState<SheetState>(null);
  const setSheet = (s: SheetState | ((s: SheetState) => SheetState)) => setSheetState(s);
  const openSheet = (type: 'event' | 'todo' | 'groc' | 'chore' | 'note', day?: string) => {
    const h = hoursOf(now);
    if (type === 'event') setSheet({ type, text: '', who: 'both', start: Math.max(8, Math.min(22, Math.ceil(h * 2) / 2)), dur: 1, day: day || ymd(today) });
    if (type === 'todo') setSheet({ type, text: '', owner: me === 'both' ? 'shared' : me });
    if (type === 'groc') setSheet({ type, text: '' });
    if (type === 'note') setSheet({ type, text: '', from: me === 'both' ? ui.noteAuthor : me });
    if (type === 'chore') setSheet({ type, text: '', room: 'Kitchen', every: 'Weekly', who: me === 'both' ? 'a' : me, rotate: true });
  };
  const editChore = (c: Chore) => setSheet({ type: 'chore', id: c.id, text: c.name, room: c.room, every: c.every, who: c.who, rotate: c.rotate });

  /* ---------- theme ---------- */
  const th = THEMES[ui.theme];
  const vars = {
    '--bg': th.bg, '--panel': th.panel, '--card': th.card, '--cardh': th.cardH, '--chip': th.chip, '--text': th.text,
    '--muted': th.muted, '--line': th.line, '--inv-bg': th.invBg, '--inv-fg': th.invFg,
    '--eyebrow': persona ? (ui.theme === 'dark' ? persona.light : persona.mid) : th.eyebrow,
    '--tint': persona ? (ui.theme === 'dark' ? persona.mid : persona.light) : TINTS[ui.theme][ui.screen],
    '--accent': persona ? persona.c : '#235CF3',
    '--accent-fg': persona ? persona.fg : '#FFFFFF',
    '--hero-bg': persona ? `linear-gradient(110deg,${persona.dark} 0%,${persona.mid} 45%,${persona.c} 100%)` : 'linear-gradient(110deg,#021340 0%,#092264 35%,#235CF3 100%)',
    '--hero-mid': persona ? persona.mid : '#092264',
  } as React.CSSProperties;

  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', th.bg);
    document.body.style.background = th.bg;
  }, [th.bg]);

  if (isCloud && store.status !== 'ready') {
    return (
      <div className="root" ref={rootRef} style={{ ...vars, gridTemplateRows: 'minmax(0,1fr)' }}>
        <SignIn status={store.status} error={store.error} />
      </div>
    );
  }

  const ctx: Ctx = {
    ui, setUI, data, settings, N, C, FG, NOTE_BG, solo, me, other, mine, now, today, w, isPhone, isNarrow,
    events, calSource: linked ? 'google' : 'local', calStatus: linked ? g.status : 'off', refreshCal: g.refresh,
    sheet, setSheet, openSheet, editChore, doneChore, choreDays, points, streak, lastNote, postNote,
  };

  return (
    <CtxReact.Provider value={ctx}>
      <div className="root" ref={rootRef} style={vars}>
        <main className="main">
          {isPhone && <PhoneTopStrip />}
          {ui.screen === 'home' && <Home />}
          {ui.screen === 'cal' && <CalendarScreen />}
          {ui.screen === 'todos' && <Todos />}
          {ui.screen === 'chores' && <Chores />}
          {ui.screen === 'groc' && <Groceries />}
        </main>
        <BottomNav />
        {sheet && <Sheet />}
      </div>
    </CtxReact.Provider>
  );
}
