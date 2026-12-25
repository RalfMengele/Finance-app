import { useEffect, useState } from "react";
import { isReady } from "./api";
import { BucketsPage } from "./BucketsPage";
import { ImportPage } from "./ImportPage";
import { TransactionsPage } from "./TransactionsPage";

const PAGES = { transactions: "Transactions", buckets: "Buckets", import: "Import" };
type Page = keyof typeof PAGES;

/** "#transactions/unsure" opens the transactions page with that bucket filter. */
function placeFromAddress(): { page: Page; bucket: string } {
  const [page, bucket = ""] = location.hash.slice(1).split("/");
  return { page: page in PAGES ? (page as Page) : "transactions", bucket };
}

export function App() {
  const [ready, setReady] = useState(false);
  const [{ page, bucket }, setPlace] = useState(placeFromAddress);

  useEffect(() => {
    if (ready) return;
    let stopped = false;
    const check = async () => {
      const result = await isReady();
      if (stopped) return;
      if (result) setReady(true);
      else timer = window.setTimeout(check, 1000);
    };
    let timer = window.setTimeout(check, 0);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [ready]);

  useEffect(() => {
    const update = () => setPlace(placeFromAddress());
    addEventListener("hashchange", update);
    return () => removeEventListener("hashchange", update);
  }, []);

  return (
    <>
      <header className="top">
        <span className="brand">
          <img src="/icon.svg" alt="" width="26" height="26" />
          Finance App
        </span>
        <nav>
          {Object.entries(PAGES).map(([key, name]) => (
            <a key={key} href={`#${key}`} aria-current={page === key ? "page" : undefined}>
              {name}
            </a>
          ))}
        </nav>
      </header>
      <main>
        {!ready ? (
          <div className="notice" role="status">
            <h1>The app is starting</h1>
            <p>This page opens by itself as soon as the database is ready.</p>
          </div>
        ) : page === "import" ? (
          <ImportPage />
        ) : page === "buckets" ? (
          <BucketsPage />
        ) : (
          <TransactionsPage key={bucket} bucket={bucket} />
        )}
      </main>
    </>
  );
}
