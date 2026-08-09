import type { Account, Transaction } from "../types";

export function computeAccountBalance(account: Account, transactions: Transaction[]): number {
  let balance = account.starting_balance;
  for (const tx of transactions) {
    if (tx.type === "income" && tx.account_id === account.id) balance += tx.amount;
    else if (tx.type === "expense" && tx.account_id === account.id) balance -= tx.amount;
    else if (tx.type === "transfer") {
      if (tx.account_id === account.id) balance -= tx.amount;
      if (tx.transfer_to_account_id === account.id) balance += tx.amount;
    }
  }
  return balance;
}

export function computeAllAccountBalances(
  accounts: Account[],
  transactions: Transaction[],
): Map<string, number> {
  return new Map(accounts.map((a) => [a.id, computeAccountBalance(a, transactions)]));
}

export function computeNetWorth(accounts: Account[], transactions: Transaction[]): number {
  let total = 0;
  for (const [, balance] of computeAllAccountBalances(accounts, transactions)) {
    total += balance;
  }
  return total;
}

export function isInMonth(dateIso: string, year: number, month: number): boolean {
  const d = new Date(`${dateIso}T00:00:00`);
  return d.getFullYear() === year && d.getMonth() === month;
}

export function computeMonthSummary(
  transactions: Transaction[],
  year: number,
  month: number,
): { income: number; expense: number } {
  let income = 0;
  let expense = 0;
  for (const tx of transactions) {
    if (!isInMonth(tx.date, year, month)) continue;
    if (tx.type === "income") income += tx.amount;
    else if (tx.type === "expense") expense += tx.amount;
  }
  return { income, expense };
}
