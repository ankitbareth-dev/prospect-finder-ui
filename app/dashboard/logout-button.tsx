"use client";

import { useState } from "react";

export default function LogoutButton({ expanded }: { expanded: boolean }) {
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function logout() {
    if (pending) return;
    setPending(true);
    setFailed(false);
    try {
      const response = await fetch("/api/v1/auth/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(15000),
      });
      const result = await response.json();
      if (result?.cleared !== true) throw new Error("Logout not confirmed");
      window.location.replace(result.confirmed ? "/login" : "/login?logout=unconfirmed");
    } catch {
      setFailed(true);
      setPending(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className="mt-auto flex h-12 cursor-pointer items-center gap-3 overflow-hidden rounded-full px-3.5 font-medium text-muted hover:bg-sidebar-hover hover:text-ink motion-safe:transition-colors"
        onClick={logout}
        disabled={pending}
        aria-live="polite" aria-label={pending ? "Logging out" : "Log out"} title="Log out"
      >
        {pending ? (
          <span aria-hidden="true" className="size-5 shrink-0 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin" />
        ) : (
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0" fill="none"
            stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 4H4v16h6m0-8h11m-5-5 5 5-5 5" />
          </svg>
        )}
        <span className={expanded ? "whitespace-nowrap" : "sr-only"}>{pending ? "Logging out..." : "Log out"}</span>
      </button>
      {failed && (
        <p role="alert" className="absolute bottom-20 left-3 z-10 w-64 rounded-control bg-danger-subtle p-3 text-danger">
          Logout could not be confirmed. Check your connection and try again.
        </p>
      )}
    </>
  );
}
