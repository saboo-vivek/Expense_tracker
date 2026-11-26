import React, { useState, useEffect } from "react";
import axios from "axios";
import { useSelector, useDispatch } from "react-redux";
import { fetchExpenses, deleteExpense, editExpense } from "../reduxComp/actions";
import { useExpenseContext } from "../reduxComp/ExpenseContext";
import {
  FiSearch,
  FiDownload,
  FiEdit2,
  FiTrash2,
  FiEye,
  FiX,
  FiCheck,
  FiChevronLeft,
  FiChevronRight,
  FiArrowUp,
  FiArrowDown,
} from "react-icons/fi";

export default function TransactionsPage() {
  const dispatch = useDispatch();
  const { categories } = useExpenseContext();
  const reduxExpenses = useSelector((state) => state.expenses?.expenses) || [];

  const token = sessionStorage.getItem("token");
  const BASE_URL = process.env.REACT_APP_BACKEND_API;

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc"); // 'asc' or 'desc'
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Edit State
  const [editItem, setEditItem] = useState(null);
  const [editForm, setEditForm] = useState({ price: "", description: "", category: "" });

  // Detail Drawer State
  const [detailItem, setDetailItem] = useState(null);

  useEffect(() => {
    if (reduxExpenses.length === 0) {
      loadData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadData = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/pastentries`, {
        headers: { Authorization: token },
      });
      if (res.data) {
        dispatch(fetchExpenses(res.data));
      }
    } catch (err) {
      console.error("Error fetching transactions:", err);
    }
  };

  // Filter & Search Logic
  const filtered = reduxExpenses.filter((item) => {
    const matchesCat = selectedCategory === "ALL" || item.category === selectedCategory;
    const matchesSearch =
      !searchQuery ||
      item.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  // Sort Logic
  const sorted = [...filtered].sort((a, b) => {
    if (sortField === "price") {
      const pA = Number(a.price) || 0;
      const pB = Number(b.price) || 0;
      return sortOrder === "asc" ? pA - pB : pB - pA;
    }
    // Default: date
    const dA = new Date(a.createdAt || 0).getTime();
    const dB = new Date(b.createdAt || 0).getTime();
    return sortOrder === "asc" ? dA - dB : dB - dA;
  });

  // Pagination
  const totalPages = Math.ceil(sorted.length / pageSize) || 1;
  const paginated = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Edit handler
  const handleOpenEdit = (item) => {
    setEditItem(item);
    setEditForm({
      price: item.price,
      description: item.description,
      category: item.category || "Food",
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editItem) return;

    try {
      await axios.put(`${BASE_URL}/update/${editItem._id}`, editForm, {
        headers: { Authorization: token },
      });
      dispatch(editExpense(editItem._id, editForm));
      setEditItem(null);
      loadData();
    } catch (err) {
      console.error("Error saving edits:", err);
    }
  };

  // Delete handler
  const handleDelete = async (id) => {
    if (!window.confirm("Confirm deletion of this transaction record?")) return;
    try {
      await axios.delete(`${BASE_URL}/deletexpense/${id}`, {
        headers: { Authorization: token },
      });
      dispatch(deleteExpense(id));
      loadData();
    } catch (err) {
      console.error("Error deleting transaction:", err);
    }
  };

  // Client-side CSV export
  const exportFilteredCSV = () => {
    const headers = ["ID", "Date", "Description", "Category", "Amount (INR)"];
    const rows = sorted.map((item) => [
      item._id,
      item.createdAt ? new Date(item.createdAt).toISOString() : "",
      `"${(item.description || "").replace(/"/g, '""')}"`,
      item.category || "General",
      item.price,
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `vantage_ledger_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const activeCategories = ["ALL", ...(categories || []).filter((c) => c && !c.includes("Choose"))];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* Header & Controls Toolbar */}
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
            LEDGER REGISTRY
          </span>
          <h2 style={{ fontSize: "22px", fontWeight: 800, margin: "2px 0 0 0", color: "#fff" }}>
            Transactions Management
          </h2>
          <div style={{ fontSize: "12px", color: "var(--vo-text-muted)", marginTop: "4px" }}>
            Showing <strong style={{ color: "#fff" }}>{sorted.length}</strong> matching transaction entries
          </div>
        </div>

        {/* Action buttons */}
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <button className="vo-btn vo-btn-secondary" onClick={exportFilteredCSV} title="Export filtered records as CSV">
            <FiDownload size={15} /> Export CSV
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div
        className="vo-card"
        style={{
          padding: "16px",
          display: "flex",
          flexDirection: "column",
          gap: "14px",
        }}
      >
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          {/* Search box */}
          <div style={{ position: "relative", flex: "1", minWidth: "240px" }}>
            <FiSearch
              style={{
                position: "absolute",
                left: "14px",
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--vo-text-muted)",
              }}
            />
            <input
              type="text"
              className="vo-input"
              style={{ paddingLeft: "38px" }}
              placeholder="Search description, recipient or category..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          {/* Sort selector */}
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <button
              className="vo-btn vo-btn-secondary"
              onClick={() => {
                if (sortField === "createdAt") {
                  setSortOrder(sortOrder === "asc" ? "desc" : "asc");
                } else {
                  setSortField("createdAt");
                  setSortOrder("desc");
                }
              }}
            >
              Date {sortField === "createdAt" && (sortOrder === "asc" ? <FiArrowUp /> : <FiArrowDown />)}
            </button>
            <button
              className="vo-btn vo-btn-secondary"
              onClick={() => {
                if (sortField === "price") {
                  setSortOrder(sortOrder === "asc" ? "desc" : "asc");
                } else {
                  setSortField("price");
                  setSortOrder("desc");
                }
              }}
            >
              Amount {sortField === "price" && (sortOrder === "asc" ? <FiArrowUp /> : <FiArrowDown />)}
            </button>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
          {activeCategories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => {
                  setSelectedCategory(cat);
                  setCurrentPage(1);
                }}
                style={{
                  background: isSelected ? "var(--vo-cyan-badge)" : "var(--vo-bg-surface)",
                  color: isSelected ? "var(--vo-cyan)" : "var(--vo-text-secondary)",
                  border: isSelected ? "1px solid rgba(0, 229, 255, 0.4)" : "1px solid var(--vo-border-subtle)",
                  borderRadius: "var(--vo-radius-full)",
                  padding: "4px 12px",
                  fontSize: "11px",
                  fontWeight: isSelected ? 700 : 500,
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Transactions Table */}
      <div className="vo-card" style={{ padding: "0", overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
            <thead>
              <tr style={{ background: "rgba(9, 13, 20, 0.9)", borderBottom: "1px solid var(--vo-border-medium)" }}>
                <th style={{ padding: "14px 18px", fontSize: "11px", color: "var(--vo-text-muted)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  DATE / TIME
                </th>
                <th style={{ padding: "14px 18px", fontSize: "11px", color: "var(--vo-text-muted)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  DESCRIPTION
                </th>
                <th style={{ padding: "14px 18px", fontSize: "11px", color: "var(--vo-text-muted)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  CATEGORY
                </th>
                <th style={{ padding: "14px 18px", fontSize: "11px", color: "var(--vo-text-muted)", textTransform: "uppercase", letterSpacing: "0.08em", textAlign: "right" }}>
                  AMOUNT
                </th>
                <th style={{ padding: "14px 18px", fontSize: "11px", color: "var(--vo-text-muted)", textTransform: "uppercase", letterSpacing: "0.08em", textAlign: "center" }}>
                  ACTIONS
                </th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: "32px", textAlign: "center", color: "var(--vo-text-muted)", fontSize: "13px" }}>
                    No transactions match your search or filter criteria.
                  </td>
                </tr>
              ) : (
                paginated.map((item) => {
                  const dateStr = item.createdAt
                    ? new Date(item.createdAt).toLocaleDateString("en-IN", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "Recent";

                  return (
                    <tr
                      key={item._id}
                      style={{
                        borderBottom: "1px solid var(--vo-border-subtle)",
                        transition: "background 0.15s",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "var(--vo-bg-surface-elevated)")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                    >
                      <td style={{ padding: "14px 18px", fontSize: "12px", color: "var(--vo-text-muted)", whiteSpace: "nowrap" }} className="vo-tabular">
                        {dateStr}
                      </td>
                      <td style={{ padding: "14px 18px", fontSize: "13px", fontWeight: 600, color: "#fff" }}>
                        {item.description}
                      </td>
                      <td style={{ padding: "14px 18px" }}>
                        <span className="vo-badge vo-badge-cyan" style={{ fontSize: "10px" }}>
                          {item.category || "Unclassified"}
                        </span>
                      </td>
                      <td style={{ padding: "14px 18px", textAlign: "right", fontSize: "14px", fontWeight: 700, color: "var(--vo-rose-bright)" }} className="vo-tabular">
                        -₹{Number(item.price).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: "14px 18px", textAlign: "center" }}>
                        <div style={{ display: "inline-flex", gap: "6px" }}>
                          <button
                            onClick={() => setDetailItem(item)}
                            className="vo-icon-action vo-icon-action-view"
                            style={{ padding: "6px", color: "var(--vo-cyan)" }}
                            title="Inspect Details"
                          >
                            <FiEye size={15} />
                          </button>
                          <button
                            onClick={() => handleOpenEdit(item)}
                            className="vo-icon-action vo-icon-action-edit"
                            style={{ padding: "6px", color: "var(--vo-text-secondary)" }}
                            title="Edit Record"
                          >
                            <FiEdit2 size={15} />
                          </button>
                          <button
                            onClick={() => handleDelete(item._id)}
                            className="vo-icon-action vo-icon-action-delete"
                            style={{ padding: "6px", color: "var(--vo-rose-bright)" }}
                            title="Delete Record"
                          >
                            <FiTrash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "14px 18px",
            borderTop: "1px solid var(--vo-border-subtle)",
            background: "rgba(9, 13, 20, 0.5)",
            flexWrap: "wrap",
            gap: "10px",
          }}
        >
          <div style={{ fontSize: "12px", color: "var(--vo-text-muted)" }}>
            Page <strong style={{ color: "#fff" }}>{currentPage}</strong> of <strong style={{ color: "#fff" }}>{totalPages}</strong>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              style={{
                background: "var(--vo-bg-surface)",
                color: "var(--vo-text-primary)",
                border: "1px solid var(--vo-border-medium)",
                borderRadius: "var(--vo-radius-sm)",
                padding: "4px 8px",
                fontSize: "12px",
              }}
            >
              <option value={10}>10 per page</option>
              <option value={25}>25 per page</option>
              <option value={50}>50 per page</option>
            </select>

            <button
              className="vo-btn vo-btn-secondary"
              style={{ padding: "6px 10px" }}
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage(currentPage - 1)}
            >
              <FiChevronLeft />
            </button>
            <button
              className="vo-btn vo-btn-secondary"
              style={{ padding: "6px 10px" }}
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
            >
              <FiChevronRight />
            </button>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {editItem && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(2, 4, 8, 0.8)",
            backdropFilter: "blur(8px)",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
          }}
          onClick={() => setEditItem(null)}
        >
          <div
            className="vo-card"
            style={{ width: "100%", maxWidth: "420px", padding: "24px" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
              <h3 style={{ margin: 0, fontSize: "16px", color: "#fff" }}>Edit Transaction</h3>
              <button className="vo-btn-ghost" onClick={() => setEditItem(null)}>
                <FiX />
              </button>
            </div>

            <form onSubmit={handleSaveEdit}>
              <div style={{ marginBottom: "14px" }}>
                <label style={{ fontSize: "11px", color: "var(--vo-text-secondary)", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                  AMOUNT (₹)
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  className="vo-input vo-tabular"
                  value={editForm.price}
                  onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                />
              </div>

              <div style={{ marginBottom: "14px" }}>
                <label style={{ fontSize: "11px", color: "var(--vo-text-secondary)", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                  DESCRIPTION
                </label>
                <input
                  type="text"
                  required
                  className="vo-input"
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                />
              </div>

              <div style={{ marginBottom: "20px" }}>
                <label style={{ fontSize: "11px", color: "var(--vo-text-secondary)", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                  CATEGORY
                </label>
                <select
                  className="vo-input"
                  value={editForm.category}
                  onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                >
                  {(categories || []).filter((c) => c && !c.includes("Choose")).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                <button type="button" className="vo-btn vo-btn-secondary" onClick={() => setEditItem(null)}>
                  Cancel
                </button>
                <button type="submit" className="vo-btn vo-btn-primary">
                  <FiCheck /> Save Edits
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Details Drawer */}
      {detailItem && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(2, 4, 8, 0.8)",
            backdropFilter: "blur(6px)",
            zIndex: 1000,
            display: "flex",
            justifyContent: "flex-end",
          }}
          onClick={() => setDetailItem(null)}
        >
          <div
            style={{
              width: "100%",
              maxWidth: "380px",
              background: "var(--vo-bg-surface-elevated)",
              height: "100%",
              padding: "24px",
              borderLeft: "1px solid var(--vo-border-medium)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                <span style={{ fontSize: "11px", color: "var(--vo-cyan)", fontWeight: 700 }}>TRANSACTION TELEMETRY</span>
                <button className="vo-btn-ghost" onClick={() => setDetailItem(null)}>
                  <FiX />
                </button>
              </div>

              <div style={{ fontSize: "28px", fontWeight: 800, color: "var(--vo-rose-bright)", marginBottom: "16px" }} className="vo-tabular">
                -₹{Number(detailItem.price).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <div>
                  <span style={{ fontSize: "11px", color: "var(--vo-text-muted)" }}>DESCRIPTION</span>
                  <div style={{ fontSize: "15px", fontWeight: 600, color: "#fff", marginTop: "2px" }}>
                    {detailItem.description}
                  </div>
                </div>

                <div>
                  <span style={{ fontSize: "11px", color: "var(--vo-text-muted)" }}>CATEGORY CLASSIFICATION</span>
                  <div style={{ marginTop: "4px" }}>
                    <span className="vo-badge vo-badge-cyan">{detailItem.category || "General"}</span>
                  </div>
                </div>

                <div>
                  <span style={{ fontSize: "11px", color: "var(--vo-text-muted)" }}>TIMESTAMP</span>
                  <div style={{ fontSize: "13px", color: "#fff", marginTop: "2px" }} className="vo-tabular">
                    {detailItem.createdAt ? new Date(detailItem.createdAt).toLocaleString("en-IN") : "Recent"}
                  </div>
                </div>

                <div>
                  <span style={{ fontSize: "11px", color: "var(--vo-text-muted)" }}>RECORD IDENTIFIER (MONGODB)</span>
                  <div style={{ fontSize: "11px", color: "var(--vo-text-code)", fontFamily: "var(--vo-font-mono)", marginTop: "2px" }}>
                    {detailItem._id}
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                className="vo-btn vo-btn-danger"
                style={{ flex: 1 }}
                onClick={() => {
                  handleDelete(detailItem._id);
                  setDetailItem(null);
                }}
              >
                <FiTrash2 /> Delete
              </button>
              <button
                className="vo-btn vo-btn-secondary"
                style={{ flex: 1 }}
                onClick={() => {
                  handleOpenEdit(detailItem);
                  setDetailItem(null);
                }}
              >
                <FiEdit2 /> Edit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
