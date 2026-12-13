import { useCtx } from '../ctx';
import { addDays, addMonths, DAY_LONG, DAY_SHORT, fmtT, MONTHS, parseYmd, sameDay, startOfWeek, wd, ymd } from '../dates';
import { eventsOn } from '../derive';
import { IChevL, IChevR, IPlus } from '../icons';
import type { CalRange, Who } from '../types';
import { FilterPill, Seg } from '../ui';

export function CalendarScreen() {
  const c = useCtx();
  const { ui, setUI, events, today, mine, C, FG, N, solo, me, isPhone, isNarrow, calSource, calStatus, now } = c;
  const range = ui.calRange;
  const anchor = parseYmd(ui.calAnchor);
  const shown = events.filter((e) => ui.calShow[e.who] && mine(e.who));

  const weekStart = startOfWeek(anchor);
  const days = range === 'day' ? [anchor] : Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const isThisWeek = sameDay(weekStart, startOfWeek(today));
  const isThisMonth = anchor.getMonth() === today.getMonth() && anchor.getFullYear() === today.getFullYear();

  const title =
    range === 'day'
      ? sameDay(anchor, today) ? 'Today' : DAY_LONG[wd(anchor)]
      : range === 'week'
        ? isThisWeek ? 'This week' : `Week of ${MONTHS[weekStart.getMonth()].slice(0, 3)} ${weekStart.getDate()}`
        : MONTHS[anchor.getMonth()];
  const weekEnd = addDays(weekStart, 6);
  const eyebrow =
    range === 'day'
      ? `${DAY_LONG[wd(anchor)]}, ${MONTHS[anchor.getMonth()]} ${anchor.getDate()}`
      : range === 'week'
        ? `${MONTHS[weekStart.getMonth()]} ${weekStart.getDate()} – ${weekEnd.getMonth() !== weekStart.getMonth() ? MONTHS[weekEnd.getMonth()] + ' ' : ''}${weekEnd.getDate()}`
        : String(anchor.getFullYear());
  const sourceLabel =
    calSource === 'local' ? 'Demo calendar · connect Google in Settings' : calStatus === 'auth' ? 'Google sign-in needed (Settings)' : calStatus === 'error' ? 'Google Calendar unavailable' : 'Synced from Google Calendar';

  const step = (dir: number) => {
    const next = range === 'day' ? addDays(anchor, dir) : range === 'week' ? addDays(anchor, 7 * dir) : addMonths(anchor, dir);
    setUI({ calAnchor: ymd(next) });
  };
  const atToday = range === 'day' ? sameDay(anchor, today) : range === 'week' ? isThisWeek : isThisMonth;

  /* month grid */
  const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const gridStart = startOfWeek(first);
  const daysInMonth = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0).getDate();
  const weeks = Math.ceil((wd(first) + daysInMonth) / 7);
  const cells = Array.from({ length: weeks * 7 }, (_, k) => addDays(gridStart, k));

  return (
    <div className="screen" style={{ gap: 20, height: range === 'month' || (range === 'week' && !isNarrow) ? '100%' : 'auto', boxSizing: 'border-box' }}>
      <div className="titlebar">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="eyebrow">{eyebrow} · {sourceLabel}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px 16px', flexWrap: 'wrap' }}>
            <div className="h1">{title}</div>
            <div style={{ display: 'flex', gap: 4 }}>
              <button className="icon-btn" aria-label="Previous" onClick={() => step(-1)}><IChevL /></button>
              <button className="icon-btn" aria-label="Next" onClick={() => step(1)}><IChevR /></button>
              {!atToday && <button className="pill" style={{ background: 'var(--chip)', color: 'var(--text)' }} onClick={() => setUI({ calAnchor: ymd(today) })}>Today</button>}
            </div>
            <Seg<CalRange> items={[['day', 'Day'], ['week', 'Week'], ['month', 'Month']]} value={range} onPick={(k) => setUI({ calRange: k })} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {((solo ? [me, 'both'] : ['a', 'b', 'both']) as Who[]).map((k) => (
            <FilterPill key={k} on={ui.calShow[k]} dot={C[k]} label={N[k]} onClick={() => setUI((u) => ({ calShow: { ...u.calShow, [k]: !u.calShow[k] } }))} />
          ))}
          <button className="pill accent-btn" onClick={() => c.openSheet('event', range === 'day' ? ui.calAnchor : undefined)}><IPlus size={18} />Event</button>
        </div>
      </div>

      {range === 'month' ? (
        <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,minmax(0,1fr))', gap: 6 }}>
            {DAY_SHORT.map((l) => (
              <div key={l} className="muted" style={{ padding: '0 8px', fontSize: 12, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' }}>{isPhone ? l[0] : l}</div>
            ))}
          </div>
          <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: 'repeat(7,minmax(0,1fr))', gridTemplateRows: `repeat(${weeks},minmax(${isPhone ? 64 : 0}px,1fr))`, gap: 6 }}>
            {cells.map((d) => {
              const inM = d.getMonth() === anchor.getMonth();
              const isT = sameDay(d, today);
              const ev = eventsOn(shown, d);
              return (
                <button key={ymd(d)} className="month-cell" onClick={() => inM && setUI({ calRange: 'day', calAnchor: ymd(d) })}
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch', gap: 4, padding: isPhone ? 4 : 8, minHeight: 0, minWidth: 0, overflow: 'hidden', border: `1px solid ${isT ? 'var(--accent)' : 'transparent'}`, borderRadius: 10, background: inM ? 'var(--card)' : 'transparent', color: 'var(--text)', textAlign: 'left', cursor: 'pointer' }}>
                  <div style={{ width: 30, height: 30, flex: 'none', borderRadius: '50%', background: isT ? 'var(--accent)' : 'transparent', color: isT ? 'var(--accent-fg)' : 'var(--text)', opacity: inM ? 1 : 0.4, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 600 }}>{d.getDate()}</div>
                  {!isPhone ? (
                    <>
                      {ev.slice(0, 2).map((e) => (
                        <div key={e.id} style={{ flex: 'none', padding: '3px 8px', borderRadius: 6, background: C[e.who], color: FG[e.who], fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{e.title}</div>
                      ))}
                      {ev.length > 2 && <div className="muted" style={{ fontSize: 12, padding: '0 4px' }}>+{ev.length - 2} more</div>}
                    </>
                  ) : (
                    <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap', padding: '0 2px' }}>
                      {ev.map((e) => <span key={e.id} style={{ width: 6, height: 6, borderRadius: '50%', background: C[e.who] }} />)}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: range === 'day' || isPhone ? 'minmax(0,1fr)' : isNarrow ? 'repeat(auto-fill,minmax(200px,1fr))' : 'repeat(7,minmax(0,1fr))', gap: 10, alignContent: 'stretch', flex: 1, minHeight: 0, overflow: 'auto' }}>
          {days.map((d) => {
            const isT = sameDay(d, today);
            const ev = eventsOn(shown, d);
            return (
              <div key={ymd(d)} style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '14px 10px', borderRadius: 12, background: isT ? 'rgba(35,92,243,0.10)' : 'var(--card)', border: `1px solid ${isT ? 'var(--accent)' : 'transparent'}`, minHeight: range === 'week' && !isPhone ? 240 : 0 }}>
                <button className="btn" onClick={() => setUI({ calRange: 'day', calAnchor: ymd(d) })} style={{ display: 'flex', alignItems: 'baseline', gap: 8, padding: '0 4px 6px', textAlign: 'left' }}>
                  <div className="head" style={{ fontSize: 32, lineHeight: 1, color: isT ? 'var(--accent)' : 'var(--text)' }}>{d.getDate()}</div>
                  <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: isT ? 'var(--text)' : 'var(--muted)' }}>{isPhone || range === 'day' ? DAY_LONG[wd(d)] : DAY_SHORT[wd(d)]}</div>
                </button>
                {ev.length === 0 && <div className="muted" style={{ padding: 4, fontSize: 14 }}>Free</div>}
                {ev.map((e) => (
                  <div key={e.id} style={{ display: 'flex', flexDirection: 'column', gap: 3, padding: '10px 12px', borderRadius: 10, background: C[e.who], color: FG[e.who], opacity: !e.allDay && e.end <= now ? 0.45 : 1 }}>
                    <div style={{ fontSize: 12, fontWeight: 600 }}>{e.allDay ? 'All day' : range === 'day' ? `${fmtT(e.start)} – ${fmtT(e.end)}` : fmtT(e.start)}</div>
                    <div style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.2 }}>{e.title}</div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
