import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import type { Account, AccountType } from "../types";

export function useAccounts() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    const { data, error: fetchError } = await supabase
      .from("accounts")
      .select("*")
      .order("created_at", { ascending: true });
    if (fetchError) setError(fetchError.message);
    else setAccounts(data as Account[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  async function createAccount(input: {
    name: string;
    type: AccountType;
    starting_balance: number;
  }) {
    const { error: insertError } = await supabase
      .from("accounts")
      .insert(input);
    if (insertError) return { error: insertError.message };
    await refetch();
    return { error: null };
  }

  async function updateAccount(
    id: string,
    input: Partial<Pick<Account, "name" | "type" | "starting_balance" | "archived">>,
  ) {
    const { error: updateError } = await supabase
      .from("accounts")
      .update(input)
      .eq("id", id);
    if (updateError) return { error: updateError.message };
    await refetch();
    return { error: null };
  }

  async function deleteAccount(id: string) {
    const { error: deleteError } = await supabase
      .from("accounts")
      .delete()
      .eq("id", id);
    if (deleteError) return { error: deleteError.message };
    await refetch();
    return { error: null };
  }

  return { accounts, loading, error, refetch, createAccount, updateAccount, deleteAccount };
}
