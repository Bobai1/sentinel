"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { contactServices } from "@/lib/perseus/content";
import { mailtoFor, validateContact, type ContactErrors, type ContactFields } from "@/lib/perseus/contact";
import { SITE } from "@/lib/perseus/site";

const empty: ContactFields = {
  name: "",
  email: "",
  company: "",
  serviceInterest: "",
  message: "",
};

const securityIds = new Set(["smart-contract-audits", "security-reviews", "incident-response", "monitoring"]);

export function ContactForm() {
  const params = useSearchParams();
  const requested = params.get("service") ?? "";
  const initialService = contactServices.some((item) => item.value === requested) ? requested : "";
  const [values, setValues] = useState<ContactFields>({ ...empty, serviceInterest: initialService });
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [mailto, setMailto] = useState("");
  const statusRef = useRef<HTMLHeadingElement>(null);
  const baseId = useId();

  useEffect(() => {
    if (status === "sent" || status === "failed") statusRef.current?.focus();
  }, [status]);

  function update<K extends keyof ContactFields>(key: K, value: ContactFields[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors = validateContact(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const payload = {
      name: values.name.trim(),
      email: values.email.trim(),
      company: values.company.trim(),
      serviceInterest: values.serviceInterest,
      message: values.message.trim(),
    };
    setStatus("sending");
    setMailto(mailtoFor(values));

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });
      const text = await response.text();
      const contentType = response.headers.get("content-type") ?? "";
      const looksLikeHtml = contentType.includes("text/html") || text.trimStart().startsWith("<!");
      if (!response.ok || looksLikeHtml) {
        setStatus("failed");
        return;
      }
      setStatus("sent");
      setValues({ ...empty, serviceInterest: values.serviceInterest });
      setErrors({});
    } catch {
      setStatus("failed");
    }
  }

  if (status === "sent") {
    return (
      <div className="panel p-8 sm:p-10" role="status">
        <h2
          ref={statusRef}
          tabIndex={-1}
          className="text-3xl font-semibold tracking-tight outline-none"
        >
          Message Sent Successfully
        </h2>
        <p className="mt-4 text-lg text-muted">
          Thank you for reaching out. We&apos;ll get back to you within 24 hours to discuss your
          project.
        </p>
        <button type="button" className="btn btn-ghost mt-8" onClick={() => setStatus("idle")}>
          Send Another Message
        </button>
      </div>
    );
  }

  const security = contactServices.filter((item) => securityIds.has(item.value));
  const product = contactServices.filter((item) => item.value === "sentinel");
  const additional = contactServices.filter(
    (item) => item.value !== "general" && item.value !== "sentinel" && !securityIds.has(item.value),
  );

  return (
    <form className="panel space-y-5 p-6 sm:p-8" onSubmit={onSubmit} noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          id={`${baseId}-name`}
          label="Name"
          error={errors.name}
          value={values.name}
          autoComplete="name"
          placeholder="John Doe"
          onChange={(value) => update("name", value)}
        />
        <Field
          id={`${baseId}-email`}
          label="Email"
          type="email"
          error={errors.email}
          value={values.email}
          autoComplete="email"
          placeholder="john@example.com"
          onChange={(value) => update("email", value)}
        />
      </div>
      <Field
        id={`${baseId}-company`}
        label="Company"
        error={errors.company}
        value={values.company}
        autoComplete="organization"
        placeholder="Your Company"
        onChange={(value) => update("company", value)}
      />
      <div>
        <label className="mb-2 block text-sm font-semibold" htmlFor={`${baseId}-service`}>
          Service Interest
        </label>
        <select
          id={`${baseId}-service`}
          className="field"
          value={values.serviceInterest}
          aria-invalid={Boolean(errors.serviceInterest)}
          aria-describedby={errors.serviceInterest ? `${baseId}-service-error` : undefined}
          onChange={(event) => update("serviceInterest", event.target.value)}
        >
          <option value="">Select a service</option>
          <optgroup label="Security">
            {security.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </optgroup>
          <optgroup label="Product">
            {product.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </optgroup>
          <optgroup label="Also offered">
            {additional.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </optgroup>
          <option value="general">General Inquiry</option>
        </select>
        {errors.serviceInterest ? (
          <p id={`${baseId}-service-error`} className="mt-2 text-sm text-signal">
            {errors.serviceInterest}
          </p>
        ) : null}
      </div>
      <div>
        <label className="mb-2 block text-sm font-semibold" htmlFor={`${baseId}-message`}>
          Project Description
        </label>
        <textarea
          id={`${baseId}-message`}
          className="field min-h-36 resize-y"
          value={values.message}
          placeholder="Tell us about your project, timeline, and any specific requirements..."
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? `${baseId}-message-error` : undefined}
          onChange={(event) => update("message", event.target.value)}
        />
        {errors.message ? (
          <p id={`${baseId}-message-error`} className="mt-2 text-sm text-signal">
            {errors.message}
          </p>
        ) : null}
      </div>
      <button type="submit" className="btn btn-primary w-full" disabled={status === "sending"}>
        {status === "sending" ? "Sending..." : "Send Message"}
      </button>
      {status === "failed" ? (
        <div className="rounded-xl border border-signal/40 bg-inset px-4 py-3" role="alert">
          <h2 ref={statusRef} tabIndex={-1} className="text-base font-semibold outline-none">
            The form could not be delivered
          </h2>
          <p className="mt-1 text-sm text-muted">
            Email us directly and your message will be waiting in the draft.
          </p>
          <a className="text-link mt-2 inline-block text-sm font-semibold" href={mailto}>
            Email {SITE.email}
          </a>
        </div>
      ) : (
        <p className="text-sm text-faint">
          Prefer email? Write to{" "}
          <a className="text-link" href={`mailto:${SITE.email}`}>
            {SITE.email}
          </a>
          . Vulnerability reports go to{" "}
          <a className="text-link" href={`mailto:${SITE.securityEmail}`}>
            {SITE.securityEmail}
          </a>
          .
        </p>
      )}
    </form>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  error,
  type = "text",
  autoComplete,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: string;
  autoComplete: string;
  placeholder: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className="field"
        type={type}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-sm text-signal">
          {error}
        </p>
      ) : null}
    </div>
  );
}
