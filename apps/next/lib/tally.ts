// Shapes and number rules shared by the server and the browser. See shared/API.md.

export type Tally = {
  id: number;
  version: number;
  closed: boolean;
  total: number;
  options: { id: number; votes: number }[];
};

export type Poll = {
  id: number;
  question: string;
  closed: boolean;
  version: number;
  options: { id: number; label: string; votes: number }[];
  /** Option id of this browser's vote. */
  mine: number | null;
};

const number = new Intl.NumberFormat("en-US");

export const votesText = (n: number) => (n === 1 ? "1 vote" : `${number.format(n)} votes`);

/** Nearest whole percent, halves up. */
export const percent = (votes: number, total: number) =>
  total === 0 ? 0 : Math.floor((200 * votes + total) / (2 * total));

export const countChars = (s: string) => [...s].length;
