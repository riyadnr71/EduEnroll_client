"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import SiteNav from "../../../components/SiteNav";
import api, { dataOf } from "../../../services/api";
import { useAuth } from "../../../context/AuthContext";
const money = (n) => `$${((n || 0) / 100).toFixed(2)}`;
const date = (d) => (d ? new Date(d).toLocaleDateString() : "—");

export default function InstructorDashboard() {
  const { user, loading } = useAuth(),
    router = useRouter();
  const [section, setSection] = useState("overview"),
    [summary, setSummary] = useState(null);
  const [courses, setCourses] = useState({
    items: [],
    pagination: { pages: 1, total: 0 },
  });
  const [students, setStudents] = useState({
    items: [],
    pagination: { pages: 1, total: 0 },
  });
  const [search, setSearch] = useState(""),
    [filter, setFilter] = useState("all"),
    [page, setPage] = useState(1);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  useEffect(() => {
    if (!loading && !user) router.replace("/login?next=/dashboard/instructor");
    else if (!loading && user?.role !== "instructor")
      router.replace("/dashboard");
  }, [loading, user, router]);
  useEffect(() => {
    const selected = new URLSearchParams(window.location.search).get("section");
    if (["overview", "courses", "students", "statistics"].includes(selected))
      setSection(selected);
  }, []);
  const loadSummary = useCallback(
    async () => setSummary(dataOf(await api.get("/dashboard/instructor"))),
    [],
  );
  const loadCourses = useCallback(
    async () =>
      setCourses(
        dataOf(
          await api.get("/courses/my", {
            params: { search, status: filter, page, limit: 8 },
          }),
        ),
      ),
    [search, filter, page],
  );
  const loadStudents = useCallback(
    async () =>
      setStudents(
        dataOf(
          await api.get("/enrollments/instructor", {
            params: { search, status: filter, page, limit: 10 },
          }),
        ),
      ),
    [search, filter, page],
  );
  const refresh = useCallback(async () => {
    await loadSummary();
    if (section === "courses") await loadCourses();
    if (section === "students") await loadStudents();
  }, [section, loadSummary, loadCourses, loadStudents]);
  useEffect(() => {
    if (loading || user?.role !== "instructor") return;
    setError("");
    const loadSection =
      section === "courses"
        ? loadCourses
        : section === "students"
          ? loadStudents
          : loadSummary;
    loadSection().catch((e) =>
      setError(
        e.response?.data?.message || "Dashboard data could not be loaded.",
      ),
    );
  }, [loading, user, section, loadCourses, loadStudents, loadSummary]);
  function switchTo(s) {
    setSection(s);
    setSearch("");
    setFilter("all");
    setPage(1);
    setError("");
    setNotice("");
  }
  async function updateCourse(course, status) {
    setBusy(true);
    setError("");
    try {
      await api.patch(`/courses/${course._id}`, { status });
      setNotice(
        status === "archived" ? "Course archived." : `Course ${status}.`,
      );
      await refresh();
    } catch (e) {
      setError(e.response?.data?.message || "Course update failed.");
    } finally {
      setBusy(false);
    }
  }
  async function deleteCourse(course) {
    if (!window.confirm(`Permanently delete “${course.title}”?`)) return;
    setBusy(true);
    try {
      await api.delete(`/courses/${course._id}/permanent`);
      setNotice("Course deleted.");
      await refresh();
    } catch (e) {
      setError(e.response?.data?.message || "Course cannot be deleted.");
    } finally {
      setBusy(false);
    }
  }
  async function updateEnrollment(row, status) {
    const action =
      status === "Approved"
        ? "approve"
        : status === "Cancelled"
          ? "cancel"
          : "mark complete";
    if (!window.confirm(`Are you sure you want to ${action} this enrollment?`))
      return;
    setBusy(true);
    setError("");
    try {
      await api.patch(`/enrollments/${row._id}/status`, { status });
      setNotice(`Enrollment status changed to ${status}.`);
      await refresh();
    } catch (e) {
      setError(e.response?.data?.message || "Enrollment update failed.");
    } finally {
      setBusy(false);
    }
  }
  if (loading || !user || user.role !== "instructor")
    return (
      <>
        <SiteNav />
        <main className="container" style={{ padding: 45 }}>
          Loading instructor dashboard…
        </main>
      </>
    );
  const stats = summary?.stats;
  return (
    <>
      <SiteNav />
      <main className="container instructor-shell">
        <header className="instructor-heading">
          <div>
            <div className="eyebrow">Instructor workspace</div>
            <h1>Welcome, {user.name.split(" ")[0]}</h1>
            <p>Manage your courses and support your learners.</p>
          </div>
          <Link className="btn" href="/dashboard/create-course">
            Create course
          </Link>
        </header>
        <div className="instructor-layout">
          <nav className="instructor-nav" aria-label="Instructor dashboard">
            {[
              ["overview", "Overview"],
              ["courses", "My courses"],
              ["students", "Enrolled students"],
              ["statistics", "Course statistics"],
            ].map(([id, label]) => (
              <button
                key={id}
                className={section === id ? "active" : ""}
                onClick={() => switchTo(id)}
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
            {(section === "overview" || section === "statistics") && (
              <>
                {!stats ? (
                  <div className="instructor-empty">
                    Loading live database statistics…
                  </div>
                ) : (
                  <>
                    <div className="instructor-section-heading">
                      <div>
                        <h2>
                          {section === "overview"
                            ? "Overview"
                            : "Course statistics"}
                        </h2>
                        <p>
                          Calculated from your courses, enrollments, and payment
                          records.
                        </p>
                      </div>
                    </div>
                    <StatGrid stats={stats} />
                    <RevenueBox
                      paid={stats.paidRevenue}
                      pending={stats.pendingRevenue}
                    />
                    {section === "statistics" && (
                      <div className="instructor-card">
                        <h3>Enrollment status mix</h3>
                        <Bar
                          label="Pending"
                          value={stats.pendingEnrollments}
                          total={stats.enrollments}
                        />
                        <Bar
                          label="Approved"
                          value={stats.approvedEnrollments}
                          total={stats.enrollments}
                        />
                        <Bar
                          label="Paid revenue"
                          value={stats.paidRevenue}
                          total={Math.max(
                            stats.paidRevenue,
                            stats.pendingRevenue,
                            1,
                          )}
                          text={money(stats.paidRevenue)}
                        />
                        <Bar
                          label="Pending payments"
                          value={stats.pendingRevenue}
                          total={Math.max(
                            stats.paidRevenue,
                            stats.pendingRevenue,
                            1,
                          )}
                          text={money(stats.pendingRevenue)}
                          pending
                        />
                      </div>
                    )}
                    {section === "overview" && (
                      <>
                        <div className="instructor-section-heading">
                          <div>
                            <h2>Recent courses</h2>
                            <p>{stats.courses} courses total</p>
                          </div>
                          <button
                            className="btn btn-outline"
                            onClick={() => switchTo("courses")}
                          >
                            Manage courses
                          </button>
                        </div>
                        <CourseTable
                          rows={summary.courses}
                          compact
                          edit={(id) =>
                            router.push(`/dashboard/courses/${id}/edit`)
                          }
                        />
                      </>
                    )}
                  </>
                )}
              </>
            )}
            {section === "courses" && (
              <>
                <Heading
                  title="My courses"
                  help="Search and manage courses owned by your account."
                />
                <Filters
                  search={search}
                  setSearch={(v) => {
                    setPage(1);
                    setSearch(v);
                  }}
                  filter={filter}
                  setFilter={(v) => {
                    setPage(1);
                    setFilter(v);
                  }}
                  options={["all", "draft", "published", "archived"]}
                  placeholder="Search course title"
                />
                <CourseTable
                  rows={courses.items}
                  busy={busy}
                  edit={(id) => router.push(`/dashboard/courses/${id}/edit`)}
                  status={updateCourse}
                  remove={deleteCourse}
                />
                <Pager
                  data={courses.pagination}
                  page={page}
                  setPage={setPage}
                />
              </>
            )}
            {section === "students" && (
              <>
                <Heading
                  title="Enrolled students"
                  help="Enrollment and payment details for courses you own."
                />
                <Filters
                  search={search}
                  setSearch={(v) => {
                    setPage(1);
                    setSearch(v);
                  }}
                  filter={filter}
                  setFilter={(v) => {
                    setPage(1);
                    setFilter(v);
                  }}
                  options={[
                    "all",
                    "Pending",
                    "Paid",
                    "Approved",
                    "Completed",
                    "Cancelled",
                  ]}
                  placeholder="Search student or course"
                />
                <StudentTable
                  rows={students.items}
                  busy={busy}
                  update={updateEnrollment}
                />
                <Pager
                  data={students.pagination}
                  page={page}
                  setPage={setPage}
                />
              </>
            )}
          </section>
        </div>
      </main>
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
function StatGrid({ stats: s }) {
  return (
    <div className="instructor-stat-grid">
      {[
        ["Total courses", s.courses],
        ["Published", s.publishedCourses],
        ["Drafts", s.draftCourses],
        ["Enrolled students", s.enrolledStudents],
        ["Pending requests", s.pendingEnrollments],
        ["Approved", s.approvedEnrollments],
        ["Paid revenue", money(s.paidRevenue)],
      ].map(([l, v]) => (
        <div className="instructor-card stat-card" key={l}>
          <span>{l}</span>
          <strong>{v}</strong>
        </div>
      ))}
    </div>
  );
}
function RevenueBox({ paid, pending }) {
  return (
    <div className="revenue-summary">
      <div>
        <span>Paid revenue</span>
        <strong>{money(paid)}</strong>
        <small>Confirmed payment records</small>
      </div>
      <div>
        <span>Pending payments</span>
        <strong>{money(pending)}</strong>
        <small>Not counted as paid revenue</small>
      </div>
    </div>
  );
}
function Bar({ label, value, total, text, pending }) {
  return (
    <div className="stat-bar-row">
      <span>{label}</span>
      <div>
        <i
          className={pending ? "pending" : ""}
          style={{
            width: `${total ? Math.min(100, (value / total) * 100) : 0}%`,
          }}
        />
      </div>
      <b>{text || value}</b>
    </div>
  );
}
function Filters({
  search,
  setSearch,
  filter,
  setFilter,
  options,
  placeholder,
}) {
  return (
    <div className="instructor-filters">
      <input
        className="field"
        placeholder={placeholder}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <select
        className="field"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      >
        {options.map((x) => (
          <option key={x} value={x}>
            {x === "all" ? "All statuses" : x}
          </option>
        ))}
      </select>
    </div>
  );
}
function CourseTable({
  rows = [],
  busy,
  edit,
  status,
  remove,
  compact = false,
}) {
  if (!rows.length)
    return (
      <div className="instructor-empty">
        No courses found. Create a course to get started.
      </div>
    );
  return (
    <div className="instructor-table-wrap">
      <table className="instructor-table">
        <thead>
          <tr>
            {["Course", "Status", "Students", "Price", "Actions"].map((x) => (
              <th key={x}>{x}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((c) => (
            <tr key={c._id}>
              <td data-label="Course">
                <b>{c.title}</b>
                <small>
                  {c.category} · {c.level}
                </small>
              </td>
              <td data-label="Status">
                <span className={`status-pill ${c.status}`}>{c.status}</span>
              </td>
              <td data-label="Students">{c.totalEnrollments}</td>
              <td data-label="Price">{money(c.price)}</td>
              <td data-label="Actions">
                <div className="table-actions">
                  <button className="text-action" onClick={() => edit?.(c._id)}>
                    Edit
                  </button>
                  {!compact && c.status === "published" ? (
                    <button
                      className="text-action"
                      disabled={busy}
                      onClick={() => status?.(c, "draft")}
                    >
                      Unpublish
                    </button>
                  ) : !compact && c.status !== "archived" ? (
                    <button
                      className="text-action"
                      disabled={busy}
                      onClick={() => status?.(c, "published")}
                    >
                      Publish
                    </button>
                  ) : null}
                  {!compact && c.status !== "archived" && (
                    <button
                      className="text-action danger"
                      disabled={busy}
                      onClick={() => status?.(c, "archived")}
                    >
                      Archive
                    </button>
                  )}
                  {!compact && !c.totalEnrollments && (
                    <button
                      className="text-action danger"
                      disabled={busy}
                      onClick={() => remove?.(c)}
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
function StudentTable({ rows = [], busy, update }) {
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
              "Course",
              "Status",
              "Payment",
              "Enrolled",
              "Actions",
            ].map((x) => (
              <th key={x}>{x}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r._id}>
              <td data-label="Student">
                <b>{r.student?.name || "Unavailable user"}</b>
                <small>{r.student?.email || "No email available"}</small>
              </td>
              <td data-label="Course">
                {r.course?.title || "Unavailable course"}
              </td>
              <td data-label="Status">
                <span className={`status-pill ${r.status.toLowerCase()}`}>
                  {r.status}
                </span>
              </td>
              <td data-label="Payment">
                <span
                  className={`status-pill ${r.payment?.status || "pending"}`}
                >
                  {r.payment?.status || "unavailable"}
                </span>
                {r.payment && <small>{money(r.payment.amount)}</small>}
              </td>
              <td data-label="Enrolled">{date(r.enrolledAt)}</td>
              <td data-label="Actions">
                <div className="table-actions">
                  {r.status === "Paid" && (
                    <>
                      <button
                        disabled={busy}
                        className="text-action"
                        onClick={() => update(r, "Approved")}
                      >
                        Approve
                      </button>
                      <button
                        disabled={busy}
                        className="text-action danger"
                        onClick={() => update(r, "Cancelled")}
                      >
                        Cancel
                      </button>
                    </>
                  )}
                  {r.status === "Approved" && (
                    <>
                      <button
                        disabled={busy}
                        className="text-action"
                        onClick={() => update(r, "Completed")}
                      >
                        Complete
                      </button>
                      <button
                        disabled={busy}
                        className="text-action danger"
                        onClick={() => update(r, "Cancelled")}
                      >
                        Cancel
                      </button>
                    </>
                  )}
                  {!["Paid", "Approved"].includes(r.status) && "—"}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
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
