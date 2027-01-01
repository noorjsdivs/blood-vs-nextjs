/** The real stores in a window: a camera that follows, a sharp mouse, and parts that step forward. */
import { useMemo, type CSSProperties, type ReactNode } from 'react';
import { clamp, during, glide, mix, useSeconds } from './motion';
import { useScene, type Cue } from './scene';
import { accentOf, fill, Ground, type GroundName } from './stage';
import { box as boxOf, picture, player, take, type Box, type Playing, type Skip } from './takes';
import { Mouse } from './kit';
import { color } from './theme';

export const VIEW = { x: 160, y: 24, width: 1600, height: 900 } as const;

export function Pictures({ name, playing }: { name: string; playing: Playing }) {
  const style: CSSProperties = { ...fill, width: '100%', height: '100%' };
  return <>{playing.before !== null && <img alt="" src={picture(name, playing.before)} style={style} />}<img alt="" src={picture(name, playing.picture)} style={{ ...style, opacity: playing.covered }} /></>;
}
/** Where the camera goes: what is in the middle, and how close. */
export type Look = { at: Cue; to?: string | readonly [number, number]; close?: number; seconds?: number };
export type Lift = { from: Cue; to: Cue; box: string | Box; size?: number; parts?: { at: Cue; box: string | Box }[] };
const middle = ([x, y, w, h]: Box) => [x + w / 2, y + h / 2] as const;
const STEP = 0.8;

export function Play({ name, beats, skips = [], looks = [], lifts = [], view = VIEW, ground = 'ink', bare = false, children }: {
  name: string; beats: (readonly [Cue, string | number])[]; skips?: Skip[]; looks?: Look[]; lifts?: Lift[];
  view?: { x: number; y: number; width: number; height: number }; ground?: GroundName; /** Without the ground, to stand next to another one. */ bare?: boolean; children?: ReactNode;
}) {
  const now = useSeconds(), { said, scene } = useScene();
  const play = useMemo(() => player(name, beats.map(([at, key]) => [said(at), key] as const), skips), [name, scene]);
  const playing = play(now), { width, height } = take(name), full = view.width / width;
  let close = 1, x = width / 2, y = height / 2;
  for (const l of looks) {
    const to = l.to === undefined ? [width / 2, height / 2] : typeof l.to === 'string' ? middle(boxOf(name, l.to)) : l.to, g = glide(now, said(l.at), l.seconds ?? 1.1);
    close = mix(g, close, l.close ?? 1); x = mix(g, x, to[0]!); y = mix(g, y, to[1]!);
  }
  const high = view.height / full, [hw, hh] = [width / 2 / close, high / 2 / close];
  const left = Math.min(width - hw, Math.max(hw, x)) - hw, top = Math.min(height - hh, Math.max(hh, y)) - hh, scale = full * close;
  const forward = Math.max(0, ...lifts.map((l) => during(now, said(l.from), said(l.to), STEP)));
  return (
    <>
      {!bare && <Ground name={ground} />}
      <div style={{ position: 'absolute', left: view.x, top: view.y, width: view.width, height: view.height, borderRadius: 20, overflow: 'hidden', background: color.ink, boxShadow: `0 0 0 1.5px ${accentOf(ground)}77, 0 0 70px ${accentOf(ground)}33, 0 40px 100px rgba(0,0,0,.6)` }}>
        <div style={{ ...fill, filter: forward > 0.01 ? `blur(${forward * 6}px)` : undefined }}>
          <div style={{ position: 'absolute', width, height, transformOrigin: '0 0', transform: `scale(${scale}) translate(${-left}px, ${-top}px)` }}><Pictures name={name} playing={playing} /></div>
        </div>
        <Mouse x={(playing.x - left) * scale} y={(playing.y - top) * scale} press={playing.press} shown={(1 - forward) * (playing.x < 0 ? 0 : 1)} />
        <div style={{ ...fill, background: '#000', opacity: forward * 0.55 }} />
      </div>
      {lifts.map((l, k) => {
        const up = during(now, said(l.from), said(l.to), STEP);
        if (up <= 0) return null;
        const b = typeof l.box === 'string' ? boxOf(name, l.box) : l.box, [bx, by, bw, bh] = b, size = l.size ?? Math.min(2.6, 1500 / bw, 740 / bh), s = mix(up, scale, size), [cx, cy] = middle(b);
        const sx = mix(up, view.x + (cx - left) * scale, view.x + view.width / 2), sy = mix(up, view.y + (cy - top) * scale, view.y + view.height / 2), radius = mix(up, 6, 22);
        return (
          <div key={k} style={{ position: 'absolute', left: sx - (bw * s) / 2, top: sy - (bh * s) / 2, width: bw * s, height: bh * s, borderRadius: radius, overflow: 'hidden', opacity: clamp(up * 12), boxShadow: `0 0 0 ${up * 2.5}px ${color.text}, 0 ${up * 50}px ${up * 120}px rgba(0,0,0,${up * 0.6})` }}>
            <div style={{ position: 'absolute', width, height, transformOrigin: '0 0', transform: `scale(${s}) translate(${-bx}px, ${-by}px)` }}><Pictures name={name} playing={playing} /></div>
          </div>
        );
      })}
      {children}
    </>
  );
}

/** One moment of a recording, whole or a piece of it. */
export function Still({ name, frame, box, width, style }: { name: string; frame: string | number; box?: string | Box; width: number; style?: CSSProperties }) {
  const t = take(name), i = typeof frame === 'number' ? frame : t.marks[frame];
  if (i === undefined) throw new Error(`The recording "${name}" has no moment "${frame}"`);
  const pic = t.frames[Math.min(i, t.frames.length - 1)]![0]!, [x, y, w, h] = !box ? [0, 0, t.width, t.height] : typeof box === 'string' ? boxOf(name, box) : box, s = width / w;
  return (
    <div style={{ position: 'relative', width, height: h * s, overflow: 'hidden', borderRadius: 18, background: color.ink, boxShadow: '0 0 0 1.5px rgba(244,245,240,.2), 0 40px 90px rgba(0,0,0,.5)', ...style }}>
      <div style={{ position: 'absolute', width: t.width, height: t.height, transformOrigin: '0 0', transform: `scale(${s}) translate(${-x}px, ${-y}px)` }}><img alt="" src={picture(name, pic)} style={{ width: '100%', height: '100%' }} /></div>
    </div>
  );
}
