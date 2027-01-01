import type { Job } from "./api";

// The job API currently reports only the count. Match the discovery run target.
export const target = 100;

export function active(job: Job) {
  return job.status === "pending" || job.status === "running";
}

const states = {
  pending: ["Pending", "bg-canvas text-muted"],
  running: ["Running", "bg-selected text-ink"],
  completed: ["Completed", "bg-success-subtle text-success"],
  partially_completed: ["Partially completed", "bg-warning-subtle text-warning"],
  failed: ["Failed", "bg-danger-subtle text-danger"],
};

function outcome(job: Job) {
  if (active(job)) return "";
  const details = job.error_message
    ?.replace(/^\d+ of \d+ qualified(?: prospects)?\.\s*/i, "")
    .replace(/\bHTTP 429\b/g, "rate limit reached (429). Try again later") ?? "";
  if (job.status === "failed") return details || "Search failed. Try again later.";
  if (job.discovered_count >= target) return details || "Target reached.";
  const reason = details || "No further details were reported.";
  return (target - job.discovered_count) + " below target. " + reason;
}

export default function JobSummary({ job }: { job: Job }) {
  const [label, style] = states[job.status];
  const count = job.discovered_count;
  const message = outcome(job);
  const tone = job.status === "failed" ? "text-danger"
    : count < target || job.status === "partially_completed" ? "text-warning" : "text-success";

  return (
    <div className="min-w-0 flex-1 basis-80 space-y-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <strong>Search #{job.id}</strong>
        <span className={"rounded-full px-2.5 py-1 text-label font-medium " + style}>
          {active(job) && <span className="mr-2 inline-block size-2 rounded-full bg-focus motion-safe:animate-pulse" />}
          {label}
        </span>
        <span className="text-label text-muted sm:ml-auto">
          <strong className="text-identity text-ink tabular-nums">{count} / {target}</strong> qualified prospects
        </span>
      </div>
      <div role="progressbar" aria-label={"Search #" + job.id + " prospect target"}
        aria-valuemin={0} aria-valuemax={target} aria-valuenow={Math.min(count, target)}
        aria-valuetext={count + " qualified prospects, target " + target}
        className="h-2 overflow-hidden rounded-full bg-divider">
        <div className="h-full rounded-full bg-action-pressed motion-safe:transition-[width] motion-safe:duration-500"
          style={{ width: Math.min(100, count / target * 100) + "%" }} />
      </div>
      {message && <p className={"text-body wrap-anywhere " + tone}>{message}</p>}
      <p className="text-label text-muted">
        Started {new Date(job.created_at).toLocaleString()}
        {job.completed_at && " · Finished " + new Date(job.completed_at).toLocaleString()}
      </p>
    </div>
  );
}
