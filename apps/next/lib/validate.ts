// Rules for a new poll. The browser and the server run this same code.
import { countChars } from "./tally";

export const MIN_OPTIONS = 2;
export const MAX_OPTIONS = 6;
const MAX_QUESTION = 140;
const MAX_LABEL = 60;

export type NewPoll = { question: string; options: string[] };
/** `field` is "question", "options" or "options.N". */
export type FieldError = { field: string; message: string };

export const trim = (s: string) => s.replace(/^[ \t\r\n]+|[ \t\r\n]+$/g, "");

/** All problems, in form order. Empty means the poll can be saved. */
export function validate(poll: NewPoll): FieldError[] {
  const errors: FieldError[] = [];
  const question = trim(poll.question);
  if (!question) errors.push({ field: "question", message: "Write a question." });
  else if (countChars(question) > MAX_QUESTION)
    errors.push({ field: "question", message: `Keep the question to ${MAX_QUESTION} characters or fewer.` });

  const seen: string[] = [];
  poll.options.forEach((raw, i) => {
    const label = trim(raw);
    if (!label) return;
    const key = label.replace(/[A-Z]/g, (c) => c.toLowerCase());
    if (countChars(label) > MAX_LABEL)
      errors.push({ field: `options.${i}`, message: `Keep this option to ${MAX_LABEL} characters or fewer.` });
    else if (seen.includes(key)) errors.push({ field: `options.${i}`, message: "This option is already in the list." });
    seen.push(key);
  });
  if (seen.length < MIN_OPTIONS) errors.push({ field: "options", message: `Add at least ${MIN_OPTIONS} options.` });
  else if (seen.length > MAX_OPTIONS) errors.push({ field: "options", message: `Use ${MAX_OPTIONS} options or fewer.` });
  return errors;
}

/** Trimmed text with blank rows removed, ready to save. */
export const clean = (poll: NewPoll): NewPoll => ({
  question: trim(poll.question),
  options: poll.options.map(trim).filter(Boolean),
});
