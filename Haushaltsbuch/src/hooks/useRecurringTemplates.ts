import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import type { RecurringTemplate, TransactionType } from "../types";

export interface RecurringTemplateInput {
  account_id: string;
  transfer_to_account_id?: string | null;
  category_id?: string | null;
  type: TransactionType;
  amount: number;
  note?: string | null;
  day_of_month: number;
  start_date: string;
  end_date?: string | null;
  active?: boolean;
}

export function useRecurringTemplates() {
  const [templates, setTemplates] = useState<RecurringTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    const { data, error: fetchError } = await supabase
      .from("recurring_transaction_templates")
      .select("*")
      .order("created_at", { ascending: true });
    if (fetchError) setError(fetchError.message);
    else setTemplates(data as RecurringTemplate[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  async function createTemplate(input: RecurringTemplateInput) {
    const { error: insertError } = await supabase
      .from("recurring_transaction_templates")
      .insert({ ...input, interval_unit: "monthly" });
    if (insertError) return { error: insertError.message };
    await refetch();
    return { error: null };
  }

  async function updateTemplate(id: string, input: Partial<RecurringTemplateInput>) {
    const { error: updateError } = await supabase
      .from("recurring_transaction_templates")
      .update(input)
      .eq("id", id);
    if (updateError) return { error: updateError.message };
    await refetch();
    return { error: null };
  }

  async function deleteTemplate(id: string) {
    const { error: deleteError } = await supabase
      .from("recurring_transaction_templates")
      .delete()
      .eq("id", id);
    if (deleteError) return { error: deleteError.message };
    await refetch();
    return { error: null };
  }

  return {
    templates,
    loading,
    error,
    refetch,
    createTemplate,
    updateTemplate,
    deleteTemplate,
  };
}
