import { useEffect, useState } from 'react';

export type WxIcon = 'sun' | 'cloud-sun' | 'cloud' | 'rain' | 'snow' | 'fog' | 'storm';
export interface Weather {
  temp: string;
  desc: string;
  icon: WxIcon;
}

// WMO weather codes -> label + icon
const CODES: [number[], string, WxIcon][] = [
  [[0], 'Clear', 'sun'],
  [[1], 'Mostly clear', 'sun'],
  [[2], 'Partly cloudy', 'cloud-sun'],
  [[3], 'Overcast', 'cloud'],
  [[45, 48], 'Fog', 'fog'],
  [[51, 53, 55, 56, 57], 'Drizzle', 'rain'],
  [[61, 63, 65, 66, 67, 80, 81, 82], 'Rain', 'rain'],
  [[71, 73, 75, 77, 85, 86], 'Snow', 'snow'],
  [[95, 96, 99], 'Thunderstorms', 'storm'],
];

/** Open-Meteo: free, no API key. Refreshes every 30 minutes. */
export function useWeather(lat: number, lon: number): Weather | null {
  const [w, setW] = useState<Weather | null>(null);
  useEffect(() => {
    let alive = true;
    const load = () => {
      const q = new URLSearchParams({
        latitude: String(lat),
        longitude: String(lon),
        current: 'temperature_2m,weather_code',
        daily: 'temperature_2m_max,temperature_2m_min',
        temperature_unit: 'fahrenheit',
        timezone: 'auto',
        forecast_days: '1',
      });
      fetch(`https://api.open-meteo.com/v1/forecast?${q}`)
        .then((r) => r.json())
        .then((j) => {
          if (!alive || !j.current) return;
          const code = j.current.weather_code as number;
          const [, label, icon] = CODES.find(([cs]) => cs.includes(code)) || [[], 'Weather', 'cloud-sun'];
          const hi = Math.round(j.daily.temperature_2m_max[0]);
          const lo = Math.round(j.daily.temperature_2m_min[0]);
          setW({ temp: `${Math.round(j.current.temperature_2m)}°`, desc: `${label} · H ${hi}° L ${lo}°`, icon });
        })
        .catch(() => {});
    };
    load();
    const id = setInterval(load, 30 * 60 * 1000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [lat, lon]);
  return w;
}
