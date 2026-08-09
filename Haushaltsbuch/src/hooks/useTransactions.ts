import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import type { Transaction, TransactionType } from "../types";

export interface TransactionFilters {
  from?: string;
  to?: string;
  accountId?: string;
  categoryId?: string;
  type?: TransactionType;
}

export interface TransactionInput {
  account_id: string;
  transfer_to_account_id?: string | null;
  category_id?: string | null;
  type: TransactionType;
  amount: number;
  date: string;
  note?: string | null;
}

export function useTransactions(filters: TransactionFilters = {}) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    let query = supabase.from("transactions").select("*").order("date", { ascending: false });

    if (filters.from) query = query.gte("date", filters.from);
    if (filters.to) query = query.lte("date", filters.to);
    if (filters.accountId) query = query.eq("account_id", filters.accountId);
    if (filters.categoryId) query = query.eq("category_id", filters.categoryId);
    if (filters.type) query = query.eq("type", filters.type);

    const { data, error: fetchError } = await query;
    if (fetchError) setError(fetchError.message);
    else setTransactions(data as Transaction[]);
    setLoading(false);
  }, [filters.from, filters.to, filters.accountId, filters.categoryId, filters.type]);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  async function createTransaction(input: TransactionInput) {
    const { error: insertError } = await supabase
      .from("transactions")
      .insert(input);
    if (insertError) return { error: insertError.message };
    await refetch();
    return { error: null };
  }

  async function updateTransaction(id: string, input: Partial<TransactionInput>) {
    const { error: updateError } = await supabase
      .from("transactions")
      .update(input)
      .eq("id", id);
    if (updateError) return { error: updateError.message };
    await refetch();
    return { error: null };
  }

  async function deleteTransaction(id: string) {
    const { error: deleteError } = await supabase
      .from("transactions")
      .delete()
      .eq("id", id);
    if (deleteError) return { error: deleteError.message };
    await refetch();
    return { error: null };
  }

  return {
    transactions,
    loading,
    error,
    refetch,
    createTransaction,
    updateTransaction,
    deleteTransaction,
  };
}
