import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { requestError } from "../accounts/api";
import { discovery } from "./api";

type Source = { id: number; url: string; created_at: string };
type Action = { type: "Add" } | { type: "Edit" | "Delete"; source: Source };

function validUrl(value: string) {
  if (!/^https?:\/\/[^/\s?#]/i.test(value) || /[\s\\]/.test(value) || !URL.canParse(value)) return false;
  const { hostname, username, password, port } = new URL(value);
  return !username && !password && ["", "80", "443"].includes(port)
    && (hostname.includes(".") || hostname.startsWith("["));
}

type DialogProps = {
  action: Action;
  close: () => void;
  saved: (row: Source | null) => void;
};

function SourceDialog({ action, close, saved }: DialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const source = action.type === "Add" ? undefined : action.source;
  const deleting = action.type === "Delete";

  useEffect(() => { dialog.current?.showModal(); }, []);

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const url = String(new FormData(event.currentTarget).get("url") ?? "").trim();
    if (!deleting && !validUrl(url)) {
      setError("Enter a public URL starting with https:// or http:// without login details.");
      return;
    }
    if (!deleting && url === source?.url) {
      setError("Change the URL before saving.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      const path = source ? "sources/" + source.id : "sources";
      const result = deleting
        ? await discovery<null>(path, "DELETE")
        : await discovery<Source>(path, source ? "PATCH" : "POST", { url });
      dialog.current?.close();
      saved(result);
    } catch (reason) {
      setError(requestError(reason));
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="source-title"
      onCancel={event => { event.preventDefault(); if (!busy) close(); }}
      className="m-auto w-[min(32rem,calc(100%-2rem))] rounded-dialog bg-surface text-ink shadow-overlay backdrop:bg-ink/35">
      <form className="space-y-5 p-6 sm:p-8" onSubmit={submit}>
        <h2 id="source-title" className="text-title">{action.type} source{deleting && "?"}</h2>
        {deleting ? (
          <>
            <p className="rounded-control bg-canvas p-3 wrap-anywhere">{source?.url}</p>
            <p>This removes the saved URL. Previously discovered prospects will stay in your queue.</p>
          </>
        ) : (
          <label className="block font-medium">
            Source URL
            <input name="url" type="url" required maxLength={2083} disabled={busy}
              defaultValue={source?.url} placeholder="https://example.com/jobs"
              className="field mt-2 font-normal" autoComplete="off" spellCheck={false}
              onChange={() => setError("")} />
            <span className="mt-2 block text-label font-normal text-muted">Use a public page that can be read without signing in.</span>
          </label>
        )}
        {error && <p role="alert" className="rounded-control bg-danger-subtle p-3 text-danger">{error}</p>}
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" className="btn btn-secondary" disabled={busy}
            onClick={close}>Cancel</button>
          <button disabled={busy} className={deleting ? "btn bg-danger-subtle text-danger" : "btn btn-primary"}>
            {busy ? (deleting ? "Deleting..." : "Saving...") : deleting ? "Delete source" : "Save source"}
          </button>
        </div>
      </form>
    </dialog>
  );
}

export default function Sources() {
  const [rows, setRows] = useState<Source[]>();
  const [action, setAction] = useState<Action>();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    discovery<Source[]>("sources", "GET", undefined, signal)
      .then(data => { if (!signal.aborted) setRows(data); })
      .catch(reason => { if (!signal.aborted) setError(requestError(reason)); });
    return () => controller.abort();
  }, [attempt]);

  function open(next: Action) {
    setNotice("");
    setAction(next);
  }

  function saved(result: Source | null) {
    if (!action || !rows) return;
    if (action.type === "Delete") {
      setRows(rows.filter(row => row.id !== action.source.id));
      setNotice("Source deleted.");
    } else if (result) {
      const adding = action.type === "Add";
      setRows(adding ? [...rows, result] : rows.map(row => row.id === result.id ? result : row));
      setNotice(adding ? "Source added." : "Source updated.");
    }
    setAction(undefined);
  }

  return (
    <section aria-labelledby="sources-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="sources-heading" className="text-identity">Saved sources{rows && " (" + rows.length + ")"}</h2>
          <p className="mt-1 text-muted">Discovery checks these pages first when you start a search.</p>
        </div>
        <button className="btn btn-primary" disabled={!rows} onClick={() => open({ type: "Add" })}>Add source</button>
      </div>
      {notice && <p role="status" className="rounded-control bg-success-subtle p-3 text-success">{notice}</p>}
      {error ? (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-control bg-danger-subtle p-3 text-danger">
          {error}
          <button className="btn btn-secondary" onClick={() => { setError(""); setAttempt(n => n + 1); }}>Retry</button>
        </div>
      ) : !rows ? <p role="status">Loading sources...</p> : !rows.length ? (
        <div className="rounded-dialog border border-dashed border-divider px-4 py-14 text-center">
          <p className="font-medium">No saved sources yet</p>
          <p className="mt-1 text-muted">Add a careers page or a public listing to include it in your next search.</p>
        </div>
      ) : (
        <ul className="divide-y divide-divider rounded-dialog border border-divider">
          {rows.map(row => (
            <li key={row.id} className="flex flex-wrap items-center gap-3 p-4">
              <div className="min-w-0 flex-1 basis-64">
                <a href={row.url} target="_blank" rel="noreferrer"
                  className="font-medium underline-offset-4 hover:underline wrap-anywhere">{row.url} ↗</a>
                <p className="mt-1 text-label text-muted">Added {new Date(row.created_at).toLocaleDateString()}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button className="btn btn-secondary" aria-label={"Edit " + row.url}
                  onClick={() => open({ type: "Edit", source: row })}>Edit</button>
                <button className="btn text-danger hover:bg-danger-subtle" aria-label={"Delete " + row.url}
                  onClick={() => open({ type: "Delete", source: row })}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {action && <SourceDialog action={action} close={() => setAction(undefined)} saved={saved} />}
    </section>
  );
}
