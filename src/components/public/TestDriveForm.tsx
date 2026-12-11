"use client";
import Link from "next/link";

import { FormEvent, useMemo, useRef, useState } from "react";
import { getTestDriveFields, validateTestDriveFields } from "@/lib/test-drive-validation";

const hours = [
  ["Monday–Friday", "10:00 AM–6:00 PM"],
  ["Saturday", "10:00 AM–6:00 PM"],
  ["Sunday", "By appointment only"],
];

export function TestDriveForm() {
  const pending = useRef(false);
  const requestId = useRef("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [date, setDate] = useState("");
  const minDate = useMemo(() => new Date().toISOString().split("T")[0], []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const form = new FormData(event.currentTarget);
    const validationError = validateTestDriveFields(getTestDriveFields(form));

    if (validationError) {
      setError(validationError);
      return;
    }

    if (!requestId.current) requestId.current = crypto.randomUUID();
    form.set("requestId", requestId.current);
    pending.current = true; setSubmitting(true);
    setError("");
    try {
    // URL-encoded with each field exactly once; the API rejects anything else.
    const body = new URLSearchParams();
    for (const key of ["requestId", "name", "email", "phone", "vehicle", "date", "time", "notes"]) body.set(key, String(form.get(key) ?? ""));
    const response = await fetch("/api/test-drive", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body,
    });
    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      setError(
        response.status === 429
          ? "Too many requests from this contact. Please try again later."
          : (result.error || "Unable to submit your request right now.") + (result.reference ? ` Reference: ${result.reference}` : ""),
      );
      return;
    }
    setSubmitted(true);
    } catch { setError("The connection was interrupted. Retry to check this same request safely."); }
    finally { pending.current = false; setSubmitting(false); }
  }

  if (submitted) {
    return (
      <section className="form-success" aria-live="polite">
        <p className="eyebrow">Request received</p>
        <h2>We&apos;ll confirm your drive.</h2>
        <p>
          Thanks for reaching out. A SpeedZone team member will contact you to
          confirm availability and your appointment time.
        </p>
        <Link className="button button-primary" href="/inventory">
          Browse inventory
        </Link>
      </section>
    );
  }

  return (
    <form className="test-drive-form" onSubmit={handleSubmit}>
      <div className="form-section-heading">
        <p className="eyebrow">Your details</p>
        <h2>Tell us how to reach you</h2>
        <p className="form-disclaimer">Email address and phone number are required to submit a test-drive request.</p>
      </div>
      <div className="form-grid">
        <label>
          Full name
          <input name="name" required autoComplete="name" />
        </label>
        <label>
          Email address <span>(required)</span>
          <input name="email" type="email" required autoComplete="email" aria-required="true" />
        </label>
        <label>
          Phone number <span>(required)</span>
          <input name="phone" type="tel" required autoComplete="tel" aria-required="true" />
        </label>
        <label>
          Vehicle of interest
          <input name="vehicle" required placeholder="Year, make, and model" />
        </label>
        <label>
          Preferred date
          <input
            name="date"
            type="date"
            required
            min={minDate}
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </label>
        <label>
          Preferred time
          <select name="time" required defaultValue="">
            <option value="" disabled>
              Select a time
            </option>
            <option>10:00 AM</option>
            <option>11:30 AM</option>
            <option>1:00 PM</option>
            <option>2:30 PM</option>
            <option>4:00 PM</option>
            <option>5:30 PM</option>
          </select>
        </label>
      </div>
      <label>
        Notes <span>(optional)</span>
        <textarea name="notes" rows={4} placeholder="Anything we should know?" />
      </label>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      <p className="form-disclaimer">
        This request does not guarantee an appointment. We&apos;ll confirm the
        vehicle and time with you before your visit.
      </p>
      <button className="button button-primary" type="submit" disabled={submitting}>
        {submitting ? "Sending request…" : "Request a test drive"}
      </button>
    </form>
  );
}

export { hours };
