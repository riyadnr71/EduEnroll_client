"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import SiteNav from "../../components/SiteNav";
import api, { dataOf } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
const money = (n) => `$${((n || 0) / 100).toFixed(2)}`;
export default function Dashboard() {
  const { user, loading } = useAuth(),
    router = useRouter(),
    [payload, setPayload] = useState(null),
    [error, setError] = useState("");
  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login?next=/dashboard");
      return;
    }
    if (user.role === "instructor") {
      router.replace("/dashboard/instructor");
      return;
    }
    if (user.role === "admin") {
      router.replace("/dashboard/admin");
      return;
    }
    api
      .get(`/dashboard/${user.role}`)
      .then((r) => setPayload(dataOf(r)))
      .catch((e) =>
        setError(
          e.response?.data?.message || "Dashboard data could not be loaded.",
        ),
      );
  }, [user, loading]);
  if (loading || !user || user.role === "instructor" || user.role === "admin")
    return (
      <>
        <SiteNav />
        <main className="container" style={{ padding: 50 }}>
          Loading your dashboard…
        </main>
      </>
    );
  return (
    <>
      <SiteNav />
      <main className="container" style={{ padding: "38px 0 70px" }}>
        <div className="eyebrow">{user.role} workspace</div>
        <h1 style={{ fontSize: 36, letterSpacing: "-.04em", margin: "8px 0" }}>
          Hello, {user.name.split(" ")[0]}
        </h1>
        <p style={{ color: "#718097" }}>
          Here’s what’s happening with your learning.
        </p>
        {error ? (
          <div className="card" style={{ padding: 22, color: "#a32d3d" }}>
            {error}
          </div>
        ) : payload ? (
          <>
            {user.role === "student" && (
              <>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))",
                    gap: 14,
                    margin: "24px 0",
                  }}
                >
                  {[
                    ["Enrollments", payload.stats.enrollments],
                    ["In progress", payload.stats.active],
                    ["Paid", money(payload.stats.spent)],
                  ].map(([a, b]) => (
                    <div className="card" style={{ padding: 20 }} key={a}>
                      <div style={{ color: "#738096", fontSize: 13 }}>{a}</div>
                      <strong
                        style={{ fontSize: 26, display: "block", marginTop: 9 }}
                      >
                        {b}
                      </strong>
                    </div>
                  ))}
                </div>
                <h2 style={{ fontSize: 22 }}>My enrollments</h2>
                {payload.enrollments.length ? (
                  payload.enrollments.map((e) => (
                    <div
                      className="card"
                      key={e._id}
                      style={{
                        padding: 18,
                        margin: "10px 0",
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 16,
                        alignItems: "center",
                      }}
                    >
                      <div>
                        <b>{e.course?.title || "Course"}</b>
                        <div
                          style={{
                            fontSize: 13,
                            color: "#78859a",
                            marginTop: 5,
                          }}
                        >
                          Enrolled {new Date(e.enrolledAt).toLocaleDateString()}
                        </div>
                      </div>
                      <span
                        style={{
                          fontSize: 13,
                          fontWeight: 700,
                          color:
                            e.status === "Cancelled" ? "#a4404b" : "#3157d5",
                        }}
                      >
                        {e.status}
                      </span>
                    </div>
                  ))
                ) : (
                  <div
                    className="card"
                    style={{ padding: 24, color: "#718097" }}
                  >
                    No enrollments yet.{" "}
                    <Link
                      href="/courses"
                      style={{ color: "#3157d5", fontWeight: 700 }}
                    >
                      Explore courses →
                    </Link>
                  </div>
                )}
                <h2 style={{ fontSize: 22, marginTop: 30 }}>Payment history</h2>
                {payload.payments.map((p) => (
                  <div
                    key={p._id}
                    className="card"
                    style={{
                      padding: 15,
                      margin: "9px 0",
                      display: "flex",
                      justifyContent: "space-between",
                    }}
                  >
                    <span>{p.course?.title || "Course payment"}</span>
                    <span>
                      {money(p.amount)} · {p.status}
                    </span>
                  </div>
                ))}
              </>
            )}
            {user.role === "instructor" && (
              <>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))",
                    gap: 14,
                    margin: "24px 0",
                  }}
                >
                  {[
                    ["Courses", payload.stats.courses],
                    ["Enrollments", payload.stats.enrollments],
                    ["Paid revenue", money(payload.stats.revenue)],
                  ].map(([a, b]) => (
                    <div className="card" style={{ padding: 20 }} key={a}>
                      <div style={{ color: "#738096", fontSize: 13 }}>{a}</div>
                      <strong
                        style={{ fontSize: 26, display: "block", marginTop: 9 }}
                      >
                        {b}
                      </strong>
                    </div>
                  ))}
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <h2>My courses</h2>
                  <Link className="btn" href="/dashboard/create-course">
                    Create course
                  </Link>
                </div>
                {payload.courses.map((c) => (
                  <div
                    className="card"
                    key={c._id}
                    style={{
                      padding: 17,
                      margin: "10px 0",
                      display: "flex",
                      justifyContent: "space-between",
                    }}
                  >
                    <b>{c.title}</b>
                    <span style={{ color: "#718097" }}>
                      {c.status} · {c.totalEnrollments} enrollments
                    </span>
                  </div>
                ))}
                {!payload.courses.length && (
                  <div className="card" style={{ padding: 22 }}>
                    You have not created courses yet.
                  </div>
                )}
              </>
            )}
            {user.role === "admin" && (
              <>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))",
                    gap: 14,
                    margin: "24px 0",
                  }}
                >
                  {[
                    ["Users", payload.stats.users],
                    ["Courses", payload.stats.courses],
                    ["Enrollments", payload.stats.enrollments],
                    ["Revenue", money(payload.stats.revenue)],
                  ].map(([a, b]) => (
                    <div className="card" style={{ padding: 20 }} key={a}>
                      <div style={{ color: "#738096", fontSize: 13 }}>{a}</div>
                      <strong
                        style={{ fontSize: 26, display: "block", marginTop: 9 }}
                      >
                        {b}
                      </strong>
                    </div>
                  ))}
                </div>
                <AdminUsers />
              </>
            )}
          </>
        ) : null}
      </main>
    </>
  );
}
function AdminUsers() {
  const [users, setUsers] = useState([]),
    [message, setMessage] = useState("");
  useEffect(() => {
    api
      .get("/admin/users")
      .then((r) => setUsers(dataOf(r)))
      .catch(() => setMessage("Could not load users."));
  }, []);
  async function change(id, body) {
    setMessage("");
    try {
      await api.patch(
        `/admin/users/${id}/${"role" in body ? "role" : "status"}`,
        body,
      );
      setUsers(await api.get("/admin/users").then(dataOf));
    } catch (e) {
      setMessage(e.response?.data?.message || "Update failed");
    }
  }
  return (
    <section>
      <h2>Manage users</h2>
      {message && <p style={{ color: "#a33" }}>{message}</p>}
      <div style={{ overflowX: "auto" }}>
        <table
          style={{ width: "100%", borderCollapse: "collapse", minWidth: 680 }}
        >
          <thead>
            <tr>
              {["User", "Role", "Status", "Actions"].map((h) => (
                <th
                  key={h}
                  style={{
                    textAlign: "left",
                    padding: 12,
                    borderBottom: "1px solid #e6eaf2",
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td style={{ padding: 12, borderBottom: "1px solid #eef1f5" }}>
                  {u.name}
                  <div style={{ fontSize: 12, color: "#78859a" }}>
                    {u.email}
                  </div>
                </td>
                <td style={{ padding: 12, borderBottom: "1px solid #eef1f5" }}>
                  <select
                    className="field"
                    value={u.role}
                    onChange={(e) => change(u.id, { role: e.target.value })}
                  >
                    {["student", "instructor", "admin"].map((r) => (
                      <option key={r}>{r}</option>
                    ))}
                  </select>
                </td>
                <td style={{ padding: 12, borderBottom: "1px solid #eef1f5" }}>
                  {u.status}
                </td>
                <td style={{ padding: 12, borderBottom: "1px solid #eef1f5" }}>
                  <button
                    className="btn btn-outline"
                    onClick={() =>
                      change(u.id, {
                        status: u.status === "active" ? "blocked" : "active",
                      })
                    }
                  >
                    {u.status === "active" ? "Block" : "Unblock"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
