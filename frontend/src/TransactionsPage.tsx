import { useEffect, useState } from "react";
import {
  type Bucket,
  type Filters,
  LABELS,
  type Label,
  loadBuckets,
  loadTransactions,
  PAGE_SIZE,
  type Transaction,
  type TransactionPage,
} from "./api";
import { DetailsDialog } from "./DetailsDialog";
import { displayName, formatConfidence, formatCount, formatDate, formatEuro } from "./format";
import { currentYear, periods } from "./periods";

const SEARCH_DELAY_MS = 200;
const MESSAGE_MS = 8000;
const NO_FILTERS: Filters = { from: "", to: "", label: "", bucket: "", search: "" };

export function TransactionsPage({ bucket }: { bucket: string }) {
  const [filters, setFilters] = useState<Filters>(() => {
    // Links to a bucket cover all years, so that nothing is missed.
    if (bucket) return { ...NO_FILTERS, bucket };
    const { from, to } = currentYear(new Date());
    return { ...NO_FILTERS, from, to };
  });
  const [page, setPage] = useState<TransactionPage | null>(null);
  const [error, setError] = useState("");
  const [loadingMore, setLoadingMore] = useState(false);
  const [openId, setOpenId] = useState<number | null>(null);
  const [buckets, setBuckets] = useState<Bucket[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadBuckets().then(setBuckets, (reason: Error) => setError(reason.message));
  }, []);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), MESSAGE_MS);
    return () => clearTimeout(timer);
  }, [message]);

  useEffect(() => {
    const abort = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const loaded = await loadTransactions(filters, 0, abort.signal);
        setPage(loaded);
        setError("");
      } catch (reason) {
        if (!abort.signal.aborted) setError((reason as Error).message);
      }
    }, filters.search ? SEARCH_DELAY_MS : 0);
    return () => {
      clearTimeout(timer);
      abort.abort();
      setLoadingMore(false);
    };
  }, [filters]);

  async function showMore() {
    if (!page) return;
    const before = page;
    setLoadingMore(true);
    try {
      const next = await loadTransactions(filters, before.items.length, new AbortController().signal);
      // Ignore the answer if the filters changed in the meantime.
      setPage((now) => (now === before ? { ...next, items: [...before.items, ...next.items] } : now));
      setError("");
    } catch (reason) {
      setError((reason as Error).message);
    }
    setLoadingMore(false);
  }

  async function bucketChosen(text: string) {
    setOpenId(null);
    setMessage(text);
    const before = page;
    try {
      const shown = Math.max(before?.items.length ?? 0, PAGE_SIZE);
      const reloaded = await loadTransactions(filters, 0, new AbortController().signal, shown);
      setPage((now) => (now === before ? reloaded : now));
    } catch (reason) {
      setError((reason as Error).message);
    }
  }

  const change = (values: Partial<Filters>) => setFilters((now) => ({ ...now, ...values }));

  if (error && !page) return <p className="message error" role="alert">{error}</p>;
  if (!page) return null;
  if (page.stored === 0) {
    return (
      <div className="notice">
        <h1>No transactions yet</h1>
        <p>Import a transaction export from Trade Republic to see your spending here.</p>
        <a className="button" href="#import">
          Import a file
        </a>
      </div>
    );
  }

  return (
    <>
      <h1>Transactions</h1>
      <FilterRow buckets={buckets} filters={filters} change={change} />
      {error && <p className="message error" role="alert">{error}</p>}
      <dl className="totals">
        <Total name="Spending" amount={page.totals.spending} />
        <Total name="Refunds" amount={page.totals.refunds} />
        <Total name="Spending after refunds" amount={page.totals.after_refunds} />
      </dl>
      {page.matching === 0 ? (
        <div className="notice small">
          <p>No transactions match these filters.</p>
          <button type="button" onClick={() => setFilters(NO_FILTERS)}>
            Clear filters
          </button>
        </div>
      ) : (
        <>
          <TransactionTable items={page.items} open={setOpenId} />
          <div className="more">
            <span role="status">
              {formatCount(page.items.length)} of {formatCount(page.matching)} transactions
            </span>
            {page.items.length < page.matching && (
              <button type="button" onClick={showMore} disabled={loadingMore}>
                Show more
              </button>
            )}
          </div>
        </>
      )}
      {openId !== null && (
        <DetailsDialog id={openId} buckets={buckets} chosen={bucketChosen} close={() => setOpenId(null)} />
      )}
      <p className="toast" role="status">
        {message}
      </p>
    </>
  );
}

function FilterRow({
  buckets,
  filters,
  change,
}: {
  buckets: Bucket[];
  filters: Filters;
  change: (values: Partial<Filters>) => void;
}) {
  return (
    <div className="filters" role="search">
      <div className="periods" role="group" aria-label="Period">
        {periods(new Date()).map(({ name, from, to }) => (
          <button
            key={name}
            type="button"
            aria-pressed={filters.from === from && filters.to === to}
            onClick={() => change({ from, to })}
          >
            {name}
          </button>
        ))}
      </div>
      <label>
        From
        <input type="date" value={filters.from} onChange={(e) => change({ from: e.target.value })} />
      </label>
      <label>
        To
        <input type="date" value={filters.to} onChange={(e) => change({ to: e.target.value })} />
      </label>
      <label>
        Label
        <select value={filters.label} onChange={(e) => change({ label: e.target.value as Label | "" })}>
          <option value="">All labels</option>
          {Object.entries(LABELS).map(([value, name]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Bucket
        <select value={filters.bucket} onChange={(e) => change({ bucket: e.target.value })}>
          <option value="">All buckets</option>
          <option value="unsure">Not sure</option>
          {buckets.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <label className="search">
        Search
        <input
          type="search"
          maxLength={200}
          placeholder="Name or description"
          value={filters.search}
          onChange={(e) => change({ search: e.target.value })}
        />
      </label>
    </div>
  );
}

function Total({ name, amount }: { name: string; amount: string }) {
  return (
    <div>
      <dt>{name}</dt>
      <dd>{formatEuro(amount)}</dd>
    </div>
  );
}

function TransactionTable({ items, open }: { items: Transaction[]; open: (id: number) => void }) {
  return (
    <table className="transactions">
      <thead>
        <tr>
          <th>Date</th>
          <th>Name</th>
          <th>Description</th>
          <th>Bucket</th>
          <th>Label</th>
          <th className="amount">Total</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr key={item.id} onClick={() => open(item.id)}>
            <td className="date">{formatDate(item.date)}</td>
            <td>
              {/* The button makes the row reachable by keyboard; its click bubbles to the row. */}
              <button type="button" className="link">
                {displayName(item)}
              </button>
            </td>
            <td className="description">{item.name && item.description !== item.name ? item.description : ""}</td>
            <td>
              <BucketCell item={item} />
            </td>
            <td>
              <span className={`label ${item.label}`}>{LABELS[item.label]}</span>
            </td>
            <td className="amount">{formatEuro(item.total)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function BucketCell({ item }: { item: Transaction }) {
  if (!item.bucket) return null;
  return (
    <>
      {item.bucket}{" "}
      {item.bucket_source === "user" && <span className="source">your choice</span>}
      {item.bucket_source === "unsure" && <span className="label needs_review">Not sure</span>}
      {item.confidence !== null && <span className="source">{formatConfidence(item.confidence)}</span>}
    </>
  );
}
