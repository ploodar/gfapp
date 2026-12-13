import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useCtx, type SheetState } from '../ctx';
import { addDays, DAY_SHORT, dur, fmtH, MONTHS, parseYmd, sameDay, wd, ymd } from '../dates';
import { createEvent, targetCalendar } from '../gcal';
import { IChevL, IChevR, IClose, IMinus, IPlus } from '../icons';
import { del, put, uid } from '../store';
import { CADENCE_NAMES, ROOM_NAMES, ROOMS } from '../theme';
import { Settings } from './Settings';

type Opt = { label: string; on: boolean; pick: () => void; color?: string; fg?: string };
const Group = ({ label, options }: { label: string; options: Opt[] }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
    <div className="group-label">{label}</div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      {options.map((o) => (
        <button key={o.label} className="pill" onClick={o.pick} style={{ padding: '0 16px', background: o.on ? o.color || 'var(--inv-bg)' : 'var(--chip)', color: o.on ? o.fg || 'var(--inv-fg)' : 'var(--text)' }}>
          {o.label}
        </button>
      ))}
    </div>
  </div>
);

const Stepper = ({ label, value, onMinus, onPlus, icons }: { label: string; value: ReactNode; onMinus: () => void; onPlus: () => void; icons?: 'chev' }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
    <div className="group-label">{label}</div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <button className="icon-btn" aria-label={`Earlier ${label}`} onClick={onMinus}>{icons ? <IChevL /> : <IMinus />}</button>
      <div className="head" style={{ minWidth: 200, textAlign: 'center', fontSize: 24 }}>{value}</div>
      <button className="icon-btn" aria-label={`Later ${label}`} onClick={onPlus}>{icons ? <IChevR /> : <IPlus size={18} />}</button>
    </div>
  </div>
);

