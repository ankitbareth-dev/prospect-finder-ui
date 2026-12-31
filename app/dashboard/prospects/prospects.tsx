"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { accountsRequest, requestError } from "../accounts/api";
import type { Sender } from "../accounts/sender";
import { request, type Prospect, type Summary } from "./api";
import CsvImport from "./csv-import";
import ProspectList from "./prospect-list";

export default function Prospects() {
  const [senders, setSenders] = useState<Sender[]>([]);
  const [selected, select] = useState<number>();
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const sender = senders.find((s) => s.id === selected) ?? senders[0];

  useEffect(() => {
    const controller = new AbortController();
    accountsRequest(AbortSignal.any([controller.signal, AbortSignal.timeout(16000)]))
      .then((rows) => {
        if (!controller.signal.aborted) {
          setSenders(rows);
          setReady(true);
        }
      })
      .catch((cause) => {
        if (!controller.signal.aborted) setError(requestError(cause));
      });
    return () => controller.abort();
  }, []);

  return (
    <section className="mx-auto max-w-6xl space-y-6">
      {error ? (
        <div role="alert" className="space-y-3">
          <p className="text-danger">{error}</p>
          <button className="btn btn-secondary" onClick={() => window.location.reload()}>Try again</button>
        </div>
      ) : !ready ? <p role="status">Loading sender accounts...</p>
      : !sender ? (
        <>
          <h1 className="text-title">Prospects</h1>
          <p>Connect a Gmail account before importing prospects.</p>
          <Link href="/dashboard" className="btn btn-primary">Go to Accounts</Link>
        </>
      ) : (
        <SenderProspects key={sender.id} sender={sender} senders={senders} select={select} />
      )}
    </section>
  );
}

type Props = { sender: Sender; senders: Sender[]; select: (id: number) => void };

function SenderProspects({ sender, senders, select }: Props) {
  const [rows, setRows] = useState<Prospect[]>([]);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const [importing, setImporting] = useState(false);
  const [summary, setSummary] = useState<Summary>();
  const [error, setError] = useState("");

  function refresh() {
    setError("");
    setLoading(true);
    setAttempt((n) => n + 1);
  }

  useEffect(() => {
    const controller = new AbortController();
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(35000)]);
    request<Prospect[]>("/sender-accounts/" + sender.id + "/prospects", { signal })
      .then((data) => {
        if (!Array.isArray(data) || data.some((row) => row.sender_account_id !== sender.id)) {
          throw new Error("Unexpected prospect data. Please refresh.");
        }
        if (!controller.signal.aborted) setRows(data);
      })
      .catch((cause) => {
        if (!controller.signal.aborted) setError(requestError(cause));
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [sender.id, attempt]);

  if (importing) return (
    <CsvImport sender={sender} onCancel={() => setImporting(false)}
      onImported={(result) => {
        setImporting(false);
        setSummary(result);
        refresh();
      }} />
  );

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-title">Prospects</h1>
        <button className="btn btn-primary rounded-full px-5" onClick={() => setImporting(true)}>
          Import CSV
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="sender" className="font-medium">Sender account</label>
        <select id="sender" className="field max-w-sm" value={sender.id}
          onChange={(e) => select(Number(e.target.value))}>
          {senders.map((s) => <option key={s.id} value={s.id}>{s.email}</option>)}
        </select>
        <button className="btn btn-secondary" disabled={loading} onClick={refresh}>Refresh</button>
      </div>
      {summary && (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-dialog bg-lemon-100 p-4">
          <div>
            <p className="font-semibold">Import complete</p>
            <p className="mt-1 tabular-nums">
              {summary.total} total · {summary.imported} imported · {summary.duplicate} {summary.duplicate === 1 ? "duplicate" : "duplicates"} · {summary.invalid} invalid
            </p>
          </div>
          <button className="btn underline" onClick={() => setSummary(undefined)}>Dismiss</button>
        </div>
      )}
      {loading ? <p role="status" className="text-muted">Loading prospects...</p>
        : error ? <p role="alert" className="text-danger">{error}</p>
        : !rows.length ? (
          <div className="rounded-dialog border border-divider px-4 py-16 text-center">
            <h2 className="text-identity">No prospects yet</h2>
            <p className="mt-2 break-all text-muted">Import a CSV to add prospects to {sender.email}.</p>
          </div>
        ) : <ProspectList rows={rows} />}
    </>
  );
}
