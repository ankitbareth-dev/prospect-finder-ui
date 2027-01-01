import { useEffect, useState } from "react";
import { requestError } from "../accounts/api";
import { contacts, contactKeys, discovery, type Job, type Lead } from "./api";
import { canApprove, isExcluded } from "./eligibility";
import { PriorityBadge, priorityOf } from "./service-priority";
import ReviewDialog, { type Action } from "./review-dialog";

function title(lead: Lead) {
  return lead.company_name || [lead.first_name, lead.last_name].filter(Boolean).join(" ") || lead.email || lead.service_category;
}

function Detail({ lead, open }: { lead: Lead; open: (action: Action) => void }) {
  const blocked = isExcluded(lead);
  return (
    <article className="min-w-0 space-y-5 p-4 wrap-anywhere sm:p-6">
      <div>
        <p className="text-label text-muted capitalize">{lead.opportunity_type.replaceAll("_", " ")}
          {lead.opportunity_date && " · " + new Date(lead.opportunity_date).toLocaleDateString()}</p>
        <h2 className="mt-1 text-xl font-semibold">{title(lead)}</h2>
        <p className="mt-1 flex flex-wrap items-center gap-2 text-muted"><PriorityBadge category={lead.service_category} /> {lead.service_category} · Search #{lead.discovery_job_id}</p>
      </div>
      <p className="rounded-xl bg-canvas p-4 text-reading whitespace-pre-wrap">{lead.requirement}</p>
      <dl className="grid gap-3 sm:grid-cols-2">
        {contactKeys.map(key => (lead[key] || key === "email") && (
          <div key={key}>
            <dt className="text-label text-muted">{contacts[key]}</dt>
            <dd>{lead[key] || (blocked ? "Not available" : "Add an email before approval")}</dd>
          </div>
        ))}
      </dl>
      <div>
        <h3 className="mb-1 font-semibold">Sources</h3>
        {lead.source_urls.map((url, index) => /^https?:\/\//i.test(url)
          ? <a className="block py-1 text-info underline underline-offset-4" key={index} href={url} target="_blank" rel="noreferrer">{url} ↗</a>
          : <p key={index}>{url}</p>)}
      </div>
      {blocked && lead.status === "pending" && (
        <p className="rounded-control bg-warning-subtle p-3 text-warning">
          Excluded from approval. Reject this opportunity to remove it from the pending queue.
        </p>
      )}
      {lead.status === "pending" && (
        <div className="flex flex-wrap gap-2 border-t border-divider pt-4">
          {!blocked && <button className="btn btn-secondary" onClick={() => open("Edit")}>Edit</button>}
          <button className="btn btn-secondary text-danger" onClick={() => open("Reject")}>Reject</button>
          <button className="btn btn-primary sm:ml-auto" disabled={!canApprove(lead)} onClick={() => open("Approve")}>Approve</button>
        </div>
      )}
    </article>
  );
}

type Props = { jobs: Job[]; filter: string; setFilter: (id: string) => void; revision: number };

