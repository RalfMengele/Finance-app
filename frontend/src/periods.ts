export interface Period {
  name: string;
  from: string;
  to: string;
}

function iso(year: number, month: number, day: number): string {
  // Date.UTC accepts month -1 and day 0, which gives the previous year and the last day of a month.
  return new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
}

export function periods(today: Date): Period[] {
  const year = today.getFullYear();
  const month = today.getMonth();
  return [
    { name: "This month", from: iso(year, month, 1), to: iso(year, month + 1, 0) },
    { name: "Last month", from: iso(year, month - 1, 1), to: iso(year, month, 0) },
    { name: "This year", from: iso(year, 0, 1), to: iso(year, 11, 31) },
    { name: "Last year", from: iso(year - 1, 0, 1), to: iso(year - 1, 11, 31) },
    { name: "All", from: "", to: "" },
  ];
}

export function currentYear(today: Date): Period {
  return periods(today).find((period) => period.name === "This year")!;
}
