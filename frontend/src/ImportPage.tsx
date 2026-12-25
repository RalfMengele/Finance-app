import { type DragEvent, useRef, useState } from "react";
import { type ImportResult, importFile } from "./api";
import { formatCount, formatDate } from "./format";

export function ImportPage() {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ImportResult | null>(null);

  async function start(files: FileList | null) {
    if (!files?.length || busy) return;
    setResult(null);
    setError("");
    if (files.length > 1) {
      setError("Import one file at a time.");
      return;
    }
    setBusy(true);
    try {
      setResult(await importFile(files[0]));
    } catch (reason) {
      setError((reason as Error).message);
    }
    setBusy(false);
    // Allows choosing the same file again.
    if (input.current) input.current.value = "";
  }

  function drop(event: DragEvent) {
    event.preventDefault();
    setOver(false);
    start(event.dataTransfer.files);
  }

  return (
    <>
      <h1>Import</h1>
      <p className="intro">
        In the Trade Republic app, create a transaction export and copy the CSV file to this PC. You can import
        overlapping periods; transactions that are already here are not added twice.
      </p>
      <div
        className={over ? "drop over" : "drop"}
        onDragOver={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={drop}
      >
        <label className="button">
          {busy ? "Importing…" : "Choose a CSV file"}
          <input ref={input} type="file" accept=".csv,text/csv" disabled={busy} onChange={(e) => start(e.target.files)} />
        </label>
        <span>or drop it here</span>
      </div>
      {error && (
        <p className="message error" role="alert">
          {error}
        </p>
      )}
      {result && <Result result={result} />}
    </>
  );
}

function Result({ result }: { result: ImportResult }) {
  const { counts } = result;
  return (
    <section aria-labelledby="result-title">
      <h2 id="result-title" role="status">
        {formatCount(result.rows)} {result.rows === 1 ? "row" : "rows"} read from {result.file_name}
      </h2>
      <dl className="totals">
        <Count name="Added" count={counts.added} />
        <Count name="Already imported" count={counts.already_imported} />
        <Count name="Conflicts" count={counts.conflicts} />
        <Count name="Not imported" count={counts.not_imported} />
      </dl>

      {result.sorting.sorted + result.sorting.unsure > 0 && (
        <p>
          {formatCount(result.sorting.sorted)} sorted into buckets, {formatCount(result.sorting.unsure)} not sure.{" "}
          {result.sorting.unsure > 0 && <a href="#transactions/unsure">Check the ones the app is not sure about</a>}
        </p>
      )}

      {result.unknown_types.length > 0 && (
        <div className="message warning">
          <h3>Unknown transaction types</h3>
          <p>These were added with the label Needs review and are not counted as spending.</p>
          <ul>
            {result.unknown_types.map(({ category, type, rows }) => (
              <li key={`${category} ${type}`}>
                {category} / {type}: {formatCount(rows)} {rows === 1 ? "row" : "rows"}
              </li>
            ))}
          </ul>
        </div>
      )}

      {result.errors.length > 0 && (
        <>
          <h3>Rows that were not imported</h3>
          <table>
            <thead>
              <tr>
                <th>Line</th>
                <th>Reason</th>
              </tr>
            </thead>
            <tbody>
              {result.errors.map(({ line, reason }) => (
                <tr key={line}>
                  <td>{line}</td>
                  <td>{reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {result.conflicts.length > 0 && (
        <>
          <h3>Conflicts</h3>
          <p>The file has different values for these stored transactions. The stored values were kept.</p>
          <table>
            <thead>
              <tr>
                <th>Line</th>
                <th>Date</th>
                <th>Name</th>
                <th>Differences</th>
              </tr>
            </thead>
            <tbody>
              {result.conflicts.map((conflict) => (
                <tr key={conflict.line}>
                  <td>{conflict.line}</td>
                  <td className="date">{formatDate(conflict.date)}</td>
                  <td>{conflict.name}</td>
                  <td>
                    {conflict.differences.map((d) => (
                      <div key={d.column}>
                        {d.column}: stored “{d.stored}”, file “{d.new}”
                      </div>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      <a className="button" href="#transactions">
        View transactions
      </a>
    </section>
  );
}

function Count({ name, count }: { name: string; count: number }) {
  return (
    <div>
      <dt>{name}</dt>
      <dd>{formatCount(count)}</dd>
    </div>
  );
}
