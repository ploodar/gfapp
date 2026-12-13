export type Person = 'a' | 'b';
export type Who = Person | 'both';
export type Owner = Person | 'shared';
export type Room = 'Kitchen' | 'Living room' | 'Bathroom' | 'Bedroom' | 'Laundry';
export type Cadence = 'Daily' | 'Every 3 days' | 'Twice a week' | 'Weekly' | 'Every 2 weeks';
export type ColorName = 'blue' | 'pink' | 'purple';
export type Screen = 'home' | 'cal' | 'todos' | 'chores' | 'groc';
export type CalRange = 'day' | 'week' | 'month';

export interface Todo {
  id: string;
  owner: Owner;
  text: string;
  due?: string; // YYYY-MM-DD
  done: boolean;
  createdAt: number;
}

export interface Chore {
  id: string;
  name: string;
  room: Room;
  every: Cadence;
  who: Person;
  rotate: boolean;
  nextDue: string; // YYYY-MM-DD
  createdAt: number;
}

export interface ChoreLog {
  id: string;
  choreId: string;
  by: Person;
  at: number;
}

export interface Grocery {
  id: string;
  text: string;
  by: Who;
  done: boolean;
  createdAt: number;
}

export interface Note {
  id: string;
  from: Person;
  text: string;
  createdAt: number;
}

/** Events created in the app when Google Calendar isn't connected (or for demo). */
export interface LocalEvent {
  id: string;
  title: string;
  who: Who;
  start: number; // epoch ms
  end: number;
  createdAt: number;
}

export interface Settings {
  id: 'settings';
  nameA: string;
  nameB: string;
  colorA: ColorName;
  colorB: ColorName;
  calA: string; // Google calendar IDs
  calB: string;
  calBoth: string;
  lat: number;
  lon: number;
}

export interface CalEvent {
  id: string;
  title: string;
  who: Who;
  start: Date;
  end: Date;
  allDay: boolean;
  source: 'google' | 'local';
}

export interface Collections {
  todo: Todo[];
  chore: Chore[];
  chorelog: ChoreLog[];
  grocery: Grocery[];
  note: Note[];
  event: LocalEvent[];
  settings: Settings[];
}
export type Kind = keyof Collections;
