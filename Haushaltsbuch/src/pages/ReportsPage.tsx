import { useMemo, useState } from "react";
import {
  Button,
  Dropdown,
  Field,
  Input,
  Option,
  Title2,
  Title3,
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
} from "@fluentui/react-components";
import { ArrowDownload24Regular } from "@fluentui/react-icons";
import { DonutChart, GroupedVerticalBarChart, LineChart } from "@fluentui/react-charts";
import { useAccounts } from "../hooks/useAccounts";
import { useCategories } from "../hooks/useCategories";
import { useTransactions } from "../hooks/useTransactions";
import type { Transaction } from "../types";
import { formatCurrency, toIsoDate } from "../lib/dates";
import { computeMonthSummary, computeAccountBalance } from "../lib/balances";
import { useChartPalette, useIncomeExpenseColors } from "../lib/chartColors";
import { toCsv, downloadCsv } from "../lib/csv";

const MAX_DONUT_SLOTS = 8;

function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function last6MonthStarts(): Date[] {
  const now = new Date();
  return Array.from({ length: 6 }, (_, i) => {
    const d = startOfMonth(now);
    d.setMonth(d.getMonth() - (5 - i));
    return d;
  });
}

function monthEnd(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0);
}

export function ReportsPage() {
  const { accounts } = useAccounts();
  const { categories } = useCategories();
  const { transactions, loading } = useTransactions();
  const palette = useChartPalette();
  const { income: incomeColor, expense: expenseColor } = useIncomeExpenseColors();

  const now = new Date();
  const [donutFrom, setDonutFrom] = useState(toIsoDate(startOfMonth(now)));
  const [donutTo, setDonutTo] = useState(toIsoDate(now));

  const [exportFrom, setExportFrom] = useState("");
  const [exportTo, setExportTo] = useState("");
  const [exportAccountId, setExportAccountId] = useState("");
  const [exportCategoryId, setExportCategoryId] = useState("");

  const categoryById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const accountById = useMemo(() => new Map(accounts.map((a) => [a.id, a])), [accounts]);

  const donutData = useMemo(() => {
    const totals = new Map<string, number>();
    for (const tx of transactions) {
      if (tx.type !== "expense") continue;
      if (tx.date < donutFrom || tx.date > donutTo) continue;
      const name = tx.category_id ? categoryById.get(tx.category_id)?.name ?? "Ohne Kategorie" : "Ohne Kategorie";
      totals.set(name, (totals.get(name) ?? 0) + tx.amount);
    }
    const sorted = [...totals.entries()].sort((a, b) => b[1] - a[1]);
    const top = sorted.slice(0, MAX_DONUT_SLOTS - 1);
    const rest = sorted.slice(MAX_DONUT_SLOTS - 1);
    const restTotal = rest.reduce((sum, [, v]) => sum + v, 0);
    const entries = restTotal > 0 ? [...top, ["Sonstiges", restTotal] as [string, number]] : top;
    return entries.map(([legend, data], i) => ({ legend, data, color: palette[i % palette.length] }));
  }, [transactions, categoryById, donutFrom, donutTo, palette]);

  const monthlyData = useMemo(() => {
    const months = last6MonthStarts();
    return months.map((m) => {
      const { income, expense } = computeMonthSummary(transactions, m.getFullYear(), m.getMonth());
      return {
        name: m.toLocaleDateString("de-DE", { month: "short", year: "2-digit" }),
        series: [
          { key: "income", legend: "Einnahmen", data: income, color: incomeColor },
          { key: "expense", legend: "Ausgaben", data: expense, color: expenseColor },
        ],
      };
    });
  }, [transactions, incomeColor, expenseColor]);

  const balanceLineData = useMemo(() => {
    const months = last6MonthStarts();
    return accounts.map((account, i) => ({
      legend: account.name,
      color: palette[i % palette.length],
      data: months.map((m) => {
        const cutoff = toIsoDate(monthEnd(m));
        const txUpToCutoff = transactions.filter((t) => t.date <= cutoff);
        return { x: monthEnd(m), y: computeAccountBalance(account, txUpToCutoff) };
      }),
    }));
  }, [accounts, transactions, palette]);

  const exportRows = useMemo(() => {
    return transactions.filter((tx: Transaction) => {
      if (exportFrom && tx.date < exportFrom) return false;
      if (exportTo && tx.date > exportTo) return false;
      if (exportAccountId && tx.account_id !== exportAccountId && tx.transfer_to_account_id !== exportAccountId)
        return false;
      if (exportCategoryId && tx.category_id !== exportCategoryId) return false;
      return true;
    });
  }, [transactions, exportFrom, exportTo, exportAccountId, exportCategoryId]);

  function handleExport() {
    const csv = toCsv(exportRows, [
      { header: "Datum", value: (r) => r.date },
      { header: "Typ", value: (r) => r.type },
      { header: "Konto", value: (r) => accountById.get(r.account_id)?.name ?? "" },
      {
        header: "Zielkonto",
        value: (r) => (r.transfer_to_account_id ? accountById.get(r.transfer_to_account_id)?.name ?? "" : ""),
      },
      { header: "Kategorie", value: (r) => (r.category_id ? categoryById.get(r.category_id)?.name ?? "" : "") },
      { header: "Betrag", value: (r) => r.amount },
      { header: "Notiz", value: (r) => r.note ?? "" },
    ]);
    downloadCsv(`buchungen_${toIsoDate(new Date())}.csv`, csv);
  }

  if (loading) return <Spinner label="Daten werden geladen …" />;

  return (
    <div>
      <Title2>Auswertungen</Title2>

      <Title3 style={{ marginTop: 24 }}>Ausgaben nach Kategorie</Title3>
      <div style={{ display: "flex", gap: 12, margin: "12px 0" }}>
        <Field label="Von">
          <Input type="date" value={donutFrom} onChange={(_e, d) => setDonutFrom(d.value)} />
        </Field>
        <Field label="Bis">
          <Input type="date" value={donutTo} onChange={(_e, d) => setDonutTo(d.value)} />
        </Field>
      </div>
      {donutData.length > 0 ? (
        <>
          <DonutChart
            culture="de-DE"
            data={{ chartTitle: "Ausgaben nach Kategorie", chartData: donutData }}
            innerRadius={60}
            hideLegend={false}
          />
          <Table style={{ maxWidth: 480 }}>
            <TableHeader>
              <TableRow>
                <TableHeaderCell>Kategorie</TableHeaderCell>
                <TableHeaderCell>Betrag</TableHeaderCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {donutData.map((d) => (
                <TableRow key={d.legend}>
                  <TableCell>{d.legend}</TableCell>
                  <TableCell>{formatCurrency(d.data)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </>
      ) : (
        <p>Keine Ausgaben im gewählten Zeitraum.</p>
      )}

      <Title3 style={{ marginTop: 32 }}>Einnahmen und Ausgaben (letzte 6 Monate)</Title3>
      <GroupedVerticalBarChart
        culture="de-DE"
        data={monthlyData}
        barWidth={24}
        yAxisTickFormat={(v: number) => formatCurrency(v)}
      />

      <Title3 style={{ marginTop: 32 }}>Kontostand-Verlauf (letzte 6 Monate)</Title3>
      {accounts.length > 0 ? (
        <LineChart
          culture="de-DE"
          data={{ chartTitle: "Kontostand-Verlauf", lineChartData: balanceLineData }}
          yAxisTickFormat={(v: number) => formatCurrency(v)}
        />
      ) : (
        <p>Noch keine Konten angelegt.</p>
      )}

      <Title3 style={{ marginTop: 32 }}>CSV-Export</Title3>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end", marginBottom: 16 }}>
        <Field label="Von">
          <Input type="date" value={exportFrom} onChange={(_e, d) => setExportFrom(d.value)} />
        </Field>
        <Field label="Bis">
          <Input type="date" value={exportTo} onChange={(_e, d) => setExportTo(d.value)} />
        </Field>
        <Field label="Konto">
          <Dropdown
            value={exportAccountId ? accountById.get(exportAccountId)?.name ?? "" : "Alle"}
            selectedOptions={exportAccountId ? [exportAccountId] : []}
            onOptionSelect={(_e, d) => setExportAccountId(d.optionValue ?? "")}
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
            value={exportCategoryId ? categoryById.get(exportCategoryId)?.name ?? "" : "Alle"}
            selectedOptions={exportCategoryId ? [exportCategoryId] : []}
            onOptionSelect={(_e, d) => setExportCategoryId(d.optionValue ?? "")}
          >
            <Option value="">Alle</Option>
            {categories.map((c) => (
              <Option key={c.id} value={c.id}>
                {c.name}
              </Option>
            ))}
          </Dropdown>
        </Field>
        <Button icon={<ArrowDownload24Regular />} onClick={handleExport}>
          {exportRows.length} Buchungen als CSV exportieren
        </Button>
      </div>
    </div>
  );
}
