import { useEffect, useRef, useState } from "react";
import { type Bucket, chooseBucket, LABELS, loadDetails, type TransactionDetails } from "./api";
import { displayName, formatConfidence, formatCount, formatDate, formatEuro, transactionCount } from "./format";

export function choiceMessage(bucket: string | null, { chosen, moved }: { chosen: number; moved: number }): string {
  const saved = chosen > 1 ? `Saved ${transactionCount(chosen)} in ${bucket}.` : `Saved in ${bucket}.`;
  const others = `${formatCount(moved)} other ${moved === 1 ? "transaction" : "transactions"}`;
  return (bucket ? saved : "The app decides again.") + (moved ? ` The app also moved ${others}.` : "");
}

interface Props {
  id: number;
  buckets: Bucket[];
  chosen: (message: string) => void;
  close: () => void;
}

export function DetailsDialog({ id, buckets, chosen, close }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [details, setDetails] = useState<TransactionDetails | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    dialog.current?.showModal();
    const abort = new AbortController();
    loadDetails(id, abort.signal).then(setDetails, (reason: Error) => {
      if (!abort.signal.aborted) setError(reason.message);
    });
    return () => abort.abort();
  }, [id]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="details-title"
      onClose={close}
      onClick={(event) => event.target === dialog.current && dialog.current.close()}
    >
      <div className="details">
        <header>
          <h2 id="details-title">{details ? displayName(details) : "Transaction"}</h2>
          <button type="button" onClick={() => dialog.current?.close()}>
            Close
          </button>
        </header>
        {error && <p className="message error" role="alert">{error}</p>}
        {details && (
          <>
            <p className="summary">
              <strong>{formatEuro(details.total)}</strong>
              <span>{formatDate(details.date)}</span>
              <span className={`label ${details.label}`}>{LABELS[details.label]}</span>
            </p>
            {details.bucket_id !== null && <BucketChoice details={details} buckets={buckets} chosen={chosen} />}
            <h3>Original values from the export</h3>
            <dl className="raw">
              {Object.entries(details.raw).map(([column, value]) => (
                <div key={column}>
                  <dt>{column}</dt>
                  <dd>{value || <span className="empty">empty</span>}</dd>
                </div>
              ))}
            </dl>
          </>
        )}
      </div>
    </dialog>
  );
}

function BucketChoice({ details, buckets, chosen }: { details: TransactionDetails } & Pick<Props, "buckets" | "chosen">) {
  const [wholeShop, setWholeShop] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const nameOf = (id: number) => buckets.find((bucket) => bucket.id === id)?.name ?? "";
  const suggestions = details.suggestions ?? [];
  const others = buckets.filter(({ id }) => !suggestions.some((s) => s.bucket_id === id));
  const current = nameOf(details.bucket_id!);

  async function choose(bucket: number | null) {
    setSaving(true);
    setError("");
    try {
      const result = await chooseBucket(details.id, bucket, wholeShop && bucket !== null);
      chosen(choiceMessage(bucket === null ? null : nameOf(bucket), result));
    } catch (reason) {
      setError((reason as Error).message);
      setSaving(false);
    }
  }

  const state = {
    user: `You chose ${current}.`,
    model: `The app chose ${current}.`,
    unsure: `The app is not sure, so this is in ${current}.`,
  }[details.bucket_source!];

  return (
    <section className="choice" aria-labelledby="choice-title">
      <h3 id="choice-title">Bucket</h3>
      <p>
        {state} Pick one to confirm or correct it; the app learns from it.{" "}
        {details.bucket_source === "user" && (
          <button type="button" className="undo" disabled={saving} onClick={() => choose(null)}>
            Let the app decide
          </button>
        )}
      </p>
      {details.undecided_in_shop > 0 && (
        <label className="whole-shop">
          <input type="checkbox" checked={wholeShop} onChange={(e) => setWholeShop(e.target.checked)} />
          Also apply to {formatCount(details.undecided_in_shop)} other undecided{" "}
          {details.undecided_in_shop === 1 ? "transaction" : "transactions"} from {details.name}
        </label>
      )}
      {suggestions.length > 0 && (
        <div className="suggestions" role="group" aria-label="Suggestions">
          {suggestions.map(({ bucket_id, confidence }) => (
            <button key={bucket_id} type="button" disabled={saving} onClick={() => choose(bucket_id)}>
              <span>{nameOf(bucket_id)}</span>
              <span className="confidence">{formatConfidence(confidence)}</span>
              <progress value={confidence} aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
      <div className="others" role="group" aria-label="Other buckets">
        {others.map(({ id, name }) => (
          <button key={id} type="button" disabled={saving} onClick={() => choose(id)}>
            {name}
          </button>
        ))}
      </div>
      {error && (
        <p className="message error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
