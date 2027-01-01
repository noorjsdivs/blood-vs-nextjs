/** Two windows of the same store next to each other, recorded at the same moment. */
import { Ground, type GroundName } from './stage';
import { Play, type Look } from './Take';
import type { Cue } from './scene';
import { display } from './kit';
import { glide, useSeconds } from './motion';
import { useScene } from './scene';
import { color } from './theme';

export function Pair({ name, beats, ground, labels = ['You', 'Somebody else'], look, looks }: { name: string; beats: (readonly [Cue, string | number])[]; ground: GroundName; labels?: [string, string]; look?: Cue; looks?: Look[] }) {
  const now = useSeconds(), { said } = useScene(), on = look === undefined ? 0 : glide(now, said(look), 0.5);
  return (
    <>
      <Ground name={ground} />
      {(['left', 'right'] as const).map((side, k) => <div key={side}>
        <div style={{ position: 'absolute', left: k ? 980 : 60, width: 880, top: 22, textAlign: 'center', ...display, fontSize: 44, color: k && on > 0.5 ? color.lime : color.text }}>{labels[k]}</div>
        <Play bare ground={ground} name={`${name}-${side}`} beats={beats} looks={looks} view={{ x: k ? 980 : 60, y: 88, width: 880, height: 825 }} />
      </div>)}
    </>
  );
}
