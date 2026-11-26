import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useExpenseContext } from "../reduxComp/ExpenseContext";
import { FiCheckCircle, FiAlertCircle, FiLoader } from "react-icons/fi";

export default function PaymentStatusPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { checkPaymentStatus } = useExpenseContext();
  const [status, setStatus] = useState("verifying");
  const [message, setMessage] = useState("Verifying your payment with Cashfree...");

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const orderId = params.get("order_id");

    if (!orderId) {
      setStatus("failed");
      setMessage("Missing payment order reference.");
      return;
    }

    let active = true;
    (async () => {
      const res = await checkPaymentStatus(orderId, false);
      if (!active) return;
      if (res?.success) {
        setStatus("success");
        setMessage("Payment verified! Welcome to EasyKhata Pro.");
      } else {
        setStatus("failed");
        setMessage(res?.message || "Payment verification failed or was cancelled.");
      }
    })();

    return () => {
      active = false;
    };
  }, [location.search, checkPaymentStatus]);

  return (
    <div
      className="vo-card"
      style={{
        maxWidth: "520px",
        margin: "40px auto",
        padding: "36px",
        textAlign: "center",
      }}
    >
      <div style={{ marginBottom: "16px", color: status === "success" ? "var(--vo-emerald-bright)" : status === "failed" ? "var(--vo-rose-bright)" : "var(--vo-cyan)" }}>
        {status === "verifying" && <FiLoader size={42} />}
        {status === "success" && <FiCheckCircle size={42} />}
        {status === "failed" && <FiAlertCircle size={42} />}
      </div>

      <h2 style={{ color: "#fff", fontSize: "20px", fontWeight: 800, margin: "0 0 8px 0" }}>
        {status === "verifying" ? "Verifying Transaction" : status === "success" ? "Pro Membership Activated" : "Payment Incomplete"}
      </h2>
      <p style={{ color: "var(--vo-text-secondary)", fontSize: "13.5px", marginBottom: "24px" }}>
        {message}
      </p>

      <div style={{ display: "flex", justifyContent: "center", gap: "12px", flexWrap: "wrap" }}>
        {status === "success" && (
          <button className="vo-btn vo-btn-primary" onClick={() => navigate("/analytics")}>
            Open Pro Analytics
          </button>
        )}
        <button className="vo-btn vo-btn-secondary" onClick={() => navigate("/home")}>
          Return to Dashboard
        </button>
      </div>
    </div>
  );
}
