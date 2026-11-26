import React, { useState } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { addExpense } from "../reduxComp/actions";
import { useExpenseContext } from "../reduxComp/ExpenseContext";
import { FiX, FiCheck } from "react-icons/fi";

export default function QuickExpenseModal({ onClose }) {
  const dispatch = useDispatch();
  const { categories } = useExpenseContext();
  const token = sessionStorage.getItem("token");
  const BASE_URL = process.env.REACT_APP_BACKEND_API;

  const [formData, setFormData] = useState({
    price: "",
    description: "",
    category: "Food",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const activeCategories = (categories || []).filter(
    (c) => c && !c.includes("Choose")
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.price || !formData.description) {
      setError("Please specify both amount and description.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const res = await axios.post(`${BASE_URL}/addexpense`, formData, {
        headers: { Authorization: token },
      });

      if (res.status === 200 || res.status === 201) {
        dispatch(addExpense(res.data));
        onClose();
      }
    } catch (err) {
      console.error("Failed to add expense:", err);
      setError("Failed to record expense. Please verify server connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(3, 5, 8, 0.8)",
        backdropFilter: "blur(8px)",
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
      }}
      onClick={onClose}
    >
      <div
        className="vo-card"
        style={{
          width: "100%",
          maxWidth: "460px",
          padding: "24px",
          backgroundColor: "var(--vo-bg-surface-elevated)",
          border: "1px solid var(--vo-border-medium)",
          boxShadow: "var(--vo-shadow-elevated)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "20px",
            borderBottom: "1px solid var(--vo-border-subtle)",
            paddingBottom: "12px",
          }}
        >
          <div>
            <span style={{ fontSize: "11px", color: "var(--vo-cyan)", fontWeight: 700, letterSpacing: "0.08em" }}>
              COMMAND PROTOCOL
            </span>
            <h3 style={{ margin: 0, fontSize: "18px", color: "#fff", fontWeight: 700 }}>Log Transaction</h3>
          </div>
          <button
            onClick={onClose}
            className="vo-btn-ghost"
            style={{ padding: "6px", borderRadius: "var(--vo-radius-sm)" }}
          >
            <FiX size={18} />
          </button>
        </div>

        {error && (
          <div
            style={{
              padding: "10px 14px",
              backgroundColor: "rgba(244, 63, 94, 0.15)",
              border: "1px solid rgba(244, 63, 94, 0.3)",
              color: "var(--vo-rose-bright)",
              borderRadius: "var(--vo-radius-md)",
              fontSize: "12px",
              marginBottom: "16px",
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Amount Input */}
          <div style={{ marginBottom: "16px" }}>
            <label style={{ display: "block", fontSize: "12px", color: "var(--vo-text-secondary)", marginBottom: "6px", fontWeight: 600 }}>
              TRANSACTION AMOUNT (₹)
            </label>
            <div style={{ position: "relative" }}>
              <span
                style={{
                  position: "absolute",
                  left: "14px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--vo-cyan)",
                  fontSize: "18px",
                  fontFamily: "var(--vo-font-mono)",
                  fontWeight: 700,
                }}
              >
                ₹
              </span>
              <input
                type="number"
                step="any"
                required
                className="vo-input vo-tabular"
                style={{ paddingLeft: "34px", fontSize: "18px", fontWeight: 700 }}
                placeholder="0.00"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                autoFocus
              />
            </div>
          </div>

          {/* Description */}
          <div style={{ marginBottom: "16px" }}>
            <label style={{ display: "block", fontSize: "12px", color: "var(--vo-text-secondary)", marginBottom: "6px", fontWeight: 600 }}>
              DESCRIPTION / RECIPIENT
            </label>
            <input
              type="text"
              required
              className="vo-input"
              placeholder="e.g. AWS Cloud, Shell Petrol, Groceries"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          {/* Category Pills */}
          <div style={{ marginBottom: "24px" }}>
            <label style={{ display: "block", fontSize: "12px", color: "var(--vo-text-secondary)", marginBottom: "8px", fontWeight: 600 }}>
              CLASSIFICATION CATEGORY
            </label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {activeCategories.map((cat) => {
                const isSelected = formData.category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFormData({ ...formData, category: cat })}
                    style={{
                      background: isSelected ? "var(--vo-cyan)" : "var(--vo-bg-surface)",
                      color: isSelected ? "#05080e" : "var(--vo-text-secondary)",
                      border: isSelected ? "1px solid var(--vo-cyan)" : "1px solid var(--vo-border-medium)",
                      borderRadius: "var(--vo-radius-full)",
                      padding: "5px 12px",
                      fontSize: "12px",
                      fontWeight: 600,
                      cursor: "pointer",
                      transition: "all 0.15s ease",
                      boxShadow: isSelected ? "0 0 12px rgba(0, 229, 255, 0.4)" : "none",
                    }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action buttons */}
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
            <button
              type="button"
              className="vo-btn vo-btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="vo-btn vo-btn-primary"
              disabled={loading}
              style={{ minWidth: "120px" }}
            >
              {loading ? "Recording..." : (
                <>
                  <FiCheck size={16} /> Execute
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
