"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

type ServiceOption = { value: string; label: string };

type Fields = {
  name: string;
  email: string;
  company: string;
  serviceInterest: string;
  message: string;
};

type Errors = Partial<Record<keyof Fields, string>>;

const empty: Fields = {
  name: "",
  email: "",
  company: "",
  serviceInterest: "",
  message: "",
};

function validate(values: Fields): Errors {
  const errors: Errors = {};
  if (values.name.trim().length < 2) errors.name = "Name must be at least 2 characters";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Invalid email address";
  }
  if (values.company.trim().length < 2) {
    errors.company = "Company name must be at least 2 characters";
  }
  if (!values.serviceInterest) errors.serviceInterest = "Please select a service";
  if (values.message.trim().length < 10) {
    errors.message = "Message must be at least 10 characters";
  }
  return errors;
}

function serviceLabel(services: ServiceOption[], id: string) {
  return services.find((item) => item.value === id)?.label ?? id;
}

function mailtoFor(values: Fields, services: ServiceOption[], email: string) {
  const label = serviceLabel(services, values.serviceInterest);
  const subject = encodeURIComponent(`Perseus inquiry — ${label}`);
  const body = encodeURIComponent(
    `Name: ${values.name.trim()}\nEmail: ${values.email.trim()}\nCompany: ${values.company.trim()}\nService: ${label}\n\n${values.message.trim()}`,
  );
  return `mailto:${email}?subject=${subject}&body=${body}`;
}

export function ContactForm({
  services: contactServices,
  email,
  securityEmail,
}: {
  services: ServiceOption[];
  email: string;
  securityEmail: string;
}) {
  const params = useSearchParams();
  const requested = params.get("service") ?? "";
  const initialService = contactServices.some((item) => item.value === requested)
    ? requested
    : "";
  const [values, setValues] = useState<Fields>({ ...empty, serviceInterest: initialService });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [mailto, setMailto] = useState("");
  const [failure, setFailure] = useState("");
  const statusRef = useRef<HTMLHeadingElement>(null);
  const baseId = useId();

  useEffect(() => {
    if (status === "sent" || status === "failed") statusRef.current?.focus();
  }, [status]);

  function update<K extends keyof Fields>(key: K, value: Fields[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors = validate(values);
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
    setMailto(mailtoFor(values, contactServices, email));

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
      const looksLikeHtml =
        contentType.includes("text/html") || text.trimStart().startsWith("<!");
      if (!response.ok || looksLikeHtml) {
        let message = "The form could not be delivered.";
        if (!looksLikeHtml) {
          try {
            const data = JSON.parse(text) as { error?: string };
            if (data.error) message = data.error;
          } catch {
            message = "The form could not be delivered.";
          }
        }
        setFailure(message);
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
          Thank you for reaching out. We'll get back to you within 24 hours to discuss your
          project.
        </p>
        <button type="button" className="btn btn-ghost mt-8" onClick={() => setStatus("idle")}>
          Send Another Message
        </button>
      </div>
    );
  }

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
            {contactServices.slice(0, 4).map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </optgroup>
          <optgroup label="Also offered">
            {contactServices.slice(4, -1).map((item) => (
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
          <p className="mt-1 text-sm text-muted">{failure}</p>
          <p className="mt-1 text-sm text-muted">
            Email us directly and your message will be waiting in the draft.
          </p>
          <a className="text-link mt-2 inline-block text-sm font-semibold" href={mailto}>
            Email {email}
          </a>
        </div>
      ) : (
        <p className="text-sm text-faint">
          Prefer email? Write to{" "}
          <a className="text-link" href={`mailto:${email}`}>
            {email}
          </a>
          . Vulnerability reports go to{" "}
          <a className="text-link" href={`mailto:${securityEmail}`}>
            {securityEmail}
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
