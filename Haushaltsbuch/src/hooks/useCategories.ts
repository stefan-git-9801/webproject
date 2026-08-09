import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import type { Category } from "../types";

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    const { data, error: fetchError } = await supabase
      .from("categories")
      .select("*")
      .order("name", { ascending: true });
    if (fetchError) setError(fetchError.message);
    else setCategories(data as Category[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  async function createCategory(input: {
    name: string;
    type: "income" | "expense";
    color?: string | null;
  }) {
    const { data, error: insertError } = await supabase
      .from("categories")
      .insert(input)
      .select("id")
      .single();
    if (insertError) return { error: insertError.message, id: null };
    await refetch();
    return { error: null, id: (data as { id: string }).id };
  }

  async function updateCategory(
    id: string,
    input: Partial<Pick<Category, "name" | "type" | "color">>,
  ) {
    const { error: updateError } = await supabase
      .from("categories")
      .update(input)
      .eq("id", id);
    if (updateError) return { error: updateError.message };
    await refetch();
    return { error: null };
  }

  async function deleteCategory(id: string) {
    const { error: deleteError } = await supabase
      .from("categories")
      .delete()
      .eq("id", id);
    if (deleteError) return { error: deleteError.message };
    await refetch();
    return { error: null };
  }

  return { categories, loading, error, refetch, createCategory, updateCategory, deleteCategory };
}
