import { useEffect, useState } from "react";
import {
  Card,
  Text,
  Title2,
  Title3,
  Spinner,
  MessageBar,
  MessageBarBody,
  makeStyles,
  tokens,
} from "@fluentui/react-components";
import { useAccounts } from "../hooks/useAccounts";
import { useTransactions } from "../hooks/useTransactions";
import { generateDueRecurringTransactions } from "../lib/recurring";
import { computeNetWorth, computeMonthSummary } from "../lib/balances";
import { formatCurrency } from "../lib/dates";

const useStyles = makeStyles({
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "16px",
    marginTop: "16px",
  },
  tile: {
    padding: "20px",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  value: {
    fontSize: tokens.fontSizeBase600,
    fontWeight: tokens.fontWeightSemibold,
  },
});

export function OverviewPage() {
  const styles = useStyles();
  const [recurringDone, setRecurringDone] = useState(false);
  const [recurringError, setRecurringError] = useState<string | null>(null);
  const { accounts, loading: accountsLoading } = useAccounts();
  const { transactions, loading: transactionsLoading, refetch } = useTransactions();

  useEffect(() => {
    generateDueRecurringTransactions().then((result) => {
      if (result.error) setRecurringError(result.error);
      setRecurringDone(true);
      if (result.generated > 0) void refetch();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loading = accountsLoading || transactionsLoading || !recurringDone;
  const now = new Date();
  const netWorth = computeNetWorth(accounts, transactions);
  const { income, expense } = computeMonthSummary(transactions, now.getFullYear(), now.getMonth());
  const savingsRate = income > 0 ? ((income - expense) / income) * 100 : 0;

  return (
    <div>
      <Title2>Übersicht</Title2>

      {recurringError && (
        <MessageBar intent="warning" style={{ marginTop: 16 }}>
          <MessageBarBody>
            Wiederkehrende Buchungen konnten nicht generiert werden: {recurringError}
          </MessageBarBody>
        </MessageBar>
      )}

      {loading ? (
        <Spinner label="Daten werden geladen …" style={{ marginTop: 24 }} />
      ) : (
        <div className={styles.grid}>
          <Card className={styles.tile}>
            <Text>Nettovermögen</Text>
            <Text className={styles.value}>{formatCurrency(netWorth)}</Text>
          </Card>
          <Card className={styles.tile}>
            <Text>Einnahmen diesen Monat</Text>
            <Text className={styles.value}>{formatCurrency(income)}</Text>
          </Card>
          <Card className={styles.tile}>
            <Text>Ausgaben diesen Monat</Text>
            <Text className={styles.value}>{formatCurrency(expense)}</Text>
          </Card>
          <Card className={styles.tile}>
            <Text>Sparquote</Text>
            <Text className={styles.value}>{savingsRate.toFixed(1)} %</Text>
          </Card>
        </div>
      )}

      <Title3 style={{ marginTop: 32 }}>Konten</Title3>
      <div className={styles.grid}>
        {accounts.map((account) => (
          <Card key={account.id} className={styles.tile}>
            <Text>{account.name}</Text>
            <Text className={styles.value}>
              {formatCurrency(
                computeNetWorth([account], transactions.filter((t) =>
                  t.account_id === account.id || t.transfer_to_account_id === account.id,
                )),
              )}
            </Text>
          </Card>
        ))}
      </div>
    </div>
  );
}
