import { createContext, useContext } from 'react';

/** Seconds since the start of the chapter that is drawn. `page.tsx` sets it for every picture. */
export const Clock = createContext(0);
export const useSeconds = () => useContext(Clock);

export const clamp = (value: number) => Math.min(1, Math.max(0, value));
export const mix = (progress: number, from: number, to: number) => from + (to - from) * progress;

/** 0 before `at`, 1 once `seconds` have passed. Starts fast and lands softly. */
export const arrive = (now: number, at: number, seconds = 0.8) => {
  const x = clamp((now - at) / seconds);
  return x === 1 ? 1 : 1 - 2 ** (-10 * x);
};
/** 0 to 1, slow at both ends. For the camera and everything that travels. */
export const glide = (now: number, from: number, seconds: number) => {
  const x = clamp((now - from) / seconds);
  return x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
};
/** There from `from` until `to`. It comes and goes slowly. */
export const during = (now: number, from: number, to: number, seconds = 0.6) =>
  glide(now, from, seconds) * (1 - glide(now, to - seconds, seconds));
