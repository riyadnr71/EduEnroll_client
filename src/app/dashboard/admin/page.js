"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import SiteNav from "../../../components/SiteNav";
import api, { dataOf } from "../../../services/api";
import { useAuth } from "../../../context/AuthContext";
const money = (n) => `$${((n || 0) / 100).toFixed(2)}`;
const day = (d) => (d ? new Date(d).toLocaleDateString() : "—");
const requestError = (error, fallback) => {
  const response = error.response?.data;
  const details = response?.errors
    ?.map((item) => `${item.path || "request"}: ${item.message}`)
    .join("; ");
  return details
    ? `${response.message}: ${details}`
    : response?.message || fallback;
};

export default function AdminDashboard() {
  const { user, loading } = useAuth();
  const [section, setSection] = useState("overview"),
    [stats, setStats] = useState(null);
  const [data, setData] = useState({
    items: [],
    pagination: { total: 0, pages: 1 },
  });
  const [instructors, setInstructors] = useState([]),
    [search, setSearch] = useState(""),
    [role, setRole] = useState("all"),
    [status, setStatus] = useState("all"),
    [paymentStatus, setPaymentStatus] = useState("all"),
    [instructorId, setInstructorId] = useState(""),
    [courseStatus, setCourseStatus] = useState("all"),
    [category, setCategory] = useState(""),
    [page, setPage] = useState(1);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [selectedUser, setSelectedUser] = useState(null),
    [selectedCourse, setSelectedCourse] = useState(null);

  useEffect(() => {
    if (!loading && !user)
      window.location.replace("/login?next=/dashboard/admin");
    else if (!loading && user?.role !== "admin")
      window.location.replace("/dashboard");
  }, [loading, user]);
  const loadStats = useCallback(
    async () => setStats(dataOf(await api.get("/admin/statistics"))),
    [],
  );
  const loadList = useCallback(async () => {
    const common = { page, limit: 10, search };
    let path = "",
      params = common;
    if (section === "users") {
      path = "/admin/users";
      params = { ...common, role, status };
    }
    if (section === "courses") {
      path = "/admin/courses";
      params = {
        ...common,
        status: courseStatus,
        instructor: instructorId || undefined,
        category: category || undefined,
      };
    }
    if (section === "enrollments") {
      path = "/enrollments";
      params = { ...common, status, paymentStatus };
    }
    if (section === "payments") {
      path = "/payments";
      params = { ...common, status };
    }
    if (!path) return;
    setData(dataOf(await api.get(path, { params })));
  }, [
    section,
    page,
    search,
    role,
    status,
    paymentStatus,
    courseStatus,
    instructorId,
    category,
  ]);
  const refresh = useCallback(async () => {
    if (section === "overview") await loadStats();
    else await loadList();
  }, [section, loadStats, loadList]);
  useEffect(() => {
    if (loading || user?.role !== "admin") return;
    setError("");
    (section === "overview" ? loadStats : loadList)().catch((e) =>
      setError(e.response?.data?.message || "Admin data could not be loaded."),
    );
  }, [loading, user, section, loadStats, loadList]);
  useEffect(() => {
    if (section !== "courses" || user?.role !== "admin") return;
    api
      .get("/admin/users", {
        params: { role: "instructor", status: "all", limit: 50, page: 1 },
      })
      .then((r) => setInstructors(dataOf(r).items))
      .catch(() => {});
  }, [section, user]);

  function openSection(value) {
    setSection(value);
    setPage(1);
    setSearch("");
    setStatus("all");
    setRole("all");
    setCourseStatus("all");
    setPaymentStatus("all");
    setInstructorId("");
    setCategory("");
    setError("");
    setNotice("");
  }
  async function updateUser(id, kind, value, label) {
    if (!window.confirm(`Confirm ${label}?`)) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await api.patch(`/admin/users/${id}/${kind}`, { [kind]: value });
      setNotice("User updated.");
      if (selectedUser?.id === id)
        setSelectedUser(dataOf(await api.get(`/admin/users/${id}`)));
      await refresh();
    } catch (e) {
      setError(requestError(e, "User update failed."));
    } finally {
      setBusy(false);
    }
  }
  async function updateCourse(course, nextStatus) {
    if (!window.confirm(`Set “${course.title}” to ${nextStatus}?`)) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await api.patch(`/courses/${course._id}`, { status: nextStatus });
      setNotice(`Course is now ${nextStatus}.`);
      await refresh();
    } catch (e) {
      setError(e.response?.data?.message || "Course update failed.");
    } finally {
      setBusy(false);
    }
  }
  async function deleteCourse(course) {
    if (
      !window.confirm(
        `Permanently delete “${course.title}”? This is allowed only if no enrollment or payment history exists.`,
      )
    )
      return;
    setBusy(true);
    setError("");
    try {
      await api.delete(`/courses/${course._id}/permanent`);
      setNotice("Course permanently deleted.");
      await refresh();
    } catch (e) {
      setError(
        e.response?.data?.message || "Course cannot be permanently deleted.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function updateEnrollment(row, nextStatus) {
    if (
      !window.confirm(
        `Change this enrollment to ${nextStatus}? Payment status will not change.`,
      )
    )
      return;
    setBusy(true);
    setError("");
    try {
      await api.patch(`/enrollments/${row._id}/status`, { status: nextStatus });
      setNotice(`Enrollment is now ${nextStatus}.`);
      await refresh();
    } catch (e) {
      setError(e.response?.data?.message || "Enrollment update failed.");
    } finally {
      setBusy(false);
    }
  }
  async function viewUser(id) {
    try {
      setSelectedUser(dataOf(await api.get(`/admin/users/${id}`)));
    } catch (e) {
      setError(
        e.response?.data?.message || "User details could not be loaded.",
      );
    }
  }
  async function viewCourse(id) {
    try {
      setSelectedCourse(dataOf(await api.get(`/courses/manage/${id}`)));
    } catch (e) {
      setError(
        e.response?.data?.message || "Course details could not be loaded.",
      );
    }
  }
  if (loading || !user || user.role !== "admin")
    return (
      <>
        <SiteNav />
        <main className="container" style={{ padding: 45 }}>
          Loading admin dashboard…
        </main>
      </>
    );
  return (
    <>
      <SiteNav />
      <main className="container instructor-shell">
        <header className="instructor-heading">
          <div>
            <div className="eyebrow">Platform administration</div>
            <h1>Admin dashboard</h1>
            <p>
              Manage platform accounts, learning activity, and payment records.
            </p>
          </div>
        </header>
        <div className="instructor-layout">
          <nav className="instructor-nav" aria-label="Admin dashboard">
            {[
              ["overview", "Overview"],
              ["users", "User management"],
              ["courses", "Course management"],
              ["enrollments", "Enrollments"],
              ["payments", "Payments"],
            ].map(([id, label]) => (
              <button
                key={id}
                className={section === id ? "active" : ""}
                onClick={() => openSection(id)}
              >
                {label}
              </button>
            ))}
          </nav>
          <section className="instructor-content">
            {error && (
              <div role="alert" className="instructor-alert error">
                {error}
              </div>
            )}
            {notice && (
              <div role="status" className="instructor-alert success">
                {notice}
              </div>
            )}
            {section === "overview" &&
              (stats ? (
                <>
                  <div className="instructor-section-heading">
                    <div>
                      <h2>Platform overview</h2>
                      <p>
                        Live totals from users, courses, enrollments, and
                        payment records.
                      </p>
                    </div>
                  </div>
                  <div className="instructor-stat-grid">
                    {[
                      ["Total users", stats.totalUsers],
                      ["Students", stats.students],
                      ["Instructors", stats.instructors],
                      ["Administrators", stats.administrators],
                      ["Total courses", stats.totalCourses],
                      ["Published", stats.publishedCourses],
                      ["Drafts", stats.draftCourses],
                      ["Enrollments", stats.totalEnrollments],
                      ["Pending enrollments", stats.pendingEnrollments],
                      ["Approved enrollments", stats.approvedEnrollments],
                      ["Successful payments", stats.successfulPayments],
                      ["Paid revenue", money(stats.paidRevenue)],
                    ].map(([name, value]) => (
                      <div className="instructor-card stat-card" key={name}>
                        <span>{name}</span>
                        <strong>{value}</strong>
                      </div>
                    ))}
                  </div>
                  <div className="revenue-summary">
                    <div>
                      <span>Paid revenue</span>
                      <strong>{money(stats.paidRevenue)}</strong>
                      <small>Successful Stripe-verified payments</small>
                    </div>
                    <div>
                      <span>Pending payment amount</span>
                      <strong>{money(stats.pendingPaymentAmount)}</strong>
                      <small>Not included in paid revenue</small>
                    </div>
                  </div>
                </>
              ) : (
                <div className="instructor-empty">
                  Loading platform statistics…
                </div>
              ))}
            {section === "users" && (
              <>
                <Heading
                  title="User management"
                  help="Search accounts, inspect details, and manage role or access status."
                />
                <div className="instructor-filters">
                  <input
                    className="field"
                    placeholder="Search name or email"
                    value={search}
                    onChange={(e) => {
                      setPage(1);
                      setSearch(e.target.value);
                    }}
                  />
                  <select
                    className="field"
                    value={role}
                    onChange={(e) => {
                      setPage(1);
                      setRole(e.target.value);
                    }}
                  >
                    {["all", "student", "instructor", "admin"].map((x) => (
                      <option key={x} value={x}>
                        {x === "all" ? "All roles" : x}
                      </option>
                    ))}
                  </select>
                  <select
                    className="field"
                    value={status}
                    onChange={(e) => {
                      setPage(1);
                      setStatus(e.target.value);
                    }}
                  >
                    {["all", "active", "blocked"].map((x) => (
                      <option key={x} value={x}>
                        {x === "all" ? "All statuses" : x}
                      </option>
                    ))}
                  </select>
                </div>
                <UserTable
                  rows={data.items}
                  busy={busy}
                  details={viewUser}
                  change={updateUser}
                />
                <Pager data={data.pagination} page={page} setPage={setPage} />
              </>
            )}
            {section === "courses" && (
              <>
                <div className="instructor-section-heading">
                  <div>
                    <h2>Course management</h2>
                    <p>
                      Create and moderate courses across all instructors.
                      Historical courses can only be archived.
                    </p>
                  </div>
                  <Link className="btn" href="/dashboard/create-course">
                    Create course
                  </Link>
                </div>
                <div className="instructor-filters">
                  <input
                    className="field"
                    placeholder="Search course title"
                    value={search}
                    onChange={(e) => {
                      setPage(1);
                      setSearch(e.target.value);
                    }}
                  />
                  <input
                    className="field"
                    placeholder="Filter category"
                    value={category}
                    onChange={(e) => {
                      setPage(1);
                      setCategory(e.target.value);
                    }}
                  />
                  <select
                    className="field"
                    value={courseStatus}
                    onChange={(e) => {
                      setPage(1);
                      setCourseStatus(e.target.value);
                    }}
                  >
                    {["all", "draft", "published", "archived"].map((x) => (
                      <option key={x} value={x}>
                        {x === "all" ? "All publication states" : x}
                      </option>
                    ))}
                  </select>
                  <select
                    className="field"
                    value={instructorId}
                    onChange={(e) => {
                      setPage(1);
                      setInstructorId(e.target.value);
                    }}
                  >
                    <option value="">All instructors</option>
                    {instructors.map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.name} · {i.email}
                      </option>
                    ))}
                  </select>
                </div>
                <CourseTable
                  rows={data.items}
                  busy={busy}
                  update={updateCourse}
                  remove={deleteCourse}
                  details={viewCourse}
                />
                <Pager data={data.pagination} page={page} setPage={setPage} />
              </>
            )}
            {section === "enrollments" && (
              <>
                <Heading
                  title="Enrollment management"
                  help="Review enrollment status and payment status. Enrollment actions never mark payments as paid."
                />
                <div className="instructor-filters">
                  <input
                    className="field"
                    placeholder="Search student, instructor, or course"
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
                    {[
                      "all",
                      "Pending",
                      "Paid",
                      "Approved",
                      "Completed",
                      "Cancelled",
                    ].map((x) => (
                      <option key={x} value={x}>
                        {x === "all" ? "All enrollment statuses" : x}
                      </option>
                    ))}
                  </select>
                  <select
                    className="field"
                    value={paymentStatus}
                    onChange={(e) => {
                      setPage(1);
                      setPaymentStatus(e.target.value);
                    }}
                  >
                    {["all", "pending", "paid", "failed", "refunded"].map(
                      (x) => (
                        <option key={x} value={x}>
                          {x === "all" ? "All payment statuses" : x}
                        </option>
                      ),
                    )}
                  </select>
                </div>
                <EnrollmentTable
                  rows={data.items}
                  busy={busy}
                  update={updateEnrollment}
                />
                <Pager data={data.pagination} page={page} setPage={setPage} />
              </>
            )}
            {section === "payments" && (
              <>
                <Heading
                  title="Payment records"
                  help="Payment state is controlled by verified Stripe events and cannot be edited here."
                />
                <div className="instructor-filters">
                  <input
                    className="field"
                    placeholder="Search student, course, Stripe session or intent"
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
                    {["all", "paid", "pending", "failed", "refunded"].map(
                      (x) => (
                        <option key={x} value={x}>
                          {x === "all" ? "All payment statuses" : x}
                        </option>
                      ),
                    )}
                  </select>
                </div>
                <PaymentTable rows={data.items} />
                <Pager data={data.pagination} page={page} setPage={setPage} />
              </>
            )}
          </section>
        </div>
      </main>
      {selectedUser && (
        <div
          className="admin-modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedUser(null);
          }}
        >
          <section
            className="admin-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="user-detail-title"
          >
            <button
              className="admin-modal-close"
              onClick={() => setSelectedUser(null)}
              aria-label="Close user details"
            >
              ×
            </button>
            <div className="eyebrow">User detail</div>
            <h2 id="user-detail-title">{selectedUser.name}</h2>
            <dl>
              <dt>Email</dt>
              <dd>{selectedUser.email}</dd>
              <dt>Role</dt>
              <dd>{selectedUser.role}</dd>
              <dt>Status</dt>
              <dd>{selectedUser.status}</dd>
              <dt>Account created</dt>
              <dd>{day(selectedUser.createdAt)}</dd>
            </dl>
          </section>
        </div>
      )}
      {selectedCourse && (
        <div
          className="admin-modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedCourse(null);
          }}
        >
          <section
            className="admin-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="course-detail-title"
          >
            <button
              className="admin-modal-close"
              onClick={() => setSelectedCourse(null)}
              aria-label="Close course details"
            >
              ×
            </button>
            <div className="eyebrow">Course detail</div>
            <h2 id="course-detail-title">{selectedCourse.title}</h2>
            <dl>
              <dt>Instructor</dt>
              <dd>
                {selectedCourse.instructor?.name} ·{" "}
                {selectedCourse.instructor?.email}
              </dd>
              <dt>Category / level</dt>
              <dd>
                {selectedCourse.category} · {selectedCourse.level}
              </dd>
              <dt>Status</dt>
              <dd>{selectedCourse.status}</dd>
              <dt>Price / duration</dt>
              <dd>
                {money(selectedCourse.price)} · {selectedCourse.duration}
              </dd>
              <dt>Short description</dt>
              <dd>{selectedCourse.shortDescription}</dd>
              <dt>Description</dt>
              <dd>{selectedCourse.description}</dd>
              <dt>Enrollments</dt>
              <dd>{selectedCourse.totalEnrollments}</dd>
            </dl>
          </section>
        </div>
      )}
    </>
  );
}
function Heading({ title, help }) {
  return (
    <div className="instructor-section-heading">
      <div>
        <h2>{title}</h2>
        <p>{help}</p>
      </div>
    </div>
  );
}
function Pager({ data, page, setPage }) {
  return data?.total ? (
    <div className="instructor-pagination">
      <span>
        {data.total} records · Page {page} of {Math.max(data.pages, 1)}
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
function UserTable({ rows = [], busy, details, change }) {
  if (!rows.length)
    return (
      <div className="instructor-empty">No users match these filters.</div>
    );
  return (
    <div className="instructor-table-wrap">
      <table className="instructor-table">
        <thead>
          <tr>
            {["User", "Role", "Status", "Created", "Actions"].map((x) => (
              <th key={x}>{x}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((u) => (
            <tr key={u.id}>
              <td data-label="User">
                <b>{u.name}</b>
                <small>{u.email}</small>
              </td>
              <td data-label="Role">
                <select
                  className="field admin-role-select"
                  value={u.role}
                  disabled={busy}
                  onChange={(e) =>
                    change(
                      u.id,
                      "role",
                      e.target.value,
                      `change ${u.name}'s role to ${e.target.value}`,
                    )
                  }
                >
                  {["student", "instructor", "admin"].map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
              </td>
              <td data-label="Status">
                <span className={`status-pill ${u.status}`}>{u.status}</span>
              </td>
              <td data-label="Created">{day(u.createdAt)}</td>
              <td data-label="Actions">
                <div className="table-actions">
                  <button className="text-action" onClick={() => details(u.id)}>
                    Details
                  </button>
                  <button
                    className={`text-action ${u.status === "active" ? "danger" : ""}`}
                    disabled={busy}
                    onClick={() =>
                      change(
                        u.id,
                        "status",
                        u.status === "active" ? "blocked" : "active",
                        `${u.status === "active" ? "block" : "unblock"} ${u.name}`,
                      )
                    }
                  >
                    {u.status === "active" ? "Block" : "Unblock"}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function CourseTable({ rows = [], busy, update, remove, details }) {
  if (!rows.length)
    return (
      <div className="instructor-empty">No courses match these filters.</div>
    );
  return (
    <div className="instructor-table-wrap">
      <table className="instructor-table">
        <thead>
          <tr>
            {[
              "Course",
              "Instructor",
              "Category",
              "Status",
              "Enrollments",
              "Price",
              "Actions",
            ].map((x) => (
              <th key={x}>{x}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((c) => (
            <tr key={c._id}>
              <td data-label="Course">
                <b>{c.title}</b>
                <small>{c.slug}</small>
              </td>
              <td data-label="Instructor">
                {c.instructor?.name}
                <small>{c.instructor?.email}</small>
              </td>
              <td data-label="Category">{c.category}</td>
              <td data-label="Status">
                <span className={`status-pill ${c.status}`}>{c.status}</span>
              </td>
              <td data-label="Enrollments">{c.totalEnrollments}</td>
              <td data-label="Price">{money(c.price)}</td>
              <td data-label="Actions">
                <div className="table-actions">
                  <button
                    className="text-action"
                    onClick={() => details?.(c._id)}
                  >
                    Details
                  </button>
                  {c.status === "published" ? (
                    <button
                      className="text-action"
                      disabled={busy}
                      onClick={() => update(c, "draft")}
                    >
                      Unpublish
                    </button>
                  ) : c.status !== "archived" ? (
                    <button
                      className="text-action"
                      disabled={busy}
                      onClick={() => update(c, "published")}
                    >
                      Publish
                    </button>
                  ) : null}
                  {c.status !== "archived" && (
                    <button
                      className="text-action danger"
                      disabled={busy}
                      onClick={() => update(c, "archived")}
                    >
                      Archive
                    </button>
                  )}
                  {c.totalEnrollments === 0 && (
                    <button
                      className="text-action danger"
                      disabled={busy}
                      onClick={() => remove(c)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function EnrollmentTable({ rows = [], busy, update }) {
  if (!rows.length)
    return (
      <div className="instructor-empty">
        No enrollments match these filters.
      </div>
    );
  return (
    <div className="instructor-table-wrap">
      <table className="instructor-table">
        <thead>
          <tr>
            {[
              "Student",
              "Course / Instructor",
              "Enrollment",
              "Payment",
              "Enrolled",
              "Actions",
            ].map((x) => (
              <th key={x}>{x}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const paid = r.payment?.status || "unavailable";
            const next =
              r.status === "Paid"
                ? ["Approved", "Cancelled"]
                : r.status === "Approved"
                  ? ["Completed", "Cancelled"]
                  : [];
            return (
              <tr key={r._id}>
                <td data-label="Student">
                  <b>{r.student?.name}</b>
                  <small>{r.student?.email}</small>
                </td>
                <td data-label="Course / Instructor">
                  <b>{r.course?.title}</b>
                  <small>
                    {r.course?.instructor?.name} · {r.course?.instructor?.email}
                  </small>
                </td>
                <td data-label="Enrollment">
                  <span className={`status-pill ${r.status.toLowerCase()}`}>
                    {r.status}
                  </span>
                </td>
                <td data-label="Payment">
                  <span className={`status-pill ${paid}`}>
                    {paid === "failed" ? "failed / expired" : paid}
                  </span>
                  {r.payment && (
                    <small>
                      {money(r.payment.amount)}{" "}
                      {r.payment.currency?.toUpperCase()}
                    </small>
                  )}
                </td>
                <td data-label="Enrolled">{day(r.enrolledAt)}</td>
                <td data-label="Actions">
                  <div className="table-actions">
                    {next.map((s) => (
                      <button
                        className={`text-action ${s === "Cancelled" ? "danger" : ""}`}
                        disabled={busy}
                        key={s}
                        onClick={() => update(r, s)}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
function PaymentTable({ rows = [] }) {
  if (!rows.length)
    return (
      <div className="instructor-empty">No payments match these filters.</div>
    );
  return (
    <div className="instructor-table-wrap">
      <table className="instructor-table">
        <thead>
          <tr>
            {[
              "Student",
              "Course",
              "Amount",
              "Status",
              "Paid / created",
              "Stripe transaction",
            ].map((x) => (
              <th key={x}>{x}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p._id}>
              <td data-label="Student">
                <b>{p.student?.name}</b>
                <small>{p.student?.email}</small>
              </td>
              <td data-label="Course">{p.course?.title}</td>
              <td data-label="Amount">
                {money(p.amount)} {p.currency?.toUpperCase()}
              </td>
              <td data-label="Status">
                <span className={`status-pill ${p.status}`}>
                  {p.status === "failed" ? "failed / expired" : p.status}
                </span>
              </td>
              <td data-label="Paid / created">
                {day(p.paidAt || p.createdAt)}
              </td>
              <td data-label="Stripe transaction">
                <small>Session: {p.stripeSessionId || "—"}</small>
                <small>Intent: {p.stripePaymentIntentId || "—"}</small>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
