import { useEffect, useState } from "react";
import { type Filters, LABELS, type Label, loadTransactions, type Transaction, type TransactionPage } from "./api";
import { DetailsDialog } from "./DetailsDialog";
import { displayName, formatCount, formatDate, formatEuro } from "./format";
import { currentYear, periods } from "./periods";

const SEARCH_DELAY_MS = 200;
const NO_FILTERS: Filters = { from: "", to: "", label: "", search: "" };

export function TransactionsPage() {
  const [filters, setFilters] = useState<Filters>(() => {
    const { from, to } = currentYear(new Date());
    return { ...NO_FILTERS, from, to };
  });
  const [page, setPage] = useState<TransactionPage | null>(null);
  const [error, setError] = useState("");
  const [loadingMore, setLoadingMore] = useState(false);
  const [openId, setOpenId] = useState<number | null>(null);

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
      <FilterRow filters={filters} change={change} />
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
      {openId !== null && <DetailsDialog id={openId} close={() => setOpenId(null)} />}
    </>
  );
}

function FilterRow({ filters, change }: { filters: Filters; change: (values: Partial<Filters>) => void }) {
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
              <span className={`label ${item.label}`}>{LABELS[item.label]}</span>
            </td>
            <td className="amount">{formatEuro(item.total)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
