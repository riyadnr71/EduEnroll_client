"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import SiteNav from "../../../../components/SiteNav";
import StudentNav from "../../../../components/student/StudentNav";
import api, { dataOf } from "../../../../services/api";
import { useAuth } from "../../../../context/AuthContext";
const statuses = [
  "all",
  "Pending",
  "Paid",
  "Approved",
  "Completed",
  "Cancelled",
];
export default function StudentEnrollmentsPage() {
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
          await api.get("/enrollments/my", {
            params: { search, status, page, limit: 10 },
          }),
        ),
      );
    } catch (e) {
      setError(e.response?.data?.message || "Enrollments could not be loaded.");
    } finally {
      setBusy(false);
    }
  }, [search, status, page]);
  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login?next=/dashboard/student/enrollments");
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
          Loading learning history…
        </main>
      </>
    );
  return (
    <>
      <SiteNav />
      <main className="container student-shell">
        <div className="eyebrow">Student workspace</div>
        <h1>My learning</h1>
        <p className="student-lead">
          Your enrollment history and current course status.
        </p>
        <StudentNav />
        <div className="student-filter-row">
          <input
            className="field"
            placeholder="Search course title"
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
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s === "all" ? "All enrollment statuses" : s}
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
          <div className="instructor-empty">Loading your enrollments…</div>
        ) : data.items.length ? (
          data.items.map((row) => (
            <EnrollmentRow key={row._id} row={row} onChanged={load} />
          ))
        ) : !error ? (
          <div className="instructor-empty">
            No enrollments match this filter.{" "}
            <Link href="/courses" className="student-inline-link">
              Browse courses
            </Link>
          </div>
        ) : null}
        <Pager data={data.pagination} page={page} setPage={setPage} />
      </main>
    </>
  );
}
function EnrollmentRow({ row, onChanged }) {
  const payment = row.payment,
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function payNow() {
    setBusy(true);
    setError("");
    try {
      const { url } = dataOf(await api.post(`/payments/resume/${row._id}`));
      window.location.assign(url);
    } catch (e) {
      setError(
        e.response?.data?.message ||
          "Could not reopen checkout. Please refresh and try again.",
      );
      setBusy(false);
    }
  }
  async function cancel() {
    if (!window.confirm("Cancel this pending enrollment?")) return;
    setBusy(true);
    setError("");
    try {
      await api.post(`/enrollments/my/${row._id}/cancel`);
      await onChanged();
    } catch (e) {
      setError(
        e.response?.data?.message ||
          "Could not cancel this enrollment. Please refresh and try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <article className="student-enrollment-card">
      {row.course?.thumbnail ? (
        <img src={row.course.thumbnail} alt="" />
      ) : (
        <div className="student-course-placeholder">Course</div>
      )}
      <div className="student-course-info">
        <h2>{row.course?.title || "Course unavailable"}</h2>
        <p>
          Instructor: {row.course?.instructor?.name || "—"} · Enrolled{" "}
          {new Date(row.enrolledAt).toLocaleDateString()}
        </p>
        <div className="student-status-row">
          <span className={`status-pill ${row.status.toLowerCase()}`}>
            {row.status}
          </span>
          <span className={`status-pill ${payment?.status || "pending"}`}>
            Payment: {payment?.status || "unavailable"}
          </span>
          {payment && (
            <span className="student-amount">
              {(payment.amount / 100).toFixed(2)}{" "}
              {payment.currency?.toUpperCase()}
            </span>
          )}
        </div>
        {error && (
          <div
            role="alert"
            className="instructor-alert error"
            style={{ marginTop: 10 }}
          >
            {error}
          </div>
        )}
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {row.status === "Pending" && payment?.status === "pending" && (
          <>
            <button className="btn" onClick={payNow} disabled={busy}>
              {busy ? "Please wait…" : "Pay Now"}
            </button>
            <button
              className="btn btn-outline"
              onClick={cancel}
              disabled={busy}
            >
              Cancel
            </button>
          </>
        )}
        {row.course?.slug && row.course?.status === "published" && (
          <Link
            className="btn btn-outline"
            href={`/courses/${row.course.slug}`}
          >
            Course details
          </Link>
        )}
      </div>
    </article>
  );
}
function Pager({ data, page, setPage }) {
  return data?.total ? (
    <div className="instructor-pagination">
      <span>
        {data.total} enrollments · Page {page} of {Math.max(1, data.pages)}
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
