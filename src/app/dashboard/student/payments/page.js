"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import SiteNav from "../../../../components/SiteNav";
import StudentNav from "../../../../components/student/StudentNav";
import api, { dataOf } from "../../../../services/api";
import { useAuth } from "../../../../context/AuthContext";
const money = (cents) => `${((cents || 0) / 100).toFixed(2)}`;
export default function StudentPaymentsPage() {
  const { user, loading } = useAuth(),
    router = useRouter();
  const [data, setData] = useState({
      items: [],
      pagination: { total: 0, pages: 1 },
    }),
    [search, setSearch] = useState(""),
    [status, setStatus] = useState("all"),
    [page, setPage] = useState(1),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const load = useCallback(async () => {
    setBusy(true);
    setError("");
    try {
      setData(
        dataOf(
          await api.get("/payments/my", {
            params: { search, status, page, limit: 10 },
          }),
        ),
      );
    } catch (e) {
      setError(e.response?.data?.message || "Payments could not be loaded.");
    } finally {
      setBusy(false);
    }
  }, [search, status, page]);
  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login?next=/dashboard/student/payments");
      return;
    }
    if (user.role !== "student") {
      router.replace("/dashboard");
      return;
    }
    load();
  }, [loading, user, router, load]);
  if (loading || !user || user.role !== "student")
    return (
      <>
        <SiteNav />
        <main className="container" style={{ padding: 45 }}>
          Loading payment history…
        </main>
      </>
    );
  return (
    <>
      <SiteNav />
      <main className="container student-shell">
        <div className="eyebrow">Student workspace</div>
        <h1>Payment history</h1>
        <p className="student-lead">
          Payment status is confirmed by Stripe and displayed from your account
          records.
        </p>
        <StudentNav />
        <div className="student-filter-row">
          <input
            className="field"
            placeholder="Search course or transaction reference"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
          />
          <select
            className="field"
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value);
            }}
          >
            {["all", "paid", "pending", "failed", "refunded"].map((s) => (
              <option key={s} value={s}>
                {s === "all"
                  ? "All payment statuses"
                  : s === "failed"
                    ? "Failed / expired"
                    : s}
              </option>
            ))}
          </select>
          <button className="btn btn-outline" onClick={load} disabled={busy}>
            {busy ? "Refreshing…" : "Refresh"}
          </button>
        </div>
        {error && (
          <div role="alert" className="instructor-alert error">
            {error}
          </div>
        )}
        {busy && !data.items.length ? (
          <div className="instructor-empty">Loading payment history…</div>
        ) : data.items.length ? (
          <div className="student-payment-list">
            {data.items.map((p) => (
              <article className="student-payment-card" key={p._id}>
                <div>
                  <h2>{p.course?.title || "Course payment"}</h2>
                  <p>
                    {p.paidAt
                      ? `Paid ${new Date(p.paidAt).toLocaleDateString()}`
                      : `Created ${new Date(p.createdAt).toLocaleDateString()}`}
                  </p>
                </div>
                <div className="student-payment-total">
                  <strong>
                    {money(p.amount)} {p.currency?.toUpperCase()}
                  </strong>
                  <span className={`status-pill ${p.status}`}>
                    {p.status === "failed" ? "failed / expired" : p.status}
                  </span>
                </div>
                <div className="student-payment-reference">
                  <small>
                    Transaction:{" "}
                    {p.stripePaymentIntentId ||
                      p.stripeSessionId ||
                      "Not available"}
                  </small>
                </div>
              </article>
            ))}
          </div>
        ) : !error ? (
          <div className="instructor-empty">No payments match this filter.</div>
        ) : null}
        <Pager data={data.pagination} page={page} setPage={setPage} />
      </main>
    </>
  );
}
function Pager({ data, page, setPage }) {
  return data?.total ? (
    <div className="instructor-pagination">
      <span>
        {data.total} payments · Page {page} of {Math.max(1, data.pages)}
      </span>
      <div>
        <button
          className="btn btn-outline"
          disabled={page <= 1}
          onClick={() => setPage(page - 1)}
        >
          Previous
        </button>
        <button
          className="btn btn-outline"
          disabled={page >= data.pages}
          onClick={() => setPage(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  ) : null;
}
