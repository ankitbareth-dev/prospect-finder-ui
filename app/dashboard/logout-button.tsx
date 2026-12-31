"use client";

import { useState } from "react";

export default function LogoutButton() {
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
        className="btn btn-secondary gap-2 border-divider"
        onClick={logout}
        disabled={pending}
        aria-live="polite"
      >
        {pending ? (
          <span aria-hidden="true" className="size-4 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin" />
        ) : (
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none"
            stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 4H4v16h6m0-8h11m-5-5 5 5-5 5" />
          </svg>
        )}
        {pending ? "Logging out..." : "Log out"}
      </button>
      {failed && (
        <p role="alert" className="w-full text-right text-danger">
          Logout could not be confirmed. Check your connection and try again.
        </p>
      )}
    </>
  );
}
