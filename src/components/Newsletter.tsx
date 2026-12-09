"use client";

import { useState } from "react";

// Hook this up to your email tool (Klaviyo, Mailchimp, Brevo...) in onSubmit.
export function Newsletter({ dark = false }: { dark?: boolean }) {
  const [done, setDone] = useState(false);

  if (done) {
    return <p className={dark ? "text-sm text-gold" : "text-sm text-gold-dark"}>Thank you. You&apos;re on the list.</p>;
  }

  return (
    <form
      className="flex"
      onSubmit={(e) => {
        e.preventDefault();
        setDone(true);
      }}
    >
      <label htmlFor={dark ? "nl-footer" : "nl-page"} className="sr-only">
        Email address
      </label>
      <input
        id={dark ? "nl-footer" : "nl-page"}
        type="email"
        required
        placeholder="Your email"
        className={`min-w-0 flex-1 rounded-l-full border px-5 py-3 text-sm outline-none ${
          dark
            ? "border-ivory/30 bg-transparent text-ivory placeholder:text-ivory/50 focus:border-gold"
            : "border-line bg-white text-ink placeholder:text-muted focus:border-gold-dark"
        }`}
      />
      <button type="submit" className={`btn rounded-l-none ${dark ? "bg-gold text-ink hover:bg-ivory" : "btn-dark"}`}>
        Join
      </button>
    </form>
  );
}
