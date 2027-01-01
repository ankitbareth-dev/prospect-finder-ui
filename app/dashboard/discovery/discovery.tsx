"use client";

import { useEffect, useState } from "react";
import { requestError } from "../accounts/api";
import { discovery, type Job } from "./api";
import JobSummary, { active, target } from "./job-summary";
import Sources from "./sources";
import Queue from "./queue";

export default function Discovery() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [tab, setTab] = useState("Review queue");
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [revision, setRevision] = useState(0);
  const running = jobs.find(active);
  const current = jobs.find(job => String(job.id) === filter) ?? running ?? jobs[0];

  function refresh() {
    setLoading(true);
    setError("");
    setReload(n => n + 1);
  }

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    discovery<Job[]>("jobs", "GET", undefined, signal)
      .then(rows => {
        if (!signal.aborted) {
          setJobs(rows);
          setRevision(n => n + 1);
        }
      })
      .catch(reason => { if (!signal.aborted) setError(requestError(reason)); })
      .finally(() => { if (!signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [reload]);

  const jobId = running?.id;
  useEffect(() => {
    if (!jobId || loading) return;
    const controller = new AbortController();
    const { signal } = controller;
    async function poll() {
      try {
        const job = await discovery<Job>("jobs/" + jobId, "GET", undefined, signal);
        if (signal.aborted) return;
        setJobs(rows => rows.map(row => row.id === job.id ? job : row));
        if (active(job)) timer = setTimeout(poll, 4000);
        else setRevision(n => n + 1);
      } catch (reason) {
        if (!signal.aborted) setError(requestError(reason));
      }
    }
    let timer = setTimeout(poll, 4000);
    return () => { controller.abort(); clearTimeout(timer); };
  }, [jobId, loading, reload]);

  async function start() {
    setStarting(true);
    try {
      const job = await discovery<Job>("jobs", "POST");
      setFilter("");
      setJobs(rows => [job, ...rows]);
      if (!active(job)) setRevision(n => n + 1);
    } catch (reason) {
      setError(requestError(reason));
    } finally {
      setStarting(false);
    }
  }

  return (
    <section className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-title">Discovery</h1>
          <p className="mt-1 text-muted">Each search targets {target} qualified prospects, prioritizing AI/ML and agentic AI before traditional services.</p>
        </div>
        <button className="btn btn-primary" disabled={loading || starting || !!running || !!error} onClick={start}>
          {starting ? "Starting…" : running ? "Searching…" : "Start prospect search"}
        </button>
      </div>
      {error && <div role="alert" className="text-danger">{error}</div>}
      <div className="flex flex-wrap items-center gap-2 border-b border-divider pb-3">
        {["Review queue", "Job history", "Manage sources"].map(label => (
          <button key={label} aria-pressed={tab === label} onClick={() => setTab(label)}
            className="cursor-pointer rounded-full px-4 py-2 font-medium hover:bg-lemon-100 aria-pressed:bg-selected">{label}</button>
        ))}
        <button className="btn btn-secondary ml-auto" onClick={refresh} disabled={loading || starting}>
          {loading ? "Loading…" : "Refresh"}
        </button>
      </div>
      {tab === "Manage sources" ? <Sources key={reload} /> : tab === "Job history" ? (
        <div className="divide-y divide-divider">
          {!loading && !error && !jobs.length && <p>No searches yet.</p>}
          {jobs.map(job => (
            <div key={job.id} className="flex flex-wrap items-center justify-between gap-4 py-5 sm:gap-8">
              <JobSummary job={job} />
              <button className="btn btn-secondary" onClick={() => { setFilter(String(job.id)); setTab("Review queue"); }}>
                View results
              </button>
            </div>
          ))}
        </div>
      ) : (
        <>
          {current && <div role="status" className="rounded-dialog border border-divider p-4 sm:p-5">
            <JobSummary job={current} />
          </div>}
          <Queue jobs={jobs} filter={filter} setFilter={setFilter} revision={revision} />
        </>
      )}
    </section>
  );
}
