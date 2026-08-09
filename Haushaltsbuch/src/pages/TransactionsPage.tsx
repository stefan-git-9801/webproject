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
  Textarea,
} from "@fluentui/react-components";
import { Add24Regular, Delete24Regular, Edit24Regular } from "@fluentui/react-icons";
import { useAccounts } from "../hooks/useAccounts";
import { useCategories } from "../hooks/useCategories";
import { useTransactions, type TransactionFilters } from "../hooks/useTransactions";
import type { Transaction, TransactionType } from "../types";
import { formatCurrency, formatDate, toIsoDate } from "../lib/dates";

const TYPE_LABELS: Record<TransactionType, string> = {
  income: "Einnahme",
  expense: "Ausgabe",
  transfer: "Umbuchung",
};

interface FormState {
  type: TransactionType;
  account_id: string;
  transfer_to_account_id: string;
  category_id: string;
  amount: string;
  date: string;
  note: string;
}

function emptyForm(defaultAccountId: string): FormState {
  return {
    type: "expense",
    account_id: defaultAccountId,
    transfer_to_account_id: "",
    category_id: "",
    amount: "",
    date: toIsoDate(new Date()),
    note: "",
  };
}

export function TransactionsPage() {
  const { accounts } = useAccounts();
  const { categories } = useCategories();
  const [filters, setFilters] = useState<TransactionFilters>({});
  const { transactions, loading, createTransaction, updateTransaction, deleteTransaction } =
    useTransactions(filters);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm(accounts[0]?.id ?? ""));
  const [error, setError] = useState<string | null>(null);

  const accountById = useMemo(() => new Map(accounts.map((a) => [a.id, a])), [accounts]);
  const categoryById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const filteredCategories = useMemo(
    () => categories.filter((c) => c.type === (form.type === "income" ? "income" : "expense")),
    [categories, form.type],
  );

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm(accounts[0]?.id ?? ""));
    setError(null);
    setDialogOpen(true);
  }

  function openEdit(tx: Transaction) {
    setEditingId(tx.id);
    setForm({
      type: tx.type,
      account_id: tx.account_id,
      transfer_to_account_id: tx.transfer_to_account_id ?? "",
      category_id: tx.category_id ?? "",
      amount: String(tx.amount),
      date: tx.date,
      note: tx.note ?? "",
    });
    setError(null);
    setDialogOpen(true);
  }

  async function handleSave() {
    const parsedAmount = Number(form.amount.replace(",", "."));
    if (!form.account_id || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      setError("Bitte Konto und einen gültigen, positiven Betrag angeben.");
      return;
    }
    if (form.type === "transfer" && !form.transfer_to_account_id) {
      setError("Bitte Zielkonto für die Umbuchung angeben.");
      return;
    }
    if (form.type === "transfer" && form.transfer_to_account_id === form.account_id) {
      setError("Quell- und Zielkonto müssen unterschiedlich sein.");
      return;
    }

    const input = {
      account_id: form.account_id,
      transfer_to_account_id: form.type === "transfer" ? form.transfer_to_account_id : null,
      category_id: form.type === "transfer" ? null : form.category_id || null,
      type: form.type,
      amount: parsedAmount,
      date: form.date,
      note: form.note || null,
    };

    const result = editingId
      ? await updateTransaction(editingId, input)
      : await createTransaction(input);
    if (result.error) {
      setError(result.error);
      return;
    }
    setDialogOpen(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("Buchung wirklich löschen?")) return;
    const result = await deleteTransaction(id);
    if (result.error) setError(result.error);
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <Title2>Buchungen</Title2>
        <Button appearance="primary" icon={<Add24Regular />} onClick={openCreate}>
          Buchung hinzufügen
        </Button>
      </div>

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
        <Field label="Von">
          <Input
            type="date"
            value={filters.from ?? ""}
            onChange={(_e, data) => setFilters((f) => ({ ...f, from: data.value || undefined }))}
          />
        </Field>
        <Field label="Bis">
          <Input
            type="date"
            value={filters.to ?? ""}
            onChange={(_e, data) => setFilters((f) => ({ ...f, to: data.value || undefined }))}
          />
        </Field>
        <Field label="Konto">
          <Dropdown
            value={filters.accountId ? (accountById.get(filters.accountId)?.name ?? "") : "Alle"}
            selectedOptions={filters.accountId ? [filters.accountId] : []}
            onOptionSelect={(_e, data) =>
              setFilters((f) => ({ ...f, accountId: data.optionValue || undefined }))
            }
          >
            <Option value="">Alle</Option>
            {accounts.map((a) => (
              <Option key={a.id} value={a.id}>
                {a.name}
              </Option>
            ))}
          </Dropdown>
        </Field>
        <Field label="Kategorie">
          <Dropdown
            value={filters.categoryId ? (categoryById.get(filters.categoryId)?.name ?? "") : "Alle"}
            selectedOptions={filters.categoryId ? [filters.categoryId] : []}
            onOptionSelect={(_e, data) =>
              setFilters((f) => ({ ...f, categoryId: data.optionValue || undefined }))
            }
          >
            <Option value="">Alle</Option>
            {categories.map((c) => (
              <Option key={c.id} value={c.id}>
                {c.name}
              </Option>
            ))}
          </Dropdown>
        </Field>
        <Field label="Typ">
          <Dropdown
            value={filters.type ? TYPE_LABELS[filters.type] : "Alle"}
            selectedOptions={filters.type ? [filters.type] : []}
            onOptionSelect={(_e, data) =>
              setFilters((f) => ({ ...f, type: (data.optionValue as TransactionType) || undefined }))
            }
          >
            <Option value="">Alle</Option>
            {(Object.keys(TYPE_LABELS) as TransactionType[]).map((t) => (
              <Option key={t} value={t}>
                {TYPE_LABELS[t]}
              </Option>
            ))}
          </Dropdown>
        </Field>
      </div>

      {error && !dialogOpen && (
        <MessageBar intent="error" style={{ marginBottom: 16 }}>
          <MessageBarBody>{error}</MessageBarBody>
        </MessageBar>
      )}

      {loading ? (
        <Spinner label="Buchungen werden geladen …" />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHeaderCell>Datum</TableHeaderCell>
              <TableHeaderCell>Typ</TableHeaderCell>
              <TableHeaderCell>Konto</TableHeaderCell>
              <TableHeaderCell>Kategorie</TableHeaderCell>
              <TableHeaderCell>Betrag</TableHeaderCell>
              <TableHeaderCell>Notiz</TableHeaderCell>
              <TableHeaderCell>Aktionen</TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((tx) => (
              <TableRow key={tx.id}>
                <TableCell>{formatDate(tx.date)}</TableCell>
                <TableCell>{TYPE_LABELS[tx.type]}</TableCell>
                <TableCell>
                  <TableCellLayout>
                    {accountById.get(tx.account_id)?.name ?? "—"}
                    {tx.type === "transfer" &&
                      ` → ${accountById.get(tx.transfer_to_account_id ?? "")?.name ?? "—"}`}
                  </TableCellLayout>
                </TableCell>
                <TableCell>{tx.category_id ? categoryById.get(tx.category_id)?.name ?? "—" : "—"}</TableCell>
                <TableCell>
                  {tx.type === "expense" ? "-" : tx.type === "income" ? "+" : ""}
                  {formatCurrency(tx.amount)}
                </TableCell>
                <TableCell>{tx.note ?? ""}</TableCell>
                <TableCell>
                  <Button
                    appearance="subtle"
                    icon={<Edit24Regular />}
                    onClick={() => openEdit(tx)}
                    aria-label="Bearbeiten"
                  />
                  <Button
                    appearance="subtle"
                    icon={<Delete24Regular />}
                    onClick={() => void handleDelete(tx.id)}
                    aria-label="Löschen"
                  />
                </TableCell>
              </TableRow>
            ))}
            {transactions.length === 0 && (
              <TableRow>
                <TableCell colSpan={7}>Keine Buchungen gefunden.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      )}

      <Dialog open={dialogOpen} onOpenChange={(_e, data) => setDialogOpen(data.open)}>
        <DialogSurface>
          <DialogBody>
            <DialogTitle>{editingId ? "Buchung bearbeiten" : "Buchung hinzufügen"}</DialogTitle>
            <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 8 }}>
              <Field label="Typ" required>
                <Dropdown
                  value={TYPE_LABELS[form.type]}
                  selectedOptions={[form.type]}
                  onOptionSelect={(_e, data) => {
                    if (data.optionValue) {
                      setForm((f) => ({
                        ...f,
                        type: data.optionValue as TransactionType,
                        category_id: "",
                      }));
                    }
                  }}
                >
                  {(Object.keys(TYPE_LABELS) as TransactionType[]).map((t) => (
                    <Option key={t} value={t}>
                      {TYPE_LABELS[t]}
                    </Option>
                  ))}
                </Dropdown>
              </Field>

              <Field label={form.type === "transfer" ? "Von Konto" : "Konto"} required>
                <Dropdown
                  value={accountById.get(form.account_id)?.name ?? ""}
                  selectedOptions={form.account_id ? [form.account_id] : []}
                  onOptionSelect={(_e, data) => {
                    if (data.optionValue) setForm((f) => ({ ...f, account_id: data.optionValue! }));
                  }}
                >
                  {accounts.map((a) => (
                    <Option key={a.id} value={a.id}>
                      {a.name}
                    </Option>
                  ))}
                </Dropdown>
              </Field>

              {form.type === "transfer" && (
                <Field label="Nach Konto" required>
                  <Dropdown
                    value={accountById.get(form.transfer_to_account_id)?.name ?? ""}
                    selectedOptions={form.transfer_to_account_id ? [form.transfer_to_account_id] : []}
                    onOptionSelect={(_e, data) => {
                      if (data.optionValue)
                        setForm((f) => ({ ...f, transfer_to_account_id: data.optionValue! }));
                    }}
                  >
                    {accounts
                      .filter((a) => a.id !== form.account_id)
                      .map((a) => (
                        <Option key={a.id} value={a.id}>
                          {a.name}
                        </Option>
                      ))}
                  </Dropdown>
                </Field>
              )}

              {form.type !== "transfer" && (
                <Field label="Kategorie">
                  <Dropdown
                    value={categoryById.get(form.category_id)?.name ?? ""}
                    selectedOptions={form.category_id ? [form.category_id] : []}
                    onOptionSelect={(_e, data) =>
                      setForm((f) => ({ ...f, category_id: data.optionValue ?? "" }))
                    }
                  >
                    {filteredCategories.map((c) => (
                      <Option key={c.id} value={c.id}>
                        {c.name}
                      </Option>
                    ))}
                  </Dropdown>
                </Field>
              )}

              <Field label="Betrag (€)" required>
                <Input
                  value={form.amount}
                  onChange={(_e, data) => setForm((f) => ({ ...f, amount: data.value }))}
                />
              </Field>
              <Field label="Datum" required>
                <Input
                  type="date"
                  value={form.date}
                  onChange={(_e, data) => setForm((f) => ({ ...f, date: data.value }))}
                />
              </Field>
              <Field label="Notiz">
                <Textarea
                  value={form.note}
                  onChange={(_e, data) => setForm((f) => ({ ...f, note: data.value }))}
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
