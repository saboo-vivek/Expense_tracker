import React, { useState, useEffect } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { addExpense } from "../reduxComp/actions";
import { FiPlus, FiTrash2, FiCheck, FiClock } from "react-icons/fi";

export default function RecurringPage() {
  const dispatch = useDispatch();
  const token = sessionStorage.getItem("token");
  const BASE_URL = process.env.REACT_APP_BACKEND_API;

  const [subscriptions, setSubscriptions] = useState(() => {
    const saved = localStorage.getItem("vantage_recurring_subs");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [
      { _id: "sub-1", id: 1, name: "AWS Cloud Infrastructure", amount: 4200, category: "Bill", frequency: "Monthly", dueDay: 1 },
      { _id: "sub-2", id: 2, name: "Broadband Fiber 300Mbps", amount: 1199, category: "Bill", frequency: "Monthly", dueDay: 10 },
      { _id: "sub-3", id: 3, name: "GitHub Copilot / Developer Suite", amount: 850, category: "Electronics", frequency: "Monthly", dueDay: 18 },
    ];
  });

  const [newSub, setNewSub] = useState({
    name: "",
    amount: "",
    category: "Bill",
    frequency: "Monthly",
    dueDay: 1,
  });

  useEffect(() => {
    fetchBackendRecurring();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchBackendRecurring = async () => {
    if (!token) return;
    try {
      const res = await axios.get(`${BASE_URL}/recurring`, {
        headers: { Authorization: token },
      });
      if (res.data?.subscriptions && res.data.subscriptions.length > 0) {
        setSubscriptions(res.data.subscriptions);
      }
    } catch (e) {}
  };

  const saveSubs = (data) => {
    setSubscriptions(data);
    localStorage.setItem("vantage_recurring_subs", JSON.stringify(data));
  };

  const handleAddSub = async (e) => {
    e.preventDefault();
    if (!newSub.name || !newSub.amount) return;

    if (token) {
      try {
        const res = await axios.post(
          `${BASE_URL}/recurring`,
          {
            name: newSub.name,
            amount: Number(newSub.amount),
            category: newSub.category,
            frequency: newSub.frequency,
            dueDay: Number(newSub.dueDay) || 1,
          },
          { headers: { Authorization: token } }
        );
        if (res.data?.subscription) {
          saveSubs([...subscriptions, res.data.subscription]);
          setNewSub({ name: "", amount: "", category: "Bill", frequency: "Monthly", dueDay: 1 });
          return;
        }
      } catch (err) {}
    }

    const item = {
      _id: `local-${Date.now()}`,
      id: Date.now(),
      name: newSub.name,
      amount: Number(newSub.amount),
      category: newSub.category,
      frequency: newSub.frequency,
      dueDay: Number(newSub.dueDay) || 1,
    };
    saveSubs([...subscriptions, item]);
    setNewSub({ name: "", amount: "", category: "Bill", frequency: "Monthly", dueDay: 1 });
  };

  const handleDeleteSub = async (sub) => {
    const id = sub._id || sub.id;
    if (token && sub._id && !sub._id.startsWith("local-") && !sub._id.startsWith("sub-")) {
      try {
        await axios.delete(`${BASE_URL}/recurring/${sub._id}`, {
          headers: { Authorization: token },
        });
      } catch (e) {}
    }
    saveSubs(subscriptions.filter((s) => (s._id || s.id) !== id));
  };

  // Instantly log a recurring bill to the real expense ledger
  const handleLogNow = async (sub) => {
    try {
      if (token && sub._id && !sub._id.startsWith("local-") && !sub._id.startsWith("sub-")) {
        const res = await axios.post(
          `${BASE_URL}/recurring/${sub._id}/execute`,
          {},
          { headers: { Authorization: token } }
        );
        if (res.data?.expense) {
          dispatch(addExpense(res.data.expense));
          alert(`Successfully stamped ₹${sub.amount} for "${sub.name}" to the ledger.`);
          return;
        }
      }

      const res = await axios.post(
        `${BASE_URL}/addexpense`,
        {
          price: sub.amount,
          description: `${sub.name} (Recurring)`,
          category: sub.category,
        },
        { headers: { Authorization: token } }
      );
      if (res.status === 200 || res.status === 201) {
        dispatch(addExpense(res.data));
        alert(`Successfully stamped ₹${sub.amount} for "${sub.name}" to the ledger.`);
      }
    } catch (err) {
      console.error("Failed to stamp recurring expense:", err);
      alert("Failed to stamp to ledger.");
    }
  };

  const monthlyRunRate = subscriptions.reduce((sum, s) => sum + s.amount, 0);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Header */}
      <div>
        <span style={{ fontSize: "11px", color: "var(--vo-violet)", fontWeight: 700, letterSpacing: "0.08em" }}>
          AUTOMATION RECURRENCE
        </span>
        <h2 style={{ fontSize: "22px", fontWeight: 800, margin: "2px 0 0 0", color: "#fff" }}>
          Recurring Commitments & Subscriptions
        </h2>
        <div style={{ fontSize: "12px", color: "var(--vo-text-muted)", marginTop: "4px" }}>
          Scheduled monthly run-rate: <strong style={{ color: "var(--vo-cyan)" }} className="vo-tabular">₹{monthlyRunRate.toLocaleString("en-IN")}/mo</strong>
        </div>
      </div>

      {/* Subscriptions Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: "16px",
        }}
      >
        {subscriptions.map((sub) => (
          <div key={sub._id || sub.id} className="vo-card" style={{ padding: "20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="vo-badge vo-badge-violet">{sub.category}</span>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <button
                  onClick={() => handleLogNow(sub)}
                  className="vo-btn vo-btn-primary"
                  style={{ padding: "4px 10px", fontSize: "11px" }}
                  title="Stamp this payment to current transactions"
                >
                  <FiCheck size={12} /> Stamp
                </button>
                <button
                  onClick={() => handleDeleteSub(sub)}
                  className="vo-icon-action vo-icon-action-delete"
                  style={{ padding: "4px", color: "var(--vo-text-muted)" }}
                >
                  <FiTrash2 size={14} />
                </button>
              </div>
            </div>

            <div style={{ marginTop: "14px" }}>
              <h4 style={{ margin: "0", fontSize: "15px", color: "#fff", fontWeight: 700 }}>
                {sub.name}
              </h4>
              <div style={{ display: "flex", alignItems: "baseline", gap: "4px", marginTop: "6px" }}>
                <span style={{ fontSize: "22px", fontWeight: 800, color: "var(--vo-rose-bright)" }} className="vo-tabular">
                  ₹{sub.amount.toLocaleString("en-IN")}
                </span>
                <span style={{ fontSize: "12px", color: "var(--vo-text-muted)" }}>/ {sub.frequency}</span>
              </div>
            </div>

            <div
              style={{
                marginTop: "16px",
                paddingTop: "12px",
                borderTop: "1px solid var(--vo-border-subtle)",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                fontSize: "11px",
                color: "var(--vo-text-muted)",
              }}
            >
              <FiClock size={13} style={{ color: "var(--vo-cyan)" }} />
              <span>Recurs on the {sub.dueDay}st of each cycle</span>
            </div>
          </div>
        ))}

        {/* Add Recurring Commitment Card */}
        <div
          className="vo-card"
          style={{
            padding: "20px",
            background: "rgba(13, 18, 27, 0.4)",
            borderStyle: "dashed",
          }}
        >
          <span style={{ fontSize: "12px", color: "#fff", fontWeight: 700, display: "block", marginBottom: "12px" }}>
            + Register Recurring Outflow
          </span>

          <form onSubmit={handleAddSub} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <input
              type="text"
              placeholder="Service / Subscription Name"
              className="vo-input"
              required
              value={newSub.name}
              onChange={(e) => setNewSub({ ...newSub, name: e.target.value })}
            />
            <div style={{ display: "flex", gap: "8px" }}>
              <input
                type="number"
                placeholder="Amount (₹)"
                className="vo-input vo-tabular"
                required
                style={{ flex: 1 }}
                value={newSub.amount}
                onChange={(e) => setNewSub({ ...newSub, amount: e.target.value })}
              />
              <input
                type="number"
                placeholder="Due Day (1-31)"
                className="vo-input vo-tabular"
                min="1"
                max="31"
                style={{ width: "110px" }}
                value={newSub.dueDay}
                onChange={(e) => setNewSub({ ...newSub, dueDay: e.target.value })}
              />
            </div>
            <button type="submit" className="vo-btn vo-btn-primary" style={{ marginTop: "4px" }}>
              <FiPlus /> Register Subscription
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
