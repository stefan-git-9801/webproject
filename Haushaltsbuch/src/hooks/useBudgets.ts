import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import type { Budget } from "../types";

export function useBudgets() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    const { data, error: fetchError } = await supabase
      .from("budgets")
      .select("*");
    if (fetchError) setError(fetchError.message);
    else setBudgets(data as Budget[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  async function upsertBudget(categoryId: string, monthlyLimit: number) {
    const { error: upsertError } = await supabase
      .from("budgets")
      .upsert({ category_id: categoryId, monthly_limit: monthlyLimit }, { onConflict: "category_id" });
    if (upsertError) return { error: upsertError.message };
    await refetch();
    return { error: null };
  }

  async function deleteBudget(id: string) {
    const { error: deleteError } = await supabase
      .from("budgets")
      .delete()
      .eq("id", id);
    if (deleteError) return { error: deleteError.message };
    await refetch();
    return { error: null };
  }

  return { budgets, loading, error, refetch, upsertBudget, deleteBudget };
}
