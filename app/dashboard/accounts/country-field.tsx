import { useEffect, useId, useState } from "react";
import { countriesRequest, requestError } from "./api";

type Props = {
  initial?: string | null;
  onSelect: (country: string) => void;
};

export default function CountryField({ initial, onSelect }: Props) {
  const id = useId();
  const [options, setOptions] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(16000)]);
    countriesRequest(signal)
      .then(rows => { if (!controller.signal.aborted) setOptions(rows); })
      .catch(reason => { if (!controller.signal.aborted) setError(requestError(reason)); });
    return () => controller.abort();
  }, [attempt]);

  return (
    <div>
      <label className="font-medium" htmlFor={id}>Country</label>
      <input className="field mt-2" id={id} name="country" list={id + "-options"}
        autoComplete="off" required disabled={!options.length} defaultValue={initial ?? ""}
        placeholder={options.length || error ? "Search countries" : "Loading countries..."}
        onChange={event => {
          const input = event.currentTarget;
          const value = input.value.trim().toLowerCase();
          const country = options.find(option => option.toLowerCase() === value);
          input.setCustomValidity(country ? "" : "Choose a country from the list.");
          onSelect(country ?? "");
        }} />
      <datalist id={id + "-options"}>
        {options.map(country => <option key={country} value={country} />)}
      </datalist>
      {error && <div role="alert" className="mt-2 text-label text-danger">
        Could not load countries. {error}{" "}
        <button type="button" className="cursor-pointer underline"
          onClick={() => { setError(""); setAttempt(n => n + 1); }}>Retry</button>
      </div>}
    </div>
  );
}
