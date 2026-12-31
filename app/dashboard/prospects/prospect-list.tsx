import { useState } from "react";
import { fields, type Prospect } from "./api";

function sourceLabel(source: string) {
  if (source === "csv_import") return "CSV import";
  if (source === "ai_discovery") return "AI discovery";
  return source;
}

export default function ProspectList({ rows }: { rows: Prospect[] }) {
  const [query, setQuery] = useState("");
  const [source, setSource] = useState("");
  const [limit, setLimit] = useState(50);
  const term = query.trim().toLowerCase();
  const matches = rows.filter((row) =>
    (!source || source === row.source) &&
    [row.first_name, row.last_name, row.email, row.company_name].join(" ").toLowerCase().includes(term)
  );

  return (
    <div className="overflow-hidden rounded-dialog border border-divider">
      <div className="flex flex-wrap items-center gap-3 bg-canvas p-4">
        <input type="search" className="field min-w-0 flex-1 basis-60" aria-label="Search prospects"
          placeholder="Search name, email or company" value={query}
          onChange={(event) => { setQuery(event.target.value); setLimit(50); }} />
        <select aria-label="Source" className="field max-w-44" value={source}
          onChange={(event) => { setSource(event.target.value); setLimit(50); }}>
          <option value="">All sources</option>
          {Array.from(new Set(rows.map((row) => row.source))).map((value) =>
            <option key={value} value={value}>{sourceLabel(value)}</option>
          )}
        </select>
        <span role="status" className="text-label text-muted">{matches.length} of {rows.length}</span>
      </div>
      {matches.length === 0 && (
        <div className="p-6 text-center">
          No matching prospects.
          <button className="btn underline" onClick={() => { setQuery(""); setSource(""); }}>
            Clear filters
          </button>
        </div>
      )}
      {matches.slice(0, limit).map((row) => (
        <details className="border-t border-divider" key={row.id}>
          <summary className="cursor-pointer px-4 py-3 hover:bg-surface-hover focus-visible:-outline-offset-2">
            <span className="inline-grid w-[calc(100%-1.5rem)] items-center gap-1 pl-2 align-middle [overflow-wrap:anywhere] lg:grid-cols-[2fr_1fr_1fr_7rem] lg:gap-4">
              <span>
                <strong className="block font-semibold">{[row.first_name, row.last_name].filter(Boolean).join(" ") || row.email}</strong>
                {(row.first_name || row.last_name) && <span className="text-muted">{row.email}</span>}
              </span>
              <span>{row.company_name}</span>
              <span className="text-muted">{row.job_title}</span>
              <span className="text-label text-muted">{sourceLabel(row.source)}</span>
            </span>
          </summary>
          <dl className="grid gap-4 bg-canvas p-5 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(fields).map(([key, label]) => (
              <div key={key}>
                <dt className="text-label text-muted">{label}</dt>
                <dd className="[overflow-wrap:anywhere]">{row[key as keyof typeof fields] || "—"}</dd>
              </div>
            ))}
            <div>
              <dt className="text-label text-muted">Added</dt>
              <dd>{new Date(row.created_at).toLocaleDateString()}</dd>
            </div>
          </dl>
        </details>
      ))}
      {matches.length > limit && (
        <button className="btn w-full border-t-divider" onClick={() => setLimit(limit + 50)}>Show more</button>
      )}
    </div>
  );
}
