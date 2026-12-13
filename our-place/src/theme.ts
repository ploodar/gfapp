import type { Cadence, ColorName, Room, Screen } from './types';

export const PAL: Record<ColorName, { c: string; fg: string; dark: string; mid: string; light: string }> = {
  blue: { c: '#235CF3', fg: '#FFFFFF', dark: '#021340', mid: '#092264', light: '#E3EFFF' },
  pink: { c: '#F27BAA', fg: '#3D0A26', dark: '#3D0A26', mid: '#7A1F4F', light: '#FCE4EF' },
  purple: { c: '#A46FEF', fg: '#1C0042', dark: '#1C0042', mid: '#461F7A', light: '#F3ECFC' },
};

export const GREEN = '#0FCF52';
export const GREEN_FG = '#002804';
export const CANARY = '#F0FFB1';

export const ROOMS: Record<Room, { bg: string; fg: string }> = {
  Kitchen: { bg: '#235CF3', fg: '#FFFFFF' },
  'Living room': { bg: '#A46FEF', fg: '#1C0042' },
  Bathroom: { bg: '#0FCF52', fg: '#002804' },
  Bedroom: { bg: '#F27BAA', fg: '#3D0A26' },
  Laundry: { bg: '#F0FFB1', fg: '#101014' },
};
export const ROOM_NAMES = Object.keys(ROOMS) as Room[];

export const CADENCE: Record<Cadence, number> = {
  Daily: 1,
  'Every 3 days': 3,
  'Twice a week': 3,
  Weekly: 7,
  'Every 2 weeks': 14,
};
export const CADENCE_NAMES = Object.keys(CADENCE) as Cadence[];

export const THEMES = {
  dark: {
    bg: '#101014', panel: '#1F1F24', card: 'rgba(255,255,255,0.05)', cardH: 'rgba(255,255,255,0.10)',
    chip: 'rgba(255,255,255,0.08)', text: '#FFFFFF', muted: '#94A3B8', line: 'rgba(255,255,255,0.08)',
    invBg: '#FFFFFF', invFg: '#101014', eyebrow: '#E3EFFF',
  },
  light: {
    bg: '#E2E8F0', panel: '#FFFFFF', card: '#F1F5F9', cardH: '#E2E8F0',
    chip: 'rgba(16,16,20,0.06)', text: '#101014', muted: '#64748B', line: 'rgba(16,16,20,0.08)',
    invBg: '#101014', invFg: '#FFFFFF', eyebrow: '#235CF3',
  },
} as const;

export const TINTS: Record<'dark' | 'light', Record<Screen, string>> = {
  dark: { home: '#092264', cal: '#021340', todos: '#045419', chores: '#461F7A', groc: '#045419' },
  light: { home: '#E3EFFF', cal: '#F3F8FF', todos: '#E4F8E1', chores: '#F3ECFC', groc: '#F0FDEF' },
};
