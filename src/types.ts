export type TransactionType = "income" | "expense";

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  description: string;
  date: string; // YYYY-MM-DD
}

export interface AppSettings {
  monthlySalary: number;
  dailyLimit: number;
  dailyLimitRaisedAbove200: boolean;
}