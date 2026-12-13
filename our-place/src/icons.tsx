import type { ReactNode } from 'react';
import type { WxIcon } from './weather';

const S = ({ size = 24, sw = 1.8, children }: { size?: number; sw?: number; children: ReactNode }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {children}
  </svg>
);
type P = { size?: number; sw?: number };

export const IHome = (p: P) => <S {...p}><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" /></S>;
export const ICal = (p: P) => <S {...p}><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></S>;
export const ITodos = (p: P) => <S {...p}><circle cx="12" cy="12" r="8.5" /><path d="M8.5 12.2l2.4 2.4 4.8-5" /></S>;
export const IChores = (p: P) => <S {...p}><path d="M12 3l1.8 4.7 4.7 1.8-4.7 1.8L12 16l-1.8-4.7-4.7-1.8 4.7-1.8z" /><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" /></S>;
export const IGroc = (p: P) => <S {...p}><path d="M4 7h16l-1.5 11a2 2 0 0 1-2 1.7h-9a2 2 0 0 1-2-1.7z" /><path d="M9 7a3 3 0 0 1 6 0" /></S>;
export const ISun = (p: P) => <S size={20} {...p}><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4" /></S>;
export const IMoon = (p: P) => <S size={20} {...p}><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" /></S>;
export const IPlus = (p: P) => <S size={20} sw={2} {...p}><path d="M12 5v14M5 12h14" /></S>;
export const IMinus = (p: P) => <S size={18} sw={2} {...p}><path d="M5 12h14" /></S>;
export const IChevL = (p: P) => <S size={18} sw={2} {...p}><path d="M15 5l-7 7 7 7" /></S>;
export const IChevR = (p: P) => <S size={18} sw={2} {...p}><path d="M9 5l7 7-7 7" /></S>;
export const IPencil = (p: P) => <S size={18} {...p}><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></S>;
export const IClose = (p: P) => <S size={18} sw={2} {...p}><path d="M6 6l12 12M18 6L6 18" /></S>;
export const ICheck = (p: P) => <S size={20} sw={2.6} {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></S>;
export const IGear = (p: P) => (
  <S size={20} {...p}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
  </S>
);
export const IHeart = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
    <path fill="currentColor" d="M12 20.5s-7.5-4.6-9.2-9.3C1.6 7.8 3.9 4.5 7.3 4.5c2 0 3.5 1.1 4.7 2.7 1.2-1.6 2.7-2.7 4.7-2.7 3.4 0 5.7 3.3 4.5 6.7-1.7 4.7-9.2 9.3-9.2 9.3z" />
  </svg>
);

export const IWeather = ({ kind }: { kind: WxIcon }) => {
  const cloud = <path d="M8 19.5h9a3.5 3.5 0 0 0 .4-7A5 5 0 0 0 8 13.5a3 3 0 0 0 0 6z" />;
  return (
    <S size={28} sw={1.5}>
      {kind === 'sun' && (<><circle cx="12" cy="12" r="4" /><path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1 1M17.4 17.4l1 1M5.6 18.4l1-1M17.4 6.6l1-1" /></>)}
      {kind === 'cloud-sun' && (<><path d="M8 4.5v1M3.5 9h1M4.8 5.8l.7.7M11.2 5.8l-.7.7" /><path d="M5.6 11a2.5 2.5 0 1 1 4.6-1.6" />{cloud}</>)}
      {kind === 'cloud' && <path d="M7 18.5h10a4 4 0 0 0 .5-8A5.5 5.5 0 0 0 7 11.5a3.5 3.5 0 0 0 0 7z" />}
      {kind === 'fog' && (<><path d="M7 14.5h10a4 4 0 0 0 .5-8A5.5 5.5 0 0 0 7 7.5a3.5 3.5 0 0 0 0 7z" /><path d="M5 18h14M7 21h10" /></>)}
      {kind === 'rain' && (<><path d="M7 15h10a4 4 0 0 0 .5-8A5.5 5.5 0 0 0 7 8a3.5 3.5 0 0 0 0 7z" /><path d="M9 18l-1 2.5M13 18l-1 2.5M17 18l-1 2.5" /></>)}
      {kind === 'snow' && (<><path d="M7 15h10a4 4 0 0 0 .5-8A5.5 5.5 0 0 0 7 8a3.5 3.5 0 0 0 0 7z" /><path d="M9 18.5v.01M12 20v.01M15 18.5v.01" strokeWidth={2.5} /></>)}
      {kind === 'storm' && (<><path d="M7 15h10a4 4 0 0 0 .5-8A5.5 5.5 0 0 0 7 8a3.5 3.5 0 0 0 0 7z" /><path d="M12.5 15l-2 3.5h3l-2 3.5" /></>)}
    </S>
  );
};
