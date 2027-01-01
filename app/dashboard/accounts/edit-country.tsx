import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { requestError, updateCountry } from "./api";
import CountryField from "./country-field";
import type { Sender } from "./sender";

type Props = {
  sender: Sender;
  onClose: () => void;
  onSaved: (sender: Sender) => void;
};

export default function EditCountry({ sender, onClose, onSaved }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [country, setCountry] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { dialog.current?.showModal(); }, []);

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !country || country === sender.country) return;
    setBusy(true);
    setError("");
    try {
      const updated = await updateCountry(sender.id, country);
      dialog.current?.close();
      onSaved(updated);
    } catch (reason) {
      setBusy(false);
      setError(requestError(reason));
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="country-title" onClose={onClose}
      onCancel={event => { if (busy) event.preventDefault(); }}
      className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-dialog bg-surface text-ink shadow-overlay backdrop:bg-ink/35">
      <form className="space-y-5 p-6 sm:p-8" onSubmit={submit} onChange={() => setError("")}>
        <div>
          <h2 id="country-title" className="text-title">{sender.country ? "Edit country" : "Assign country"}</h2>
          <p className="mt-1 break-all text-muted">{sender.email}</p>
        </div>
        <fieldset disabled={busy}>
          <CountryField initial={sender.country} onSelect={setCountry} />
        </fieldset>
        {error && <p role="alert" className="rounded-control bg-danger-subtle p-3 text-danger">{error}</p>}
        <div className="flex flex-wrap justify-end gap-3">
          <button type="button" className="btn btn-secondary" disabled={busy}
            onClick={() => dialog.current?.close()}>Cancel</button>
          <button className="btn btn-primary" disabled={busy || !country || country === sender.country}>
            {busy ? "Saving..." : "Save country"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
