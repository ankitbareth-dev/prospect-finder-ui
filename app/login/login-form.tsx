"use client";

import { useState } from "react";
import styles from "./login.module.css";

export default function LoginForm() {
  const [visible, setVisible] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Leave preview inputs unnamed so native form submission cannot send credentials.
  return (
    <form
      className="relative mt-8 space-y-5"
      method="post"
      onChange={() => setSubmitted(false)}
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(true);
      }}
    >
      <div>
        <label className="mb-2 block font-medium" htmlFor="email">
          Email address
        </label>
        <div className={styles.control}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65">
            <rect x="2.5" y="4.5" width="19" height="15" rx="3" />
            <path d="m3 6 9 7 9-7" />
          </svg>
          <input
            className="field h-11 pl-11"
            id="email"
            type="email"
            autoComplete="username"
            placeholder="you@example.com"
            required
          />
        </div>
      </div>
      <div>
        <label className="mb-2 block font-medium" htmlFor="password">
          Password
        </label>
        <div className={styles.control}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65">
            <rect x="4" y="10" width="16" height="11" rx="2.5" />
            <path d="M7 10V7a5 5 0 0 1 10 0v3m-5 4v3" />
          </svg>
          <input
            className="field h-11 pr-12 pl-11"
            id="password"
            type={visible ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            required
          />
          <button
            type="button"
            aria-label={visible ? "Hide password" : "Show password"}
            aria-controls="password"
            onClick={() => setVisible(!visible)}
            className="absolute inset-y-0 right-0 grid w-12 cursor-pointer place-items-center rounded-control text-muted hover:text-action motion-safe:transition-transform motion-safe:active:scale-90"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none"
              stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
              <path d="M2 12Q12-4 22 12Q12 28 2 12Z" />
              <circle cx="12" cy="12" r="3" />
              <path d="m3 3 18 18" pathLength="1" strokeDasharray="1"
                strokeDashoffset={visible ? 0 : 1}
                className="motion-safe:transition-[stroke-dashoffset]" />
            </svg>
          </button>
        </div>
      </div>
      <button type="submit" className="btn btn-primary group mt-2 h-11 w-full text-reading motion-safe:active:scale-[0.99]">
        Sign in
        <svg aria-hidden="true" className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-focus-visible:translate-x-1"
          viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"
          strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 8h12m-5-5 5 5-5 5" />
        </svg>
      </button>
      <p role="status" className="mt-3 text-muted empty:hidden">
        {submitted && "Preview only. Sign-in is not connected yet."}
      </p>
    </form>
  );
}
