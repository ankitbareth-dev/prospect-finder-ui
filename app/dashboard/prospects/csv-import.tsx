import { useState, type SubmitEvent } from "react";
import Papa from "papaparse";
import type { Sender } from "../accounts/sender";
import { fields, type Summary, request } from "./api";

type Preview = { file: File; headers: string[]; sample: string[] };

function guess(header: string) {
  const key = header.toLowerCase().replace(/[^a-z]/g, "");
  const aliases: Record<string, string> = {
    emailaddress: "email", workemail: "email", company: "company_name",
    title: "job_title", position: "job_title", linkedin: "linkedin_url",
  };
  return Object.keys(fields).find((field) => field.replaceAll("_", "") === key)
    ?? (Object.hasOwn(aliases, key) ? aliases[key] : "");
}

type Props = {
  sender: Sender;
  onCancel: () => void;
  onImported: (summary: Summary) => void;
};

export default function CsvImport({ sender, onCancel, onImported }: Props) {
  const [preview, setPreview] = useState<Preview>();
  const [mapping, setMapping] = useState<string[]>([]);
  const [reading, setReading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function read(file?: File) {
    setPreview(undefined);
    setMapping([]);
    setError("");
    if (!file) return;
    setReading(true);
    Papa.parse<string[]>(file, {
      preview: 2,
      encoding: "UTF-8",
      delimitersToGuess: [",", ";", "\t", "|"],
      complete({ data, errors }) {
        setReading(false);
        const headers = data[0]?.map((cell) => cell.trim());
        if (!headers?.length || headers.some((h) => !h || h.includes("\0") || h.includes("\uFFFD")) ||
          errors.some((e) => e.type === "Quotes")) {
          setError("Choose a UTF-8 CSV with a header for every column.");
          return;
        }
        if (new Set(headers).size !== headers.length) {
          setError("Each CSV header must be unique. Rename duplicate columns and try again.");
          return;
        }
        setPreview({ file, headers, sample: data[1] ?? [] });
        setMapping(headers.map(guess));
      },
      error() {
        setReading(false);
        setError("Could not read the file. Choose it again.");
      },
    });
  }

  const chosen = mapping.filter(Boolean);
  const issue = !chosen.includes("email") ? "Map one column to Email to continue."
    : new Set(chosen).size !== chosen.length ? "Each field can only be mapped once. Skip duplicate columns." : "";

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!preview || issue || busy) return;
    const columns = Object.fromEntries(preview.headers.map((name, i) => [name, mapping[i]]).filter(([, field]) => field));
    const body = new FormData();
    body.set("file", preview.file);
    body.set("sender_account_id", String(sender.id));
    body.set("column_mapping", JSON.stringify(columns));
    setBusy(true);
    setError("");
    try {
      const result = await request<Summary>("/prospects/import", {
        method: "POST", body, signal: AbortSignal.timeout(125000),
      });
      if (![result.total, result.imported, result.invalid, result.duplicate].every(Number.isInteger)) {
        throw new Error("Could not confirm import counts. Refresh the list before retrying.");
      }
      onImported(result);
    } catch (cause) {
      setBusy(false);
      setError(cause instanceof Error ? cause.message : "Import failed.");
    }
  }

  return (
    <form className="space-y-5" onSubmit={submit}>
      <h1 className="text-title">Import prospects</h1>
      <p className="break-words rounded-dialog bg-lemon-50 px-4 py-3">
        Valid rows will be saved directly to <strong>{sender.email}</strong>. Existing emails for this sender will be skipped.
      </p>
      <label className="block font-medium">
        CSV file
        <input type="file" disabled={reading || busy} accept=".csv,text/csv" required
          className="mt-2 block w-full rounded-control border border-divider p-3 font-normal file:mr-3 file:cursor-pointer file:rounded-control file:bg-sidebar file:px-3 file:py-2"
          onChange={(e) => read(e.target.files?.[0])} />
      </label>
      {reading && <p role="status">Reading columns...</p>}
      {preview && (
        <fieldset disabled={busy} className="min-w-0">
          <legend className="mb-2 text-identity">Map columns</legend>
          <p className="mb-4 text-muted">Only Email is required. Check the suggested matches before importing.</p>
          <div className="divide-y divide-divider rounded-dialog border border-divider">
            <div className="hidden grid-cols-3 gap-4 bg-canvas px-4 py-3 text-label text-muted lg:grid">
              <span>CSV column</span><span>First row</span><span>Prospect field</span>
            </div>
            {preview.headers.map((header, i) => (
              <div key={header} className="grid items-center gap-2 px-4 py-3 lg:grid-cols-3 lg:gap-4">
                <label className="break-all font-medium" htmlFor={"column-" + i}>{header}</label>
                <span className="line-clamp-2 break-all text-muted">{preview.sample[i] || "—"}</span>
                <select className="field" id={"column-" + i} value={mapping[i]}
                  onChange={(event) => {
                    setError("");
                    setMapping(mapping.map((field, index) => index === i ? event.target.value : field));
                  }}>
                  <option value="">Skip column</option>
                  {Object.entries(fields).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                </select>
              </div>
            ))}
          </div>
          {issue && <p role="status" className="mt-3 text-warning">{issue}</p>}
        </fieldset>
      )}
      {error && <p role="alert" className="rounded-control bg-danger-subtle p-4 text-danger">{error}</p>}
      <div className="flex flex-wrap justify-end gap-3">
        <button className="btn btn-secondary" type="button" disabled={busy} onClick={onCancel}>Cancel</button>
        <button className="btn btn-primary" type="submit" aria-live="polite" disabled={!preview || !!issue || busy}>
          {busy ? "Importing..." : "Import prospects"}
        </button>
      </div>
    </form>
  );
}
