import React, { useState, useEffect, useCallback, createContext, useContext } from "react";
import axios from "axios";
import { load } from "@cashfreepayments/cashfree-js";

const ExpenseContext = createContext();

export const useExpenseContext = () => useContext(ExpenseContext);

export const ExpenseProvider = ({ children }) => {
  const token = sessionStorage.getItem("token");
  const BASE_URL = process.env.REACT_APP_BACKEND_API;

  const parseJwt = (jwtToken) => {
    if (!jwtToken) return null;
    try {
      return JSON.parse(atob(jwtToken.split(".")[1]));
    } catch (e) {
      return null;
    }
  };

  const decoded = parseJwt(token);

  const [userProfile, setUserProfile] = useState(() =>
    decoded
      ? {
          id: decoded._id,
          name: decoded.name || decoded.email?.split("@")[0] || "User",
          email: decoded.email || "",
          ispremiumuser: !!decoded.ispremiumuser,
          subscriptionStatus: decoded.ispremiumuser ? "PRO" : "FREE",
        }
      : null
  );
  const [membershipLoading, setMembershipLoading] = useState(!!token);
  const [paymentState, setPaymentState] = useState({ status: "idle", message: "" });

  const categories = [
    "Choose Category...",
    "Books",
    "Electronics",
    "Vehicles",
    "Food",
    "Shopping",
    "Rent",
    "Bill",
    "Travel",
  ];

  // Authoritative membership sync from backend /user/me
  const refreshMembership = useCallback(async () => {
    const activeToken = sessionStorage.getItem("token");
    if (!activeToken || !BASE_URL) {
      setMembershipLoading(false);
      return null;
    }

    try {
      setMembershipLoading(true);
      const res = await axios.get(`${BASE_URL}/user/me`, {
        headers: { Authorization: activeToken },
      });

      if (res.data?.user) {
        const u = res.data.user;
        const isPro = !!(u.ispremiumuser || u.subscriptionStatus === "PRO");
        setUserProfile({
          ...u,
          id: u._id || u.id,
          ispremiumuser: isPro,
          subscriptionStatus: isPro ? "PRO" : "FREE",
        });
        return u;
      }
    } catch (err) {
      // Keep decoded fallback if network offline
    } finally {
      setMembershipLoading(false);
    }
    return null;
  }, [BASE_URL]);

  useEffect(() => {
    refreshMembership();
  }, [refreshMembership]);

  const checkPaymentStatus = useCallback(
    async (order_id, cancelled = false) => {
      const activeToken = sessionStorage.getItem("token");
      try {
        setPaymentState({ status: "verifying", message: "Verifying payment with gateway..." });
        const response = await axios.post(
          `${BASE_URL}/purchase/updatetransactionstatus`,
          { order_id, cancelled },
          { headers: { Authorization: activeToken } }
        );

        if (response.data.success) {
          if (response.data.token) {
            sessionStorage.setItem("token", response.data.token);
          }
          await refreshMembership();
          setPaymentState({
            status: "success",
            message: response.data.message || "Payment verified! Pro membership is now active.",
          });
          return { success: true };
        } else {
          setPaymentState({
            status: cancelled ? "cancelled" : "failed",
            message: response.data.message || "Payment was not completed.",
          });
          return { success: false, message: response.data.message };
        }
      } catch (error) {
        const msg = error.response?.data?.message || "Failed to verify payment status.";
        setPaymentState({ status: "failed", message: msg });
        return { success: false, message: msg };
      }
    },
    [BASE_URL, refreshMembership]
  );

  const handlePremium = async () => {
    const activeToken = sessionStorage.getItem("token");
    if (!activeToken) return;

    try {
      setPaymentState({ status: "initiating", message: "Creating secure payment session..." });
      const response = await axios.get(`${BASE_URL}/purchase/premium`, {
        headers: { Authorization: activeToken },
      });

      const { payment_session_id, order_id } = response.data;
      if (!payment_session_id) {
        throw new Error("Failed to get payment session ID");
      }

      const cashfree = await load({ mode: "sandbox" });
      if (!cashfree || !cashfree.checkout) {
        throw new Error("Payment gateway SDK failed to load");
      }

      setPaymentState({ status: "checkout", message: "Complete payment in the Cashfree window..." });

      const result = await cashfree.checkout({
        paymentSessionId: payment_session_id,
        redirectTarget: "_modal",
      });

      if (result.error) {
        await checkPaymentStatus(order_id, true);
        return;
      }

      if (result.paymentDetails) {
        await checkPaymentStatus(order_id, false);
      } else {
        // User closed modal without completing payment
        await checkPaymentStatus(order_id, false);
      }
    } catch (error) {
      const msg = error.response?.data?.message || error.message || "Failed to initiate Pro upgrade.";
      setPaymentState({ status: "failed", message: msg });
    }
  };

  const clearPaymentState = () => setPaymentState({ status: "idle", message: "" });

  const clearMembership = useCallback(() => {
    setUserProfile(null);
    setMembershipLoading(false);
    setPaymentState({ status: "idle", message: "" });
  }, []);

  const isPro = !!(userProfile?.ispremiumuser || userProfile?.subscriptionStatus === "PRO");

  // Dynamically switch browser tab icon & title to golden theme for Premium users
  useEffect(() => {
    const iconHref = isPro ? "/easykhata-icon-pro.svg?v=3" : "/easykhata-icon.svg?v=3";
    document.title = isPro ? "EasyKhata Pro" : "EasyKhata";
    const iconLinks = document.querySelectorAll("link[rel*='icon']");
    iconLinks.forEach((el) => {
      el.setAttribute("href", iconHref);
    });
  }, [isPro]);

  return (
    <ExpenseContext.Provider
      value={{
        handlePremium,
        checkPaymentStatus,
        refreshMembership,
        clearMembership,
        clearPaymentState,
        paymentState,
        userProfile,
        isPro,
        membershipLoading,
        categories,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
};
