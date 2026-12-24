"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import SiteNav from "../../../components/SiteNav";
import StudentNav from "../../../components/student/StudentNav";
import api, { dataOf } from "../../../services/api";
import { useAuth } from "../../../context/AuthContext";
const money = (cents) => `$${((cents || 0) / 100).toFixed(2)}`;
export default function StudentDashboard() {
  const { user, loading } = useAuth(),
    router = useRouter();
  const [payload, setPayload] = useState(null),
    [error, setError] = useState("");
  async function refreshDashboard() {
    try {
      setPayload(dataOf(await api.get("/dashboard/student")));
    } catch (e) {
      setError(
        e.response?.data?.message || "Your dashboard could not be refreshed.",
      );
    }
  }
  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login?next=/dashboard/student");
      return;
    }
    if (user.role !== "student") {
      router.replace("/dashboard");
      return;
    }
    api
      .get("/dashboard/student")
      .then((response) => setPayload(dataOf(response)))
      .catch((e) =>
        setError(
          e.response?.data?.message || "Your dashboard could not be loaded.",
        ),
      );
  }, [loading, user, router]);
  if (loading || !user || user.role !== "student")
    return (
      <>
        <SiteNav />
        <main className="container" style={{ padding: 45 }}>
          Loading student dashboard…
        </main>
      </>
    );
  const stats = payload?.stats;
  return (
    <>
      <SiteNav />
      <main className="container student-shell">
        <div className="eyebrow">Student workspace</div>
        <h1>Welcome, {user.name.split(" ")[0]}</h1>
        <p className="student-lead">
          Keep track of your courses, progress and payments.
        </p>
        <StudentNav />
        {error && (
          <div role="alert" className="instructor-alert error">
            {error}
          </div>
        )}
        {!stats && !error && (
          <div className="instructor-empty">
            Loading your learning statistics…
          </div>
        )}
        {stats && (
          <>
            <div className="instructor-stat-grid student-stats">
              {[
                ["Total enrollments", stats.totalEnrollments],
                ["Pending", stats.pendingEnrollments],
                ["Approved", stats.approvedEnrollments],
                ["Completed", stats.completedEnrollments],
                ["Successful payments", stats.successfulPayments],
                ["Total paid", money(stats.totalPaid)],
              ].map(([label, value]) => (
                <div className="instructor-card stat-card" key={label}>
                  <span>{label}</span>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>
            <div className="student-overview-header">
              <h2>Recent learning</h2>
              <Link
                className="btn btn-outline"
                href="/dashboard/student/enrollments"
              >
                View all
              </Link>
            </div>
            {payload.recentEnrollments?.length ? (
              payload.recentEnrollments.map((row) => (
                <EnrollmentCard
                  key={row._id}
                  row={row}
                  onChanged={refreshDashboard}
                />
              ))
            ) : (
              <div className="instructor-empty">
                You have no enrollments yet.{" "}
                <Link href="/courses" className="student-inline-link">
                  Browse courses
                </Link>
              </div>
            )}
          </>
        )}
      </main>
    </>
  );
}
function EnrollmentCard({ row, onChanged }) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function payNow() {
    setBusy(true);
    setError("");
    try {
      const { url } = dataOf(await api.post(`/payments/resume/${row._id}`));
      window.location.assign(url);
    } catch (e) {
      setError(e.response?.data?.message || "Could not reopen checkout.");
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
        e.response?.data?.message || "Could not cancel this enrollment.",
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
        <h3>{row.course?.title || "Course unavailable"}</h3>
        <p>
          Instructor: {row.course?.instructor?.name || "—"} · Enrolled{" "}
          {new Date(row.enrolledAt).toLocaleDateString()}
        </p>
        <div className="student-status-row">
          <span className={`status-pill ${row.status.toLowerCase()}`}>
            {row.status}
          </span>
          <span className={`status-pill ${row.payment?.status || "pending"}`}>
            Payment: {row.payment?.status || "unavailable"}
          </span>
        </div>
        {error && (
          <div
            role="alert"
            className="instructor-alert error"
            style={{ marginTop: 8 }}
          >
            {error}
          </div>
        )}
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {row.status === "Pending" && row.payment?.status === "pending" && (
          <>
            <button className="btn" disabled={busy} onClick={payNow}>
              {busy ? "Please wait…" : "Pay Now"}
            </button>
            <button
              className="btn btn-outline"
              disabled={busy}
              onClick={cancel}
            >
              Cancel
            </button>
          </>
        )}
        {row.course?.slug && row.course?.status === "published" && (
          <Link className="text-action" href={`/courses/${row.course.slug}`}>
            Course details
          </Link>
        )}
      </div>
    </article>
  );
}
