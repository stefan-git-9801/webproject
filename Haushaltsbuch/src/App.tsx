import { Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AppLayout } from "./components/AppLayout";
import { LoginPage } from "./pages/LoginPage";
import { OverviewPage } from "./pages/OverviewPage";
import { AccountsPage } from "./pages/AccountsPage";
import { TransactionsPage } from "./pages/TransactionsPage";
import { CategoriesPage } from "./pages/CategoriesPage";
import { RecurringPage } from "./pages/RecurringPage";
import { ReportsPage } from "./pages/ReportsPage";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<OverviewPage />} />
        <Route path="/konten" element={<AccountsPage />} />
        <Route path="/buchungen" element={<TransactionsPage />} />
        <Route path="/kategorien" element={<CategoriesPage />} />
        <Route path="/wiederkehrend" element={<RecurringPage />} />
        <Route path="/auswertungen" element={<ReportsPage />} />
      </Route>
    </Routes>
  );
}

export default App;
