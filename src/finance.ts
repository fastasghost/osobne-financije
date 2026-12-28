import type { Transaction } from "./types";

export function parseDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function sumExpenses(txs: Transaction[], filter: (t: Transaction) => boolean): number {
  return txs
    .filter((t) => t.type === "expense" && filter(t))
    .reduce((s, t) => s + t.amount, 0);
}

export function sumIncome(txs: Transaction[], filter: (t: Transaction) => boolean): number {
  return txs
    .filter((t) => t.type === "income" && filter(t))
    .reduce((s, t) => s + t.amount, 0);
}

export function dailyExpenses(txs: Transaction[], dateKey: string): number {
  return sumExpenses(txs, (t) => t.date === dateKey);
}

export function monthlyExpenses(txs: Transaction[], year: number, month: number): number {
  return sumExpenses(txs, (t) => {
    const [y, m] = t.date.split("-").map(Number);
    return y === year && m === month;
  });
}

export function yearlyExpenses(txs: Transaction[], year: number): number {
  return sumExpenses(txs, (t) => Number(t.date.split("-")[0]) === year);
}

export function yearlyIncome(txs: Transaction[], year: number): number {
  return sumIncome(txs, (t) => Number(t.date.split("-")[0]) === year);
}

export function formatEur(n: number): string {
  return new Intl.NumberFormat("hr-HR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 2,
  }).format(n);
}