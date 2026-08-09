import { useState } from "react";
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
import { useAccounts } from "../hooks/useAccounts";
import { ACCOUNT_TYPE_LABELS, type Account, type AccountType } from "../types";
import { formatCurrency } from "../lib/dates";

const ACCOUNT_TYPES = Object.keys(ACCOUNT_TYPE_LABELS) as AccountType[];

interface FormState {
  name: string;
  type: AccountType;
  starting_balance: string;
}

const emptyForm: FormState = { name: "", type: "girokonto", starting_balance: "0" };

export function AccountsPage() {
  const { accounts, loading, createAccount, updateAccount, deleteAccount } = useAccounts();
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

  function openEdit(account: Account) {
    setEditingId(account.id);
    setForm({
      name: account.name,
      type: account.type,
      starting_balance: String(account.starting_balance),
    });
    setError(null);
    setDialogOpen(true);
  }

  async function handleSave() {
    const parsedBalance = Number(form.starting_balance.replace(",", "."));
    if (!form.name.trim() || Number.isNaN(parsedBalance)) {
      setError("Bitte Name und einen gültigen Startsaldo angeben.");
      return;
    }
    const input = { name: form.name.trim(), type: form.type, starting_balance: parsedBalance };
    const result = editingId
      ? await updateAccount(editingId, input)
      : await createAccount(input);
    if (result.error) {
      setError(result.error);
      return;
    }
    setDialogOpen(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("Konto wirklich löschen? Zugehörige Buchungen werden ebenfalls gelöscht.")) return;
    const result = await deleteAccount(id);
    if (result.error) setError(result.error);
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <Title2>Konten</Title2>
        <Button appearance="primary" icon={<Add24Regular />} onClick={openCreate}>
          Konto hinzufügen
        </Button>
      </div>

      {error && !dialogOpen && (
        <MessageBar intent="error" style={{ marginBottom: 16 }}>
          <MessageBarBody>{error}</MessageBarBody>
        </MessageBar>
      )}

      {loading ? (
        <Spinner label="Konten werden geladen …" />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHeaderCell>Name</TableHeaderCell>
              <TableHeaderCell>Typ</TableHeaderCell>
              <TableHeaderCell>Startsaldo</TableHeaderCell>
              <TableHeaderCell>Aktionen</TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {accounts.map((account) => (
              <TableRow key={account.id}>
                <TableCell>
                  <TableCellLayout>{account.name}</TableCellLayout>
                </TableCell>
                <TableCell>{ACCOUNT_TYPE_LABELS[account.type]}</TableCell>
                <TableCell>{formatCurrency(account.starting_balance)}</TableCell>
                <TableCell>
                  <Button
                    appearance="subtle"
                    icon={<Edit24Regular />}
                    onClick={() => openEdit(account)}
                    aria-label="Bearbeiten"
                  />
                  <Button
                    appearance="subtle"
                    icon={<Delete24Regular />}
                    onClick={() => void handleDelete(account.id)}
                    aria-label="Löschen"
                  />
                </TableCell>
              </TableRow>
            ))}
            {accounts.length === 0 && (
              <TableRow>
                <TableCell colSpan={4}>Noch keine Konten angelegt.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      )}

      <Dialog open={dialogOpen} onOpenChange={(_e, data) => setDialogOpen(data.open)}>
        <DialogSurface>
          <DialogBody>
            <DialogTitle>{editingId ? "Konto bearbeiten" : "Konto hinzufügen"}</DialogTitle>
            <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 8 }}>
              <Field label="Name" required>
                <Input
                  value={form.name}
                  onChange={(_e, data) => setForm((f) => ({ ...f, name: data.value }))}
                />
              </Field>
              <Field label="Typ" required>
                <Dropdown
                  value={ACCOUNT_TYPE_LABELS[form.type]}
                  selectedOptions={[form.type]}
                  onOptionSelect={(_e, data) => {
                    if (data.optionValue) {
                      setForm((f) => ({ ...f, type: data.optionValue as AccountType }));
                    }
                  }}
                >
                  {ACCOUNT_TYPES.map((type) => (
                    <Option key={type} value={type}>
                      {ACCOUNT_TYPE_LABELS[type]}
                    </Option>
                  ))}
                </Dropdown>
              </Field>
              <Field label="Startsaldo (€)" required>
                <Input
                  value={form.starting_balance}
                  onChange={(_e, data) => setForm((f) => ({ ...f, starting_balance: data.value }))}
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
