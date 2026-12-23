import { useEffect, useRef, useState } from "react";
import { LABELS, loadDetails, type TransactionDetails } from "./api";
import { displayName, formatDate, formatEuro } from "./format";

export function DetailsDialog({ id, close }: { id: number; close: () => void }) {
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