export function Sheet() {
  const c = useCtx();
  const { sheet, setSheet, N, C, FG, me, today, settings, calSource } = c;
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 60);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setSheet(null);
    window.addEventListener('keydown', esc);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', esc);
    };
  }, [sheet?.type, setSheet]);
  if (!sheet) return null;
  const close = () => setSheet(null);

  if (sheet.type === 'settings') {
    return (
      <div className="overlay" onClick={close}>
        <div className="sheet" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 640 }}>
          <Settings close={close} />
        </div>
      </div>
    );
  }

  const f = sheet;
  const upd = (p: Partial<NonNullable<SheetState>>) => setSheet((s) => (s ? ({ ...s, ...p } as SheetState) : s));
  const text = f.text.trim();

  const save = async () => {
    if (!text || busy) return;
    const now = Date.now();
    if (f.type === 'todo') put('todo', { id: uid(), owner: f.owner, text, done: false, createdAt: now });
    if (f.type === 'groc') put('grocery', { id: uid(), text, by: me, done: false, createdAt: now });
    if (f.type === 'note') c.postNote(text, f.from);
    if (f.type === 'chore') {
      const existing = f.id ? c.data.chore.find((x) => x.id === f.id) : undefined;
      put('chore', {
        id: f.id || uid(), name: text, room: f.room, every: f.every, who: f.who, rotate: f.rotate,
        nextDue: existing?.nextDue || ymd(today), createdAt: existing?.createdAt || now,
      });
    }
    if (f.type === 'event') {
      const day = parseYmd(f.day);
      const start = new Date(day.getTime() + f.start * 3600e3);
      const end = new Date(start.getTime() + f.dur * 3600e3);
      if (calSource === 'google') {
        const target = targetCalendar(settings, f.who);
        if (!target) return upd({ error: 'Pick which Google calendars to use in Settings first.' });
        setBusy(true);
        try {
          await createEvent(target.cal, text, start, end, target.attendees);
          c.refreshCal();
        } catch (e) {
          setBusy(false);
          return upd({ error: "Couldn't save to Google Calendar. Check the connection in Settings." });
        }
        setBusy(false);
      } else {
        put('event', { id: uid(), title: text, who: f.who, start: start.getTime(), end: end.getTime(), createdAt: now });
      }
    }
    close();
  };

  const who2 = (key: 'who' | 'owner' | 'from', cur: string): Opt[] =>
    (['a', 'b'] as const).map((k) => ({ label: N[k], on: cur === k, pick: () => upd({ [key]: k }), color: C[k], fg: FG[k] }));

  let title = '';
  let placeholder = '';
  let groups: ReactNode = null;
  if (f.type === 'event') {
    const day = parseYmd(f.day);
    title = sameDay(day, today) ? 'Add to today' : 'Add event';
    placeholder = "What's happening?";
    const dayLabel = sameDay(day, today) ? 'Today' : sameDay(day, addDays(today, 1)) ? 'Tomorrow' : `${DAY_SHORT[wd(day)]}, ${MONTHS[day.getMonth()].slice(0, 3)} ${day.getDate()}`;
    groups = (
      <>
        <Stepper label="Day" icons="chev" value={dayLabel} onMinus={() => upd({ day: ymd(addDays(day, -1)) })} onPlus={() => upd({ day: ymd(addDays(day, 1)) })} />
        <Stepper label="Starts" value={`${fmtH(f.start)} – ${fmtH(f.start + f.dur)}`} onMinus={() => upd({ start: Math.max(6, f.start - 0.5) })} onPlus={() => upd({ start: Math.min(23, f.start + 0.5) })} />
        <Group label="Who" options={[...who2('who', f.who), { label: 'Together', on: f.who === 'both', pick: () => upd({ who: 'both' }), color: C.both, fg: FG.both }]} />
        <Group label="Length" options={[0.5, 1, 1.5, 2, 3].map((d) => ({ label: dur(d), on: f.dur === d, pick: () => upd({ dur: d }) }))} />
        {calSource === 'google' && <div className="muted" style={{ fontSize: 13 }}>Saves to Google Calendar.</div>}
        {f.error && <div style={{ color: '#F27BAA', fontSize: 14, fontWeight: 600 }}>{f.error}</div>}
      </>
    );
  } else if (f.type === 'todo') {
    title = 'Add a to-do';
    placeholder = 'What needs doing?';
    groups = <Group label="List" options={[{ label: 'Shared', on: f.owner === 'shared', pick: () => upd({ owner: 'shared' }), color: C.shared, fg: FG.shared }, ...who2('owner', f.owner)]} />;
  } else if (f.type === 'note') {
    title = 'Leave a note';
    placeholder = 'Write a note';
    groups = me === 'both' ? <Group label="From" options={who2('from', f.from)} /> : null;
  } else if (f.type === 'groc') {
    title = 'Add to groceries';
    placeholder = 'Add an item';
  } else if (f.type === 'chore') {
    title = f.id ? 'Edit chore' : 'Add a chore';
    placeholder = 'Chore name';
    groups = (
      <>
        <Group label="Room" options={ROOM_NAMES.map((r) => ({ label: r, on: f.room === r, pick: () => upd({ room: r }), color: ROOMS[r].bg, fg: ROOMS[r].fg }))} />
        <Group label="How often" options={CADENCE_NAMES.map((e) => ({ label: e, on: f.every === e, pick: () => upd({ every: e }) }))} />
        <Group label="Assigned to" options={who2('who', f.who)} />
        <Group label="Rotation" options={[{ label: 'Rotates between you', on: f.rotate, pick: () => upd({ rotate: true }) }, { label: 'Stays with one person', on: !f.rotate, pick: () => upd({ rotate: false }) }]} />
      </>
    );
  }

  return (
    <div className="overlay" onClick={close}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="head" style={{ flex: 1, fontSize: 28 }}>{title}</div>
          <button className="icon-btn" aria-label="Close" onClick={close}><IClose /></button>
        </div>
        <input ref={inputRef} className="field" value={f.text} placeholder={placeholder}
          onChange={(e) => upd({ text: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && save()} />
        {groups}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingTop: 4 }}>
          {f.type === 'chore' && f.id && (
            <button className="pill" style={{ height: 48, fontSize: 15, border: '1px solid var(--line)', background: 'transparent', color: 'var(--text)' }}
              onClick={() => { del('chore', f.id!); close(); }}>Delete</button>
          )}
          <div style={{ flex: 1 }} />
          <button className="pill" style={{ height: 48, fontSize: 15, padding: '0 20px', background: 'var(--chip)', color: 'var(--text)' }} onClick={close}>Cancel</button>
          <button className="pill accent-btn" style={{ height: 48, fontSize: 15, padding: '0 24px', opacity: text && !busy ? 1 : 0.5 }} onClick={save}>
            {busy ? 'Saving…' : f.type === 'chore' && f.id ? 'Save' : f.type === 'note' ? 'Post' : 'Add'}
          </button>
        </div>
      </div>
    </div>
  );
}
