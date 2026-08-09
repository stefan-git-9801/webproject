import { useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import {
  Button,
  Card,
  Field,
  Input,
  Text,
  Title2,
  makeStyles,
} from "@fluentui/react-components";
import { useAuth } from "../lib/AuthContext";

const useStyles = makeStyles({
  root: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "100vh",
    padding: "16px",
  },
  card: {
    width: "360px",
    maxWidth: "100%",
    padding: "32px",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
});

export function LoginPage() {
  const styles = useStyles();
  const { session, loading, signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!loading && session) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    const { error: signInError } = await signIn(email, password);
    setSubmitting(false);
    if (signInError) {
      setError("Anmeldung fehlgeschlagen: E-Mail oder Passwort falsch.");
    }
  }

  return (
    <div className={styles.root}>
      <Card className={styles.card}>
        <Title2>Haushaltsbuch</Title2>
        <Text>Bitte melde dich an.</Text>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <Field label="E-Mail" required>
            <Input
              type="email"
              value={email}
              onChange={(_e, data) => setEmail(data.value)}
              autoComplete="email"
            />
          </Field>
          <Field label="Passwort" required>
            <Input
              type="password"
              value={password}
              onChange={(_e, data) => setPassword(data.value)}
              autoComplete="current-password"
            />
          </Field>
          {error && (
            <Text style={{ color: "var(--colorPaletteRedForeground1, #d13438)" }}>
              {error}
            </Text>
          )}
          <Button appearance="primary" type="submit" disabled={submitting}>
            {submitting ? "Anmelden …" : "Anmelden"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
