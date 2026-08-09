import { BrowserRouter } from "react-router-dom";
import { FluentProvider } from "@fluentui/react-components";
import App from "./App.tsx";
import { AuthProvider } from "./lib/AuthContext";
import { useAppTheme } from "./lib/useAppTheme";

export function Root() {
  const theme = useAppTheme();
  return (
    <FluentProvider theme={theme} style={{ height: "100%" }}>
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </FluentProvider>
  );
}
