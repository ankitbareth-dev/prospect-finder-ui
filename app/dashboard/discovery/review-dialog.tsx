import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { accountsRequest, requestError } from "../accounts/api";
import type { Sender } from "../accounts/sender";
import { contacts, contactKeys, discovery, type Lead } from "./api";
import { canApprove, opportunityTypes } from "./eligibility";

export type Action = "Edit" | "Reject" | "Approve" | "Bulk approve";

function localDate(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function EditFields({ lead }: { lead: Lead }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {contactKeys.map(key => (
        <label key={key}>{contacts[key]}
          <input className="field" name={key} defaultValue={lead[key] ?? ""}
            type={key === "email" ? "email" : ["website", "linkedin_url"].includes(key) ? "url" : "text"} />
        </label>
      ))}
      <label>Service category<input className="field" required name="service_category" defaultValue={lead.service_category} /></label>
      <label>Opportunity type
        <select className="field capitalize" name="opportunity_type" defaultValue={lead.opportunity_type}>
          {opportunityTypes.map(type => <option key={type} value={type}>{type.replaceAll("_", " ")}</option>)}
        </select>
      </label>
      <label>Opportunity date (local)
        <input className="field" type="datetime-local" name="opportunity_date" defaultValue={localDate(lead.opportunity_date)} />
      </label>
      <label className="sm:col-span-2">Requirement
        <textarea className="field min-h-28" required name="requirement" defaultValue={lead.requirement} />
      </label>
    </div>
  );
}

function changes(form: FormData, lead: Lead) {
  const patch: Record<string, string | null> = {};
  for (const key of [...contactKeys, "service_category", "opportunity_type", "requirement"] as const) {
    const value = String(form.get(key)).trim() || null;
    if (value !== (lead[key]?.trim() || null)) patch[key] = value;
  }
  if (patch.service_category === null || patch.requirement === null) throw new Error("Category and requirement are required.");
  const date = String(form.get("opportunity_date"));
  if (date !== localDate(lead.opportunity_date)) patch.opportunity_date = date ? new Date(date).toISOString() : null;
  if (!Object.keys(patch).length) throw new Error("Change a field before saving.");
  return patch;
}

type Props = { leads: Lead[]; action: Action; close: () => void; done: (message: string) => void };

export default function ReviewDialog({ leads, action, close, done }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [accounts, setAccounts] = useState<Sender[]>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const approving = action === "Approve" || action === "Bulk approve";
  const lead = leads[0];

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    const controller = new AbortController();
    if (approving) {
      accountsRequest(controller.signal)
        .then(rows => setAccounts(rows.filter(row => row.is_active)))
        .catch(reason => { if (!controller.signal.aborted) setError(requestError(reason)); });
    }
    return () => { controller.abort(); element.close(); };
  }, [approving]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (approving && !leads.every(canApprove)) {
      setError("Only eligible pending prospects with an email can be approved.");
      return;
    }
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    const path = "prospects/" + lead.id;
    try {
      if (action === "Edit") {
        await discovery(path, "PATCH", changes(form, lead));
        done("Changes saved.");
      } else if (action === "Reject") {
        await discovery(path + "/reject", "POST");
        done("Prospect rejected.");
      } else {
        const sender_account_id = Number(form.get("sender"));
        if (action === "Bulk approve") {
          await discovery("prospects/bulk-approve", "POST", { sender_account_id, prospect_ids: leads.map(row => row.id) });
        } else {
          await discovery(path + "/approve", "POST", { sender_account_id });
        }
        done(leads.length === 1 ? "Saved to Prospects." : leads.length + " prospects saved.");
      }
    } catch (reason) {
      setError(requestError(reason));
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="review-title" onCancel={event => { event.preventDefault(); if (!busy) close(); }}
      className="m-auto max-h-[90dvh] w-[92vw] max-w-xl overflow-auto rounded-2xl bg-surface p-6 text-ink backdrop:bg-ink/30">
      <form className="space-y-5" onSubmit={submit}>
        <h2 id="review-title" className="text-title">{action} {leads.length === 1 ? "prospect" : leads.length + " prospects"}</h2>
        {action === "Edit" ? <EditFields lead={lead} /> : (
          <ul className="max-h-36 overflow-auto rounded-xl bg-canvas p-3 wrap-anywhere">
            {leads.map(row => <li key={row.id}>{row.email || row.company_name || row.requirement}</li>)}
          </ul>
        )}
        {action === "Reject" && <p>This moves the prospect to Rejected. You cannot undo this.</p>}
        {approving && (!accounts ? !error && <p>Loading accounts…</p> : accounts.length ? (
          <div>
            <label>Save under
              <select name="sender" className="field" required defaultValue="">
                <option value="" disabled>Choose a sender account</option>
                {accounts.map(row => <option value={row.id} key={row.id}>{row.email}</option>)}
              </select>
            </label>
            <p className="mt-2 text-muted">No email will be sent.</p>
          </div>
        ) : <Link href="/dashboard" className="underline">Add an active Gmail account first</Link>)}
        {error && <p role="alert" className="text-danger">{error}</p>}
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" disabled={busy} className="btn btn-secondary" onClick={close}>Cancel</button>
          <button disabled={busy || (approving && !accounts?.length)} className="btn btn-primary">
            {busy ? "Saving…" : action === "Edit" ? "Save changes" : "Confirm " + action.toLowerCase()}
          </button>
        </div>
      </form>
    </dialog>
  );
}
