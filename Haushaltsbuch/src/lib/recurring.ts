import { supabase } from "./supabaseClient";
import { addMonthsClamped, dateForDayOfMonth, toIsoDate } from "./dates";
import type { RecurringTemplate } from "../types";

/**
 * Materializes due occurrences of all active recurring templates into real
 * `transactions` rows, up to today. Called once when the app loads.
 */
export async function generateDueRecurringTransactions(): Promise<{
  generated: number;
  error: string | null;
}> {
  const today = new Date();
  const todayIso = toIsoDate(today);

  const { data: templates, error: fetchError } = await supabase
    .from("recurring_transaction_templates")
    .select("*")
    .eq("active", true)
    .lte("start_date", todayIso);

  if (fetchError) return { generated: 0, error: fetchError.message };

  const rowsToInsert: Array<{
    account_id: string;
    transfer_to_account_id: string | null;
    category_id: string | null;
    type: RecurringTemplate["type"];
    amount: number;
    date: string;
    note: string | null;
    recurring_template_id: string;
  }> = [];
  const templateUpdates: Array<{ id: string; last_generated_date: string }> = [];

  for (const template of (templates ?? []) as RecurringTemplate[]) {
    if (template.end_date && template.end_date < todayIso) continue;

    const anchor = template.last_generated_date
      ? new Date(`${template.last_generated_date}T00:00:00`)
      : new Date(`${template.start_date}T00:00:00`);

    let cursor = template.last_generated_date
      ? addMonthsClamped(anchor, 1)
      : dateForDayOfMonth(anchor.getFullYear(), anchor.getMonth(), template.day_of_month);

    let lastGenerated = template.last_generated_date;

    while (cursor <= today) {
      const occurrenceDate = toIsoDate(cursor);
      if (
        occurrenceDate >= template.start_date &&
        (!template.end_date || occurrenceDate <= template.end_date)
      ) {
        rowsToInsert.push({
          account_id: template.account_id,
          transfer_to_account_id: template.transfer_to_account_id,
          category_id: template.category_id,
          type: template.type,
          amount: template.amount,
          date: occurrenceDate,
          note: template.note,
          recurring_template_id: template.id,
        });
        lastGenerated = occurrenceDate;
      }
      cursor = addMonthsClamped(cursor, 1);
    }

    if (lastGenerated && lastGenerated !== template.last_generated_date) {
      templateUpdates.push({ id: template.id, last_generated_date: lastGenerated });
    }
  }

  if (rowsToInsert.length > 0) {
    const { error: insertError } = await supabase
      .from("transactions")
      .insert(rowsToInsert);
    if (insertError) return { generated: 0, error: insertError.message };
  }

  for (const update of templateUpdates) {
    await supabase
      .from("recurring_transaction_templates")
      .update({ last_generated_date: update.last_generated_date })
      .eq("id", update.id);
  }

  return { generated: rowsToInsert.length, error: null };
}
