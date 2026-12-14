"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { SafeBadge } from "@/components/perseus/app-head";

export function LoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [next, setNext] = useState("/sentinel/live");

  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get("next");
    if (value?.startsWith("/sentinel/")) setNext(value);
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/sentinel-login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!response.ok) {
        setError("That password is not correct.");
        return;
      }
      router.push(next);
      router.refresh();
    } catch {
      setError("Could not sign in. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login-card pn reveal">
      <div className="pn-head">
        <div>
          <h2>Sign in to Sentinel</h2>
          <p>This console holds client watchlists and leads. Enter the access password.</p>
        </div>
      </div>
      <form onSubmit={submit} className="fm" style={{ borderBottom: 0 }}>
        <label className="fld">
          <span>Access password</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Password"
            autoComplete="current-password"
            autoFocus
          />
        </label>
        {error ? <p className="banner err" role="alert">{error}</p> : null}
        <button type="submit" disabled={busy} className="btn light">
          {busy ? "Signing in…" : "Sign in"}
        </button>
        <SafeBadge />
        <p className="note">
          No password yet? <Link href="/contact?service=sentinel" style={{ color: "var(--blue-soft)" }}>Request access</Link>.
        </p>
      </form>
    </div>
  );
}
