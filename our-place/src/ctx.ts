import { createContext, useContext } from 'react';
import type { CalEvent, CalRange, Chore, Collections, Owner, Person, Screen, Settings, Who } from './types';

export type SheetState =
  | { type: 'event'; text: string; who: Who; start: number; dur: number; day: string; error?: string }
  | { type: 'todo'; text: string; owner: Owner }
  | { type: 'groc'; text: string }
  | { type: 'note'; text: string; from: Person }
  | { type: 'chore'; id?: string; text: string; room: Chore['room']; every: Chore['every']; who: Person; rotate: boolean }
  | { type: 'settings' }
  | null;

export interface UI {
  screen: Screen;
  me: Who;
  theme: 'dark' | 'light';
  todoTab: string;
  choreFilter: 'due' | 'week' | 'all';
  calRange: CalRange;
  calAnchor: string; // YYYY-MM-DD
  calShow: Record<Who, boolean>;
  todayShow: Record<Who, boolean>;
  noteAuthor: Person;
}

export interface Ctx {
  ui: UI;
  setUI: (p: Partial<UI> | ((u: UI) => Partial<UI>)) => void;
  data: Collections;
  settings: Settings;
  N: Record<Who | 'shared', string>;
  C: Record<Who | 'shared', string>;
  FG: Record<Who | 'shared', string>;
  NOTE_BG: Record<Person, string>;
  solo: boolean;
  me: Who;
  other: Person;
  mine: (w: Who) => boolean;
  now: Date;
  today: Date;
  w: number;
  isPhone: boolean;
  isNarrow: boolean;
  events: CalEvent[];
  calSource: 'google' | 'local';
  calStatus: string;
  refreshCal: () => void;
  sheet: SheetState;
  setSheet: (s: SheetState | ((s: SheetState) => SheetState)) => void;
  openSheet: (type: 'event' | 'todo' | 'groc' | 'chore' | 'note', day?: string) => void;
  editChore: (c: Chore) => void;
  doneChore: (c: Chore) => void;
  choreDays: (c: Chore) => number;
  points: Record<Person, number>;
  streak: Record<Person, number>;
  lastNote: string | null;
  postNote: (text: string, from?: Person) => void;
}

export const CtxReact = createContext<Ctx>(null as unknown as Ctx);
export const useCtx = () => useContext(CtxReact);
