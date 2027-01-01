"use client";

import { useEffect, useState } from "react";
import EditCountry from "./edit-country";
import AddSender from "./add-sender";
import { accountsRequest, requestError } from "./api";
import type { Sender } from "./sender";

const date = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

export default function Accounts() {
  const [senders, setSenders] = useState<Sender[]>([]);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<Sender>();
  const [adding, setAdding] = useState(false);
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(16000)]);
    accountsRequest(signal)
      .then((rows) => { if (!controller.signal.aborted) setSenders(rows); })
      .catch((cause) => { if (!controller.signal.aborted) setError(requestError(cause)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [attempt]);

  function refresh() {
    setLoading(true);
    setError("");
    setSuccess("");
    setAttempt((value) => value + 1);
  }

  const addButton = (
    <button className="btn btn-primary rounded-full px-5" disabled={loading}
      onClick={() => { setSuccess(""); setAdding(true); }}>
      <svg aria-hidden="true" className="size-4" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.6">
        <path d="M8 2v12M2 8h12" />
      </svg>
      Add Gmail
    </button>
  );

  return (
    <section aria-labelledby="accounts-title" className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 id="accounts-title" className="text-title">Accounts</h1>
        {senders.length > 0 && addButton}
      </div>
      {success && (
        <div role="status" className="flex items-center justify-between gap-2 rounded-dialog bg-lemon-100 px-4 py-3">
          <span className="break-all">{success}</span>
          <button className="cursor-pointer p-2 text-label underline" onClick={() => setSuccess("")}>Dismiss</button>
        </div>
      )}
      {error && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-dialog bg-danger-subtle p-4 text-danger">
          {error}
          <button className="btn btn-secondary" onClick={refresh}>Try again</button>
        </div>
      )}
      {loading && <p role="status" className="flex items-center gap-3 py-8 text-muted">
        <span className="size-5 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin" />
        Loading accounts...
      </p>}
      {senders.length > 0 ? (
        <div className="overflow-hidden rounded-dialog border border-divider">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-divider bg-canvas px-5 py-3">
            <h2 className="font-semibold">Gmail accounts ({senders.length})</h2>
            <button className="cursor-pointer py-1 text-label text-muted hover:underline" disabled={loading} onClick={refresh}>Refresh</button>
          </div>
          <ul className="divide-y divide-divider">
            {senders.map((sender) => (
              <li key={sender.id} className="flex flex-wrap items-center gap-4 p-5">
                <div className="flex min-w-0 flex-1 basis-64 items-center gap-3">
                  <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-lemon-100 text-identity">
                    {sender.display_name.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0 [overflow-wrap:anywhere]">
                    <h3 className="font-semibold">{sender.display_name}</h3>
                    <p className="text-muted">{sender.email}</p>
                  </div>
                </div>
                <div className="flex w-48 max-w-full items-center gap-2">
                  <div className="min-w-0">
                    <p className="text-label text-muted">Country</p>
                    <p className="wrap-anywhere font-medium">{sender.country || "Not assigned"}</p>
                  </div>
                  <button className="cursor-pointer rounded-full p-2 text-focus hover:bg-lemon-100 disabled:opacity-50"
                    disabled={loading} aria-label={"Edit country for " + sender.email} title="Edit country"
                    onClick={() => { setSuccess(""); setEditing(sender); }}>
                    <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24" fill="none"
                      stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
                      <path d="M4 16 16 4a2.8 2.8 0 0 1 4 4L8 20l-5 1 1-5ZM14 6l4 4" />
                    </svg>
                  </button>
                </div>
                <span className="text-label text-muted">
                  Verified <time dateTime={sender.verified_at}>{date.format(new Date(sender.verified_at))}</time>
                </span>
                <span className="flex items-center gap-1.5 text-label sm:ml-6">
                  <span className={sender.is_active ? "size-2 rounded-full bg-focus" : "size-2 rounded-full bg-divider"} />
                  {sender.is_active ? "Active" : "Inactive"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : !loading && !error && (
        <div className="flex flex-col items-center rounded-dialog border border-divider px-4 py-16 text-center sm:py-24">
          <div className="mb-5 grid size-14 place-items-center rounded-full bg-lemon-100">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.6">
              <rect x="2" y="4" width="20" height="16" rx="3" />
              <path d="m3 6 9 7 9-7" />
            </svg>
          </div>
          <h2 className="text-identity">No sender accounts yet</h2>
          <p className="mt-2 mb-5 text-muted">Connect Gmail to organize prospects by sender.</p>
          {addButton}
        </div>
      )}
      {editing && <EditCountry sender={editing} onClose={() => setEditing(undefined)}
        onSaved={updated => {
          setSenders(rows => rows.map(row => row.id === updated.id ? updated : row));
          setSuccess(updated.email + " country updated to " + updated.country + ".");
          setEditing(undefined);
        }} />}
      {adding && <AddSender senders={senders} onClose={() => setAdding(false)}
        onAdded={(sender) => {
          setSenders((current) => [sender, ...current]);
          setError("");
          setSuccess(sender.email + " verified and added.");
          setAdding(false);
        }} />}
    </section>
  );
}
