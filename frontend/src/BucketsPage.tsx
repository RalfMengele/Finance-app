import { type FormEvent, useEffect, useRef, useState } from "react";
import { addBucket, type Bucket, deleteBucket, loadBuckets, renameBucket } from "./api";
import { formatCount, transactionCount } from "./format";

const MAX_NAME = 40;

export function BucketsPage() {
  const [buckets, setBuckets] = useState<Bucket[] | null>(null);
  const [error, setError] = useState("");
  const [newName, setNewName] = useState("");
  const [renaming, setRenaming] = useState<{ id: number; name: string } | null>(null);
  const [deleting, setDeleting] = useState<Bucket | null>(null);

  useEffect(() => {
    loadBuckets().then(setBuckets, (reason: Error) => setError(reason.message));
  }, []);

  /** Saves a change and shows the new list. Returns whether it worked. */
  async function save(change: Promise<unknown>): Promise<boolean> {
    try {
      await change;
      setBuckets(await loadBuckets());
      setError("");
      return true;
    } catch (reason) {
      setError((reason as Error).message);
      return false;
    }
  }

  async function add(event: FormEvent) {
    event.preventDefault();
    if (await save(addBucket(newName))) setNewName("");
  }

  async function rename(event: FormEvent) {
    event.preventDefault();
    if (renaming && (await save(renameBucket(renaming.id, renaming.name)))) setRenaming(null);
  }

  return (
    <>
      <h1>Buckets</h1>
      <p className="intro">
        The app sorts your spending and refunds into these buckets. When it is not sure, it uses General expenses.
        Transactions in Not spending do not count in your totals.
      </p>
      <form className="add" onSubmit={add}>
        <label>
          New bucket
          <input value={newName} maxLength={MAX_NAME} required onChange={(e) => setNewName(e.target.value)} />
        </label>
        <button className="button">Add</button>
      </form>
      {error && (
        <p className="message error" role="alert">
          {error}
        </p>
      )}
      {buckets && (
        <table className="buckets">
          <thead>
            <tr>
              <th>Name</th>
              <th className="amount">Transactions</th>
              <th className="amount">Your choices</th>
              <th>
                <span className="hidden">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {buckets.map((bucket) => (
              <tr key={bucket.id}>
                <td>
                  {renaming?.id === bucket.id ? (
                    <form onSubmit={rename}>
                      <input
                        aria-label={`New name for ${bucket.name}`}
                        autoFocus
                        maxLength={MAX_NAME}
                        required
                        value={renaming.name}
                        onChange={(e) => setRenaming({ id: bucket.id, name: e.target.value })}
                      />
                      <button>Save</button>
                      <button type="button" onClick={() => setRenaming(null)}>
                        Cancel
                      </button>
                    </form>
                  ) : (
                    <a href={`#transactions/${bucket.id}`}>{bucket.name}</a>
                  )}
                </td>
                <td className="amount">{formatCount(bucket.transactions)}</td>
                <td className="amount">{formatCount(bucket.chosen)}</td>
                <td className="actions">
                  {bucket.kind === "normal" && (
                    <>
                      <button
                        type="button"
                        aria-label={`Rename ${bucket.name}`}
                        onClick={() => setRenaming({ id: bucket.id, name: bucket.name })}
                      >
                        Rename
                      </button>
                      <button type="button" aria-label={`Delete ${bucket.name}`} onClick={() => setDeleting(bucket)}>
                        Delete
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {deleting && (
        <DeleteDialog
          bucket={deleting}
          close={() => setDeleting(null)}
          confirm={async () => {
            await save(deleteBucket(deleting.id));
            setDeleting(null);
          }}
        />
      )}
    </>
  );
}

function DeleteDialog({ bucket, close, confirm }: { bucket: Bucket; close: () => void; confirm: () => Promise<void> }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => dialog.current?.showModal(), []);

  return (
    <dialog ref={dialog} className="confirm" aria-labelledby="delete-title" onClose={close}>
      <div className="details">
        <h2 id="delete-title">Delete {bucket.name}?</h2>
        <p>
          {bucket.transactions > 0
            ? `The app will sort ${transactionCount(bucket.transactions)} into other buckets.`
            : "No transactions are in this bucket."}
          {bucket.chosen > 0 &&
            ` ${formatCount(bucket.chosen)} of your own choices will be lost. This cannot be undone.`}
        </p>
        <div className="buttons">
          <button type="button" onClick={() => dialog.current?.close()}>
            Cancel
          </button>
          <button
            type="button"
            className="button"
            disabled={busy}
            onClick={() => {
              setBusy(true);
              confirm();
            }}
          >
            Delete bucket
          </button>
        </div>
      </div>
    </dialog>
  );
}