export default function Queue({ jobs, filter, setFilter, revision }: Props) {
  const [status, setStatus] = useState(filter ? "" : "pending");
  const [results, setRows] = useState<Lead[]>([]);
  const [priority, setPriority] = useState("");
  const [selected, select] = useState<number[]>([]);
  const [focus, setFocus] = useState<number>();
  const [dialog, setDialog] = useState<{ action: Action; leads: Lead[] }>();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [reload, retry] = useState(0);
  const rows = priority ? results.filter(row => priorityOf(row.service_category) === priority) : results;
  const lead = rows.find(row => row.id === focus) ?? rows[0];
  const eligible = rows.filter(canApprove);
  const checked = eligible.filter(row => selected.includes(row.id));

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const params = new URLSearchParams();
    if (filter) params.set("job_id", filter);
    if (status) params.set("status", status);
    discovery<Lead[]>("prospects?" + params, "GET", undefined, signal)
      .then(data => {
        if (signal.aborted) return;
        setRows(data);
        setError("");
        select(ids => ids.filter(id => data.some(row => row.id === id && canApprove(row))));
      })
      .catch(reason => { if (!signal.aborted) setError(requestError(reason)); })
      .finally(() => { if (!signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [filter, status, revision, reload]);

  function reset() {
    setLoading(true);
    setNotice("");
    setError("");
    select([]);
    setFocus(undefined);
    setRows([]);
  }

  return (
    <div className="space-y-3">
      <p className="text-label text-muted">Discovery excludes tenders, requests for proposals or quotes, contract roles and freelance work.</p>
      <div className="flex flex-wrap items-center gap-3">
        <select aria-label="Review status" className="field w-auto" value={status} onChange={e => { reset(); setStatus(e.target.value); }}>
          <option value="">All statuses</option>
          {["pending", "approved", "rejected"].map(s => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
        </select>
        <select aria-label="Service priority" className="field w-auto max-w-full" value={priority}
          onChange={event => {
            setPriority(event.target.value);
            select([]);
            setFocus(undefined);
            setNotice("");
          }}>
          <option value="">All priorities</option>
          <option value="Primary">Primary - AI/ML</option>
          <option value="Secondary">Secondary - Traditional</option>
        </select>
        <select aria-label="Search" className="field w-auto" value={filter} onChange={e => { reset(); setFilter(e.target.value); }}>
          <option value="">All searches</option>
          {jobs.map(job => <option key={job.id} value={job.id}>Search #{job.id}</option>)}
        </select>
        {eligible.length > 0 && <label className="flex items-center gap-2">
          <input type="checkbox" checked={checked.length === eligible.length}
            onChange={e => select(e.target.checked ? eligible.map(row => row.id) : [])} />
          Select all eligible
        </label>}
        {!!checked.length && <button className="btn btn-primary" onClick={() => setDialog({ action: "Bulk approve", leads: checked })}>
          Approve selected ({checked.length})
        </button>}
      </div>
      {notice && <p role="status" className="rounded-xl bg-success-subtle p-3 text-success">{notice}</p>}
      {error && <p role="alert" className="text-danger">{error} <button className="btn btn-secondary" onClick={() => retry(n => n + 1)}>Retry</button></p>}
      {loading ? <p role="status">Loading results…</p> : !lead ? !error && (
        <p className="rounded-2xl border border-dashed border-divider px-4 py-14 text-center text-muted">
          No {status} prospects here. Start a search or change the filters.
        </p>
      ) : (
        <div className="grid rounded-2xl border border-divider lg:grid-cols-[34%_1fr]">
          <div className="max-h-[65vh] divide-y divide-divider overflow-auto rounded-l-2xl lg:border-r lg:border-divider">
            {rows.map(row => (
              <div key={row.id} className={"flex items-center gap-3 px-4 " + (row === lead ? "bg-lemon-100" : "hover:bg-canvas")}>
                {row.status === "pending" && <input type="checkbox" disabled={!canApprove(row)} aria-label={"Select " + title(row)}
                  checked={selected.includes(row.id)} onChange={e => select(e.target.checked ? [...selected, row.id] : selected.filter(id => id !== row.id))} />}
                <button className="min-w-0 flex-1 cursor-pointer space-y-1 py-4 text-left" aria-pressed={row === lead}
                  onClick={() => { setFocus(row.id); document.getElementById("lead-details")?.scrollIntoView({ block: "nearest" }); }}>
                  <span className="block truncate text-identity">{title(row)}</span>
                  <span className="line-clamp-2 text-muted wrap-anywhere">{row.requirement}</span>
                  <span className="flex flex-wrap items-center gap-2 text-label capitalize"><PriorityBadge category={row.service_category} />{row.status}{isExcluded(row) ? " · Excluded" : !row.email && " · Missing email"}</span>
                </button>
              </div>
            ))}
          </div>
          <div id="lead-details" className="min-w-0">
            <Detail lead={lead} open={action => setDialog({ action, leads: [lead] })} />
          </div>
        </div>
      )}
      {dialog && <ReviewDialog {...dialog} close={() => setDialog(undefined)} done={message => {
        setDialog(undefined);
        setNotice(message);
        select(ids => ids.filter(id => !dialog.leads.some(row => row.id === id)));
        setLoading(true);
        retry(n => n + 1);
      }} />}
    </div>
  );
}
