// Shapes, addresses and words shared by the server and the browser. See shared/API.md.

export type Size = { size: number; made: number; unsold: number };

/** What the live connection sends. `unsold` has one number per size, smallest size first. */
export type Stock = { version: number; unsold: number[]; here: number };

export const dropPath = (slug: string) => `/drops/${slug}`;
export const recordPath = (slug: string) => `/drops/${slug}/record`;
export const pairPath = (slug: string, pair: number) => `/drops/${slug}/pairs/${pair}`;

const number = new Intl.NumberFormat("en-US");

export const pairsText = (n: number) => (n === 1 ? "1 pair" : `${n} pairs`);
export const peopleText = (n: number) => (n === 1 ? "1 person here" : `${number.format(n)} people here`);
