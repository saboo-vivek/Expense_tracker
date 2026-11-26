import React, { useState, useEffect } from "react";
import axios from "axios";
import { useSelector, useDispatch } from "react-redux";
import { fetchExpenses } from "../reduxComp/actions";
import { useExpenseContext } from "../reduxComp/ExpenseContext";
import { FiLock, FiShield, FiBarChart2, FiTrendingUp, FiAward, FiSliders } from "react-icons/fi";

import DateRangeSelector from "./DateRangeSelector";
import FinancialInsightsCard from "./FinancialInsightsCard";
import SpendingTrendChart from "./SpendingTrendChart";
import CumulativeSpendingChart from "./CumulativeSpendingChart";
import CategoryDonutChart from "./CategoryDonutChart";
import MonthlyComparisonChart from "./MonthlyComparisonChart";
import TopCategoriesBarChart from "./TopCategoriesBarChart";
import SpendingHeatmap from "./SpendingHeatmap";
import { CardSkeleton } from "../common/LoadingSkeleton";

export default function AnalyticsPage() {
  const dispatch = useDispatch();
  const token = sessionStorage.getItem("token");
  const BASE_URL = process.env.REACT_APP_BACKEND_API;

  const { isPro, membershipLoading, handlePremium } = useExpenseContext();
  const reduxExpenses = useSelector((state) => state.expenses?.expenses) || [];
  const [activeRange, setActiveRange] = useState("month");
  const [monthlyBudget, setMonthlyBudget] = useState(() => {
    return Number(localStorage.getItem("vantage_overall_budget")) || 35000;
  });

  useEffect(() => {
    if (!isPro) return;
    if (reduxExpenses.length === 0) {
      loadData();
    }
    fetchOverallBudget();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPro]);

  const loadData = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/pastentries`, {
        headers: { Authorization: token },
      });
      if (res.data) {
        dispatch(fetchExpenses(res.data));
      }
    } catch (err) {
      console.error("Error fetching telemetry:", err);
    }
  };

  const fetchOverallBudget = async () => {
    if (!token) return;
    try {
      const res = await axios.get(`${BASE_URL}/budgets`, {
        headers: { Authorization: token },
      });
      if (res.data?.budgets) {
        const overall = res.data.budgets.find((b) => b.category === "OVERALL");
        if (overall && overall.amount !== undefined) {
          setMonthlyBudget(Number(overall.amount));
          localStorage.setItem("vantage_overall_budget", String(overall.amount));
        }
      }
    } catch (err) {
      // safe fallback
    }
  };

  if (membershipLoading) {
    return (
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "20px" }}>
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  // Pro-exclusive access gate for Free users
  if (!isPro) {
    return (
      <div
        data-testid="analytics-pro-gate"
        className="vo-card"
        style={{
          padding: "40px 32px",
          maxWidth: "760px",
          margin: "20px auto",
          textAlign: "center",
          background: "radial-gradient(circle at 50% 0%, rgba(0, 229, 255, 0.08), transparent 60%), var(--vo-bg-card)",
          border: "1px solid rgba(0, 229, 255, 0.22)",
        }}
      >
        <div
          style={{
            width: "58px",
            height: "58px",
            borderRadius: "50%",
            margin: "0 auto 18px auto",
            background: "rgba(245, 158, 11, 0.12)",
            border: "1px solid rgba(245, 158, 11, 0.35)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--vo-amber-bright)",
          }}
        >
          <FiLock size={24} />
        </div>

        <span style={{ fontSize: "11px", color: "var(--vo-amber-bright)", fontWeight: 700, letterSpacing: "0.1em" }}>
          PRO EXCLUSIVE FEATURE
        </span>
        <h2 style={{ fontSize: "24px", fontWeight: 800, color: "#fff", margin: "8px 0 10px 0" }}>
          Unlock EasyKhata Analytics
        </h2>
        <p style={{ fontSize: "14px", color: "var(--vo-text-secondary)", maxWidth: "520px", margin: "0 auto 28px auto" }}>
          Upgrade to a Pro Membership to access interactive spending trajectories, category breakdowns,
          cumulative budget pacing, and calendar intensity heatmaps.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
            gap: "12px",
            textAlign: "left",
            marginBottom: "28px",
          }}
        >
          {[
            { icon: <FiBarChart2 />, title: "Advanced Analytics", desc: "Explore detailed multi-cycle financial insights." },
            { icon: <FiTrendingUp />, title: "Financial Insights", desc: "Understand spending patterns and daily velocity." },
            { icon: <FiAward />, title: "Premium Experience", desc: "Full access to Pro-exclusive functionality." },
            { icon: <FiSliders />, title: "More Control", desc: "Make sharper decisions with deeper visibility." },
          ].map((b) => (
            <div
              key={b.title}
              style={{
                background: "var(--vo-bg-surface)",
                border: "1px solid var(--vo-border-subtle)",
                borderRadius: "var(--vo-radius-md)",
                padding: "14px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--vo-cyan)", fontWeight: 700, fontSize: "13px" }}>
                {b.icon}
                <span>{b.title}</span>
              </div>
              <div style={{ fontSize: "11.5px", color: "var(--vo-text-muted)", marginTop: "6px" }}>{b.desc}</div>
            </div>
          ))}
        </div>

        <button
          className="vo-btn vo-btn-primary"
          onClick={handlePremium}
          style={{ padding: "12px 28px", fontSize: "14px" }}
          data-testid="analytics-upgrade-btn"
        >
          <FiShield size={16} /> Upgrade to Pro
        </button>
      </div>
    );
  }

  // Filter expenses according to date range (using start-of-day boundaries)
  const now = new Date();
  const filteredExpenses = reduxExpenses.filter((item) => {
    if (!item.createdAt) return true;
    const itemDate = new Date(item.createdAt);

    if (activeRange === "7d") {
      const past = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7, 0, 0, 0, 0);
      return itemDate >= past;
    }
    if (activeRange === "month") {
      return itemDate.getFullYear() === now.getFullYear() && itemDate.getMonth() === now.getMonth();
    }
    if (activeRange === "last_month") {
      const lastMonth = now.getMonth() === 0 ? 11 : now.getMonth() - 1;
      const year = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
      return itemDate.getFullYear() === year && itemDate.getMonth() === lastMonth;
    }
    if (activeRange === "3m") {
      const past = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate(), 0, 0, 0, 0);
      return itemDate >= past;
    }
    if (activeRange === "year") {
      return itemDate.getFullYear() === now.getFullYear();
    }
    return true;
  });

  const totalFiltered = filteredExpenses.reduce((sum, item) => sum + (Number(item.price) || 0), 0);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }} data-testid="analytics-unlocked-view">
      {/* Header & Range Filters */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
        <div>
          <span style={{ fontSize: "11px", color: "var(--vo-cyan)", fontWeight: 700, letterSpacing: "0.08em" }}>
            TELEMETRY MATRIX
          </span>
          <h2 style={{ fontSize: "22px", fontWeight: 800, margin: "2px 0 0 0", color: "#fff" }}>
            Financial Analytics & Patterns
          </h2>
          <div style={{ fontSize: "12px", color: "var(--vo-text-muted)", marginTop: "4px" }}>
            Analyzing <strong style={{ color: "#fff" }}>{filteredExpenses.length}</strong> transactions totaling{" "}
            <strong style={{ color: "var(--vo-cyan)" }} className="vo-tabular">
              ₹{totalFiltered.toLocaleString("en-IN")}
            </strong>
          </div>
        </div>

        <DateRangeSelector activeRange={activeRange} onSelectRange={setActiveRange} />
      </div>

      {/* Intelligence Engine Insights Card */}
      <FinancialInsightsCard expenses={filteredExpenses} />

      {/* Primary Graphs Row: Daily Trend & Category Distribution */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
          gap: "20px",
        }}
      >
        <SpendingTrendChart expenses={filteredExpenses} />
        <CategoryDonutChart expenses={filteredExpenses} />
      </div>

      {/* Secondary Graphs Row: Cumulative Spending & Top Categories */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
          gap: "20px",
        }}
      >
        <CumulativeSpendingChart expenses={filteredExpenses} monthlyBudget={monthlyBudget} />
        <TopCategoriesBarChart expenses={filteredExpenses} />
      </div>

      {/* Third Graphs Row: Multi-Cycle Comparison & Calendar Heatmap */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
          gap: "20px",
        }}
      >
        <MonthlyComparisonChart expenses={reduxExpenses} />
        <SpendingHeatmap expenses={reduxExpenses} />
      </div>
    </div>
  );
}
