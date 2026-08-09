export type AccountType =
  | "girokonto"
  | "kreditkarte"
  | "tagesgeld"
  | "bargeld"
  | "sonstiges";

export type TransactionType = "income" | "expense" | "transfer";

export interface Account {
  id: string;
  user_id: string;
  name: string;
  type: AccountType;
  starting_balance: number;
  archived: boolean;
  created_at: string;
}

export interface Category {
  id: string;
  user_id: string;
  name: string;
  type: "income" | "expense";
  color: string | null;
  is_default: boolean;
  created_at: string;
}

export interface Budget {
  id: string;
  user_id: string;
  category_id: string;
  monthly_limit: number;
  created_at: string;
}

export interface RecurringTemplate {
  id: string;
  user_id: string;
  account_id: string;
  transfer_to_account_id: string | null;
  category_id: string | null;
  type: TransactionType;
  amount: number;
  note: string | null;
  interval_unit: "monthly";
  day_of_month: number;
  start_date: string;
  end_date: string | null;
  last_generated_date: string | null;
  active: boolean;
}

export interface Transaction {
  id: string;
  user_id: string;
  account_id: string;
  transfer_to_account_id: string | null;
  category_id: string | null;
  type: TransactionType;
  amount: number;
  date: string;
  note: string | null;
  recurring_template_id: string | null;
  created_at: string;
}

export const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  girokonto: "Girokonto",
  kreditkarte: "Kreditkarte",
  tagesgeld: "Tagesgeld",
  bargeld: "Bargeld",
  sonstiges: "Sonstiges",
};
