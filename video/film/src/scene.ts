/** Which scene a picture belongs to, so that it can ask when a word is said. */
import { createContext, useContext } from 'react';

export type Word = [text: string, at: number];
export type Token = [text: string, color: string];
/** `n` is the line of the file, `on` a long line that goes on, and `fresh` a line that this step adds. */
export type Row = { n: number; on?: 1; fresh?: 1; t: Token[] };
export type SceneSpec = { n: number; kind: string; at: number; end: number; to: number; words: Word[] };
export type Caption = { at: number; to: number; t: Word[] };
export type Spec = {
  id: string; slug: string; title: string; module: string; side: 'blood' | 'next' | null;
  total: number; scenes: SceneSpec[]; captions: Caption[]; files: Record<string, Row[]>; tree: string[]; fresh: string[];
};
export const SpecContext = createContext<Spec | null>(null);
export const SceneContext = createContext<SceneSpec | null>(null);

const plain = (word: string) => word.toLowerCase().replace(/[^a-z0-9'-]/g, '');
/** A word, its second time as ['word', 2], or a number of seconds after the scene began. */
export type Cue = string | readonly [string, number] | number;

/** The moment a word is said, a little early. It throws when the scene doesn't say it, so picture and voice can't drift apart. */
export function cue(scene: SceneSpec, when: Cue): number {
  if (typeof when === 'number') return scene.at + when;
  const [word, which] = typeof when === 'string' ? [when, 1] : when;
  const found = scene.words.filter(([each]) => plain(each) === plain(word))[which - 1];
  if (!found) throw new Error(`Scene ${scene.n} does not say "${word}" ${which} time(s): ${scene.words.map(([w]) => w).join(' ').slice(0, 300)}`);
  return found[1] - 0.1;
}
export function useScene() {
  const scene = useContext(SceneContext);
  if (!scene) throw new Error('This picture is not in a scene.');
  return { scene, said: (when: Cue) => cue(scene, when), at: scene.at, end: scene.end, to: scene.to };
}
export function useSpec() {
  const spec = useContext(SpecContext);
  if (!spec) throw new Error('This picture is not in a chapter.');
  return spec;
}
