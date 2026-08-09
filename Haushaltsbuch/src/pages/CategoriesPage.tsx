import { useMemo, useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogBody,
  DialogSurface,
  DialogTitle,
  DialogTrigger,
  Dropdown,
  Field,
  Input,
  Option,
  Table,
  TableBody,
  TableCell,
  TableCellLayout,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Title2,
  Spinner,
  MessageBar,
  MessageBarBody,
} from "@fluentui/react-components";
import { Add24Regular, Delete24Regular, Edit24Regular } from "@fluentui/react-icons";
import { useCategories } from "../hooks/useCategories";
import { useBudgets } from "../hooks/useBudgets";
import type { Category } from "../types";
import { formatCurrency } from "../lib/dates";

const TYPE_LABELS = { income: "Einnahme", expense: "Ausgabe" } as const;

interface FormState {
  name: string;
  type: "income" | "expense";
  monthly_limit: string;
}

const emptyForm: FormState = { name: "", type: "expense", monthly_limit: "" };

export function CategoriesPage() {
  const { categories, loading, createCategory, updateCategory, deleteCategory } = useCategories();
  const { budgets, upsertBudget, deleteBudget } = useBudgets();

  const budgetByCategory = useMemo(
    () => new Map(budgets.map((b) => [b.category_id, b])),
    [budgets],
  );

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState<string | null>(null);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setError(null);
    setDialogOpen(true);
  }

  function openEdit(category: Category) {
    setEditingId(category.id);
    const budget = budgetByCategory.get(category.id);
    setForm({
      name: category.name,
      type: category.type,
      monthly_limit: budget ? String(budget.monthly_limit) : "",
    });
    setError(null);
    setDialogOpen(true);
  }

  async function handleSave() {
    if (!form.name.trim()) {
      setError("Bitte einen Namen angeben.");
      return;
    }
    const input = { name: form.name.trim(), type: form.type };
    let categoryId = editingId;
    if (editingId) {
      const result = await updateCategory(editingId, input);
      if (result.error) {
        setError(result.error);
        return;
      }
    } else {
      const result = await createCategory(input);
      if (result.error || !result.id) {
        setError(result.error ?? "Kategorie konnte nicht angelegt werden.");
        return;
      }
      categoryId = result.id;
    }

    if (categoryId && form.monthly_limit.trim()) {
      const parsedLimit = Number(form.monthly_limit.replace(",", "."));
      if (Number.isNaN(parsedLimit) || parsedLimit < 0) {
        setError("Bitte ein gültiges Budget angeben.");
        return;
      }
      const budgetResult = await upsertBudget(categoryId, parsedLimit);
      if (budgetResult.error) {
        setError(budgetResult.error);
        return;
      }
    } else if (categoryId) {
      const existing = budgetByCategory.get(categoryId);
      if (existing) await deleteBudget(existing.id);
    }

    setDialogOpen(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("Kategorie wirklich löschen?")) return;
    const result = await deleteCategory(id);
    if (result.error) setError(result.error);
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <Title2>Kategorien & Budgets</Title2>
        <Button appearance="primary" icon={<Add24Regular />} onClick={openCreate}>
          Kategorie hinzufügen
        </Button>
      </div>

      {error && !dialogOpen && (
        <MessageBar intent="error" style={{ marginBottom: 16 }}>
          <MessageBarBody>{error}</MessageBarBody>
        </MessageBar>
      )}

      {loading ? (
        <Spinner label="Kategorien werden geladen …" />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHeaderCell>Name</TableHeaderCell>
              <TableHeaderCell>Typ</TableHeaderCell>
              <TableHeaderCell>Monatsbudget</TableHeaderCell>
              <TableHeaderCell>Aktionen</TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((category) => (
              <TableRow key={category.id}>
                <TableCell>
                  <TableCellLayout>{category.name}</TableCellLayout>
                </TableCell>
                <TableCell>{TYPE_LABELS[category.type]}</TableCell>
                <TableCell>
                  {budgetByCategory.get(category.id)
                    ? formatCurrency(budgetByCategory.get(category.id)!.monthly_limit)
                    : "—"}
                </TableCell>
                <TableCell>
                  <Button
                    appearance="subtle"
                    icon={<Edit24Regular />}
                    onClick={() => openEdit(category)}
                    aria-label="Bearbeiten"
                  />
                  <Button
                    appearance="subtle"
                    icon={<Delete24Regular />}
                    onClick={() => void handleDelete(category.id)}
                    aria-label="Löschen"
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <Dialog open={dialogOpen} onOpenChange={(_e, data) => setDialogOpen(data.open)}>
        <DialogSurface>
          <DialogBody>
            <DialogTitle>{editingId ? "Kategorie bearbeiten" : "Kategorie hinzufügen"}</DialogTitle>
            <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 8 }}>
              <Field label="Name" required>
                <Input value={form.name} onChange={(_e, data) => setForm((f) => ({ ...f, name: data.value }))} />
              </Field>
              <Field label="Typ" required>
                <Dropdown
                  value={TYPE_LABELS[form.type]}
                  selectedOptions={[form.type]}
                  onOptionSelect={(_e, data) => {
                    if (data.optionValue)
                      setForm((f) => ({ ...f, type: data.optionValue as "income" | "expense" }));
                  }}
                >
                  <Option value="expense">Ausgabe</Option>
                  <Option value="income">Einnahme</Option>
                </Dropdown>
              </Field>
              <Field label="Monatsbudget (€, optional)">
                <Input
                  value={form.monthly_limit}
                  onChange={(_e, data) => setForm((f) => ({ ...f, monthly_limit: data.value }))}
                />
              </Field>
              {error && (
                <MessageBar intent="error">
                  <MessageBarBody>{error}</MessageBarBody>
                </MessageBar>
              )}
            </div>
            <DialogActions>
              <DialogTrigger disableButtonEnhancement>
                <Button appearance="secondary">Abbrechen</Button>
              </DialogTrigger>
              <Button appearance="primary" onClick={() => void handleSave()}>
                Speichern
              </Button>
            </DialogActions>
          </DialogBody>
        </DialogSurface>
      </Dialog>
    </div>
  );
}
