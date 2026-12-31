"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, type ReactNode, useState } from "react";
import { flushSync } from "react-dom";
import { MAX_OPTIONS, MIN_OPTIONS, trim, validate } from "@/lib/validate";

const focus = (id: string) => document.getElementById(id)?.focus();

export function CreateForm() {
  const router = useRouter();
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [tried, setTried] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  // Checked on the first try, then again on every edit.
  const errors = tried ? validate({ question, options }) : [];
  const errorFor = (field: string) => errors.find((e) => e.field === field)?.message;

  function add() {
    flushSync(() => setOptions([...options, ""]));
    focus(`options.${options.length}`);
  }

  function remove(at: number) {
    flushSync(() => setOptions(options.filter((_, i) => i !== at)));
    focus(`options.${Math.max(at - 1, 0)}`);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (saving) return;
    setTried(true);
    setFailed(false);
    const [first] = validate({ question, options });
    if (first) {
      const blank = options.findIndex((o) => !trim(o));
      return focus(first.field === "options" ? `options.${Math.max(blank, 0)}` : first.field);
    }
    setSaving(true);
    try {
      const response = await fetch("/api/polls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, options }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) throw new Error(`status ${response.status}`);
      const { id } = (await response.json()) as { id: number };
      router.push(`/p/${id}`);
    } catch {
      setSaving(false);
      setFailed(true);
    }
  }

  return (
    <div className="flex w-full max-w-prose flex-1 flex-col">
      <form onSubmit={submit} noValidate className="flex flex-1 flex-col gap-8">
        <Field id="question" label="Question" value={question} onChange={setQuestion} error={errorFor("question")} />
        <div className="flex flex-col gap-5">
          {options.map((value, i) => (
            <Field
              key={i}
              id={`options.${i}`}
              label={`Option ${i + 1}`}
              value={value}
              onChange={(text) => setOptions(options.map((o, j) => (j === i ? text : o)))}
              error={errorFor(`options.${i}`)}
            >
              {options.length > MIN_OPTIONS && (
                <button
                  type="button"
                  aria-label={`Remove option ${i + 1}`}
                  onClick={() => remove(i)}
                  className="inline-flex min-h-tap items-center self-start font-medium underline-offset-4 hover:underline"
                >
                  Remove
                </button>
              )}
            </Field>
          ))}
          <ErrorText id="options" message={errorFor("options")} />
          {options.length < MAX_OPTIONS && (
            <button
              type="button"
              onClick={add}
              className="inline-flex min-h-tap items-center justify-center self-start rounded-control border-2 border-text px-5 font-semibold hover:bg-hover"
            >
              Add option
            </button>
          )}
        </div>
        <div className="sticky bottom-0 mt-auto flex flex-col gap-3 bg-page pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          {failed && (
            <p role="alert" className="rounded-control border-2 border-text px-4 py-3 font-medium">
              The poll wasn&apos;t created. Check your connection and try again.
            </p>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-tap items-center justify-center rounded-control bg-lime px-6 text-lg font-semibold text-ink hover:bg-lime-press md:self-start"
          >
            {saving ? "Creating poll" : "Create poll"}
          </button>
        </div>
      </form>
    </div>
  );
}

function ErrorText({ id, message }: { id: string; message: string | undefined }) {
  return message ? (
    <p id={`${id}-error`} className="font-medium">
      {message}
    </p>
  ) : null;
}

type FieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error: string | undefined;
  children?: ReactNode;
};

function Field({ id, label, value, onChange, error, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      <input
        id={id}
        name={id}
        type="text"
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className="min-h-tap w-full min-w-0 rounded-control border-2 border-muted bg-page px-4 text-lg aria-invalid:border-text"
      />
      <ErrorText id={id} message={error} />
      {children}
    </div>
  );
}
