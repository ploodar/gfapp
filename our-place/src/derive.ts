import { useCtx } from './ctx';
import { addDays, dur, fmtT, hoursOf, sameDay, startOfDay } from './dates';
import type { CalEvent, Who } from './types';

/** Events that occur on a given day (timed events starting that day, all-day events covering it). */
export function eventsOn(events: CalEvent[], day: Date) {
  const d0 = startOfDay(day).getTime();
  const d1 = addDays(day, 1).getTime();
  return events
    .filter((e) => (e.allDay ? e.start.getTime() < d1 && e.end.getTime() > d0 : sameDay(e.start, day)))
    .sort((x, y) => (x.allDay === y.allDay ? x.start.getTime() - y.start.getTime() : x.allDay ? -1 : 1));
}

export const evRange = (e: CalEvent) => (e.allDay ? 'All day' : `${fmtT(e.start)} – ${fmtT(e.end)}`);

export function useNext() {
  const { events, now, today, mine, C, FG, N } = useCtx();
  const nowH = hoursOf(now);
  const todayEv = eventsOn(events, today).filter((e) => mine(e.who));
  const timed = todayEv.filter((e) => !e.allDay);
  const nxt = timed.find((e) => e.end > now);
  const av = (wh: Who): { color: string; fg: string; initial: string }[] =>
    wh === 'both' ? [...av('a'), ...av('b')] : [{ color: C[wh], fg: FG[wh], initial: N[wh][0] }];

  if (!nxt) {
    const tomorrow = eventsOn(events, addDays(today, 1)).filter((e) => mine(e.who) && !e.allDay)[0];
    return {
      title: 'Nothing else today', color: '#334155', fg: '#FFFFFF', avatars: [] as ReturnType<typeof av>,
      time: tomorrow ? `Tomorrow starts with ${tomorrow.title} at ${fmtT(tomorrow.start)}` : 'Enjoy the free time',
      eyebrow: now.getHours() >= 17 ? 'Free evening' : 'Free the rest of today',
      eyebrowShort: now.getHours() >= 17 ? 'Free evening' : 'Free the rest of today', pct: 100, fromLabel: '', toLabel: '', todayEv,
    };
  }
  const s = hoursOf(nxt.start);
  const e = sameDay(nxt.end, today) ? hoursOf(nxt.end) : 24;
  const live = nxt.start <= now;
  const prevEnd = Math.max(
    ...timed.filter((x) => x.end <= nxt.start).map((x) => hoursOf(x.end)),
    Math.min(nowH, s - 1),
  );
  return {
    title: nxt.title, color: C[nxt.who], fg: FG[nxt.who], avatars: av(nxt.who),
    time: `${fmtT(nxt.start)} – ${fmtT(nxt.end)} · ${N[nxt.who]}`,
    eyebrow: live ? `Happening now · ${dur(e - nowH)} left` : `Up next · in ${dur(s - nowH)}`,
    eyebrowShort: live ? `Now · ${dur(e - nowH)} left` : `${fmtT(nxt.start)} · in ${dur(s - nowH)}`,
    pct: live ? Math.round(((nowH - s) / Math.max(0.01, e - s)) * 100) : Math.round(Math.min(1, Math.max(0, (nowH - prevEnd) / Math.max(0.01, s - prevEnd))) * 100),
    fromLabel: live ? fmtT(nxt.start) : 'Now',
    toLabel: live ? fmtT(nxt.end) : fmtT(nxt.start),
    todayEv,
  };
}
