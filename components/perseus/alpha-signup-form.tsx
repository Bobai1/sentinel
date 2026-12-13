"use client";

import { useEffect, useId, useRef, useState } from "react";
import { validateAlpha, type AlphaErrors, type AlphaFields } from "@/lib/perseus/alpha";

const empty: AlphaFields = { email: "", name: "", company: "" };

export function AlphaSignupForm() {
  const [values, setValues] = useState<AlphaFields>(empty);
  const [errors, setErrors] = useState<AlphaErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const statusRef = useRef<HTMLParagraphElement>(null);
  const baseId = useId();

  useEffect(() => {
    if (status === "sent" || status === "failed") statusRef.current?.focus();
  }, [status]);

  function update<K extends keyof AlphaFields>(key: K, value: AlphaFields[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors = validateAlpha(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setStatus("sending");
    try {
      const response = await fetch("/api/alpha", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          email: values.email.trim(),
          name: values.name.trim(),
          company: values.company.trim(),
        }),
      });
      if (!response.ok) {
        setStatus("failed");
        return;
      }
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  }

  if (status === "sent") {
    return (
      <p ref={statusRef} tabIndex={-1} role="status" className="text-sm font-semibold text-text outline-none">
        You&apos;re on the list — check your inbox for a confirmation.
      </p>
    );
  }

  return (
    <form className="space-y-3" onSubmit={onSubmit} noValidate>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="sr-only" htmlFor={`${baseId}-email`}>
            Email
          </label>
          <input
            id={`${baseId}-email`}
            className="field"
            type="email"
            placeholder="you@company.com"
            autoComplete="email"
            value={values.email}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? `${baseId}-email-error` : undefined}
            onChange={(event) => update("email", event.target.value)}
          />
          {errors.email ? (
            <p id={`${baseId}-email-error`} className="mt-1 text-xs text-signal">
              {errors.email}
            </p>
          ) : null}
        </div>
        <div>
          <label className="sr-only" htmlFor={`${baseId}-company`}>
            Company (optional)
          </label>
          <input
            id={`${baseId}-company`}
            className="field"
            type="text"
            placeholder="Company (optional)"
            autoComplete="organization"
            value={values.company}
            onChange={(event) => update("company", event.target.value)}
          />
        </div>
      </div>
      <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={status === "sending"}>
        {status === "sending" ? "Joining..." : "Request alpha access"}
      </button>
      {status === "failed" ? (
        <p ref={statusRef} tabIndex={-1} role="alert" className="text-sm text-signal outline-none">
          That didn&apos;t go through — try again in a moment, or email security@perseus.ltd.
        </p>
      ) : null}
    </form>
  );
}
