import { useEffect, useState } from "react";
import { isReady } from "./api";
import { ImportPage } from "./ImportPage";
import { TransactionsPage } from "./TransactionsPage";

type Page = "transactions" | "import";

const pageFromAddress = (): Page => (location.hash === "#import" ? "import" : "transactions");

export function App() {
  const [ready, setReady] = useState(false);
  const [page, setPage] = useState(pageFromAddress);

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
    const update = () => setPage(pageFromAddress());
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
          <a href="#transactions" aria-current={page === "transactions" ? "page" : undefined}>
            Transactions
          </a>
          <a href="#import" aria-current={page === "import" ? "page" : undefined}>
            Import
          </a>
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
        ) : (
          <TransactionsPage />
        )}
      </main>
    </>
  );
}
