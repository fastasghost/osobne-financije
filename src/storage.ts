import type { AppSettings, Transaction } from "./types";

const TX_KEY = "of-transactions";
const SETTINGS_KEY = "of-settings";

export const MAX_STANDARD_DAILY_LIMIT = 200;

export const defaultSettings = (): AppSettings => ({
  monthlySalary: 0,
  dailyLimit: MAX_STANDARD_DAILY_LIMIT,
  dailyLimitRaisedAbove200: false,
});

export function loadTransactions(): Transaction[] {
  try {
    const raw = localStorage.getItem(TX_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Transaction[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveTransactions(txs: Transaction[]): void {
  localStorage.setItem(TX_KEY, JSON.stringify(txs));
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaultSettings();
    const parsed = JSON.parse(raw) as AppSettings;
    return { ...defaultSettings(), ...parsed };
  } catch {
    return defaultSettings();
  }
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}