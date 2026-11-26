import "./App.css";
import React from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  Navigate,
  useLocation,
} from "react-router-dom";

import Login from "./components/login/login";
import Home from "./components/home/home";
import Signup from "./components/signup/signup";
import TransactionsPage from "./components/transactions/TransactionsPage";
import AnalyticsPage from "./components/analytics/AnalyticsPage";
import BudgetsPage from "./components/budgets/BudgetsPage";
import CategoriesPage from "./components/categories/CategoriesPage";
import RecurringPage from "./components/recurring/RecurringPage";
import SettingsPage from "./components/settings/SettingsPage";
import PaymentStatusPage from "./components/common/PaymentStatusPage";
import Forget from "./components/forget/forget";
import ResetP from "./components/forget/resetp";
import VantageLayout from "./components/layout/VantageLayout";

const ProtectedRoute = ({ children }) => {
  const token = sessionStorage.getItem("token");
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

const PublicOnlyRoute = ({ children }) => {
  const token = sessionStorage.getItem("token");
  if (token) {
    return <Navigate to="/" replace />;
  }
  return children;
};

const AppContent = () => {
  const location = useLocation();
  const isAuthRoute = [
    "/login",
    "/signup",
    "/forgetpassword",
  ].includes(location.pathname) || location.pathname.startsWith("/resetpassword");

  if (isAuthRoute) {
    return (
      <div className="auth-shell" style={{ height: "100vh", width: "100vw", overflow: "hidden", backgroundColor: "var(--vo-bg-canvas)" }}>
        <Routes>
          <Route path="/signup" element={<PublicOnlyRoute><Signup /></PublicOnlyRoute>} />
          <Route path="/login" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
          <Route path="/forgetpassword" element={<PublicOnlyRoute><Forget /></PublicOnlyRoute>} />
          <Route path="/resetpassword/:uuid" element={<ResetP />} />
        </Routes>
      </div>
    );
  }

  return (
    <ProtectedRoute>
      <VantageLayout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/home" element={<Home />} />
          <Route path="/transactions" element={<TransactionsPage />} />
          <Route path="/allexpenses" element={<TransactionsPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/budgets" element={<BudgetsPage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/recurring" element={<RecurringPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/payment-status" element={<PaymentStatusPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </VantageLayout>
    </ProtectedRoute>
  );
};

const App = () => {
  return (
    <Router>
      <AppContent />
    </Router>
  );
};

export default App;
