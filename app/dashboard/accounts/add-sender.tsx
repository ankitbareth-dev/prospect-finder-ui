"use client";

import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { accountsRequest, requestError } from "./api";
import CountryField from "./country-field";
import type { Sender } from "./sender";

type Props = {
  senders: Sender[];
  onClose: () => void;
  onAdded: (sender: Sender) => void;
};

export default function AddSender({ senders, onClose, onAdded }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [country, setCountry] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !country) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const email = String(fields.get("email")).trim().toLowerCase();
    const display_name = String(fields.get("display_name")).trim();
    if (!display_name) return setError("Enter a display name.");
    if (senders.some((row) => row.email.toLowerCase() === email)) {
      return setError("This Gmail account has already been added.");
    }

    const password = form.elements.namedItem("app_password") as HTMLInputElement;
    const app_password = password.value.replaceAll(" ", "");
    password.value = "";
    setError("");
    setBusy(true);
    try {
      const [sender] = await accountsRequest(AbortSignal.timeout(65000), {
        email, display_name, app_password, country,
      });
      dialog.current?.close();
      onAdded(sender);
    } catch (cause) {
      setError(requestError(cause));
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="add-title"
      className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-dialog bg-surface text-ink shadow-overlay backdrop:bg-ink/35"
      onCancel={(event) => { if (busy) event.preventDefault(); }}
      onClose={onClose}
    >
      <form method="dialog" className="space-y-5 p-6 sm:p-8" onSubmit={submit}
        onChange={() => setError("")}>
        <h2 className="text-title" id="add-title">Add Gmail account</h2>
        <fieldset className="space-y-4" disabled={busy}>
          <label className="block font-medium">
            Display name
            <input className="field mt-2 font-normal" name="display_name"
              autoComplete="name" placeholder="Alex Morgan" required maxLength={128} />
          </label>
          <label className="block font-medium">
            Gmail address
            <input className="field mt-2 font-normal" name="email" type="email"
              autoComplete="email" placeholder="alex@gmail.com" required
              pattern=".+@[Gg][Mm][Aa][Ii][Ll][.][Cc][Oo][Mm]" title="Use a @gmail.com address" />
          </label>
          <CountryField onSelect={setCountry} />
          <div>
            <div className="flex flex-wrap items-center justify-between gap-1">
              <label htmlFor="app-password" className="font-medium">Google App Password</label>
              <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noreferrer"
                className="text-label text-focus underline underline-offset-2">Create one</a>
            </div>
            <input id="app-password" className="field mt-2" type="password"
              name="app_password" autoComplete="off" placeholder="xxxx xxxx xxxx xxxx"
              required pattern="( *[a-zA-Z0-9]){16} *" title="Use 16 letters or digits, with optional spaces"
              aria-describedby="password-help" />
            <p id="password-help" className="mt-2 text-label text-muted">
              Use the 16-character code from Google. Keep your regular password private.
            </p>
          </div>
        </fieldset>
        <p className="rounded-control bg-lemon-50 p-3 text-muted">
          Verification sends a test email from this account to the configured test recipient.
        </p>
        {error && <p role="alert" className="rounded-control bg-danger-subtle p-3 text-danger">{error}</p>}
        <div className="flex flex-wrap justify-end gap-3">
          <button type="button" className="btn btn-secondary" disabled={busy}
            onClick={() => dialog.current?.close()}>Cancel</button>
          <button className="btn btn-primary" type="submit" disabled={busy || !country} aria-live="polite">
            {busy && <span aria-hidden="true" className="size-4 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin" />}
            {busy ? "Verifying..." : "Verify and add"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
