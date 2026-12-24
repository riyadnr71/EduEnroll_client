"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import SiteNav from "../../../components/SiteNav";
import api, { dataOf } from "../../../services/api";
export default function PaymentSuccess() {
  const [status, setStatus] = useState("Checking payment with the server…");
  useEffect(() => {
    const id = new URLSearchParams(location.search).get("session_id");
    if (!id) {
      setStatus("No checkout session was provided.");
      return;
    }
    api
      .get(`/payments/verify/${encodeURIComponent(id)}`)
      .then((r) =>
        setStatus(
          dataOf(r).status === "paid"
            ? "Payment confirmed. Your enrollment is awaiting instructor approval."
            : "Payment is still processing. Refresh this page in a moment.",
        ),
      )
      .catch(() =>
        setStatus(
          "We could not verify this checkout yet. Check your payment history shortly.",
        ),
      );
  }, []);
  return (
    <>
      <SiteNav />
      <main
        className="container"
        style={{ padding: "80px 0", maxWidth: 650, textAlign: "center" }}
      >
        <div className="card" style={{ padding: 38 }}>
          <div className="eyebrow">Checkout update</div>
          <h1>Payment status</h1>
          <p style={{ color: "#68778d" }}>{status}</p>
          <Link className="btn" href="/dashboard">
            Go to dashboard
          </Link>
        </div>
      </main>
    </>
  );
}
