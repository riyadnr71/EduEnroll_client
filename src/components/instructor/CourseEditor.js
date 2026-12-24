"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import SiteNav from "../SiteNav";
import api, { dataOf } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const emptyCourse = {
  title: "",
  shortDescription: "",
  description: "",
  thumbnail: "",
  category: "",
  level: "beginner",
  price: "0",
  duration: "",
  status: "draft",
};

export default function CourseEditor({ courseId }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState(emptyCourse);
  const [pageLoading, setPageLoading] = useState(Boolean(courseId));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [instructors, setInstructors] = useState([]);
  const [instructorId, setInstructorId] = useState("");

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(
        `/login?next=${encodeURIComponent(courseId ? "/dashboard/instructor" : "/dashboard/create-course")}`,
      );
      return;
    }
    if (courseId && user.role !== "instructor") {
      router.replace("/dashboard");
      return;
    }
    if (!courseId && !["admin", "instructor"].includes(user.role)) {
      router.replace("/dashboard");
      return;
    }
    if (!courseId && user.role === "admin") {
      api
        .get("/admin/users", {
          params: { role: "instructor", status: "active", page: 1, limit: 50 },
        })
        .then((response) => {
          const accounts = dataOf(response).items || [];
          setInstructors(accounts);
          setInstructorId(accounts[0]?.id || "");
        })
        .catch((err) =>
          setError(
            err.response?.data?.message ||
              "Instructor accounts could not be loaded.",
          ),
        );
    }
    if (!courseId) return;
    api
      .get(`/courses/manage/${courseId}`)
      .then((response) => {
        const course = dataOf(response);
        setForm({
          title: course.title,
          shortDescription: course.shortDescription,
          description: course.description,
          thumbnail: course.thumbnail || "",
          category: course.category,
          level: course.level,
          price: (course.price / 100).toFixed(2),
          duration: course.duration,
          status: course.status,
        });
      })
      .catch((err) =>
        setError(err.response?.data?.message || "Course could not be loaded."),
      )
      .finally(() => setPageLoading(false));
  }, [courseId, loading, router, user]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const price = Number(form.price);
    if (
      !Number.isFinite(price) ||
      price < 0 ||
      !/^\d+(?:\.\d{1,2})?$/.test(form.price)
    ) {
      setError("Enter a valid price with no more than two decimal places.");
      setBusy(false);
      return;
    }
    const body = { ...form, price: Math.round(price * 100) };
    try {
      if (courseId) await api.patch(`/courses/${courseId}`, body);
      else
        await api.post(
          "/courses",
          user.role === "admin" ? { ...body, instructorId } : body,
        );
      router.push(
        courseId || user.role === "instructor"
          ? "/dashboard/instructor?section=courses"
          : "/dashboard/admin",
      );
    } catch (err) {
      const validationErrors = err.response?.data?.errors;
      setError(
        validationErrors?.length
          ? validationErrors
              .map((item) => `${item.path || "Form"}: ${item.message}`)
              .join(" · ")
          : err.response?.data?.message || "Could not save course.",
      );
    } finally {
      setBusy(false);
    }
  }

  if (
    loading ||
    pageLoading ||
    !user ||
    (courseId
      ? user.role !== "instructor"
      : !["admin", "instructor"].includes(user.role))
  )
    return (
      <>
        <SiteNav />
        <main className="container" style={{ padding: 45 }}>
          Loading course…
        </main>
      </>
    );

  return (
    <>
      <SiteNav />
      <main
        className="container"
        style={{ maxWidth: 780, padding: "38px 0 65px" }}
      >
        <div className="eyebrow">
          {user.role === "admin" ? "Admin workspace" : "Instructor workspace"}
        </div>
        <h1 style={{ fontSize: 36, letterSpacing: "-.04em" }}>
          {courseId ? "Edit course" : "Create a course"}
        </h1>
        <p style={{ color: "#718097" }}>
          Course price is entered in dollars and saved as integer cents.
        </p>
        <form
          className="card"
          onSubmit={submit}
          style={{ padding: 24, display: "grid", gap: 16 }}
        >
          <label>
            Course title
            <input
              className="field"
              required
              minLength="4"
              maxLength="160"
              value={form.title}
              onChange={(event) => update("title", event.target.value)}
            />
          </label>
          <label>
            Short description
            <textarea
              className="field"
              required
              minLength="10"
              maxLength="300"
              rows="2"
              value={form.shortDescription}
              onChange={(event) =>
                update("shortDescription", event.target.value)
              }
            />
          </label>
          <label>
            Full description
            <textarea
              className="field"
              required
              minLength="20"
              rows="6"
              value={form.description}
              onChange={(event) => update("description", event.target.value)}
            />
          </label>
          <div className="instructor-form-grid">
            <label>
              Category
              <input
                className="field"
                required
                minLength="2"
                value={form.category}
                onChange={(event) => update("category", event.target.value)}
              />
            </label>
            <label>
              Level
              <select
                className="field"
                value={form.level}
                onChange={(event) => update("level", event.target.value)}
              >
                {["beginner", "intermediate", "advanced"].map((level) => (
                  <option key={level}>{level}</option>
                ))}
              </select>
            </label>
            <label>
              Price (USD)
              <input
                className="field"
                type="number"
                min="0"
                step="0.01"
                required
                value={form.price}
                onChange={(event) => update("price", event.target.value)}
              />
            </label>
            <label>
              Duration
              <input
                className="field"
                placeholder="6 weeks"
                required
                value={form.duration}
                onChange={(event) => update("duration", event.target.value)}
              />
            </label>
          </div>
          <label>
            Thumbnail image URL
            <input
              className="field"
              type="text"
              inputMode="url"
              autoComplete="url"
              placeholder="https://example.com/course-thumbnail.jpg"
              value={form.thumbnail || ""}
              onChange={(event) => update("thumbnail", event.target.value)}
            />
          </label>
          {form.thumbnail && (
            <img
              src={form.thumbnail}
              alt="Course thumbnail preview"
              referrerPolicy="no-referrer"
              style={{
                width: 180,
                height: 105,
                objectFit: "cover",
                borderRadius: 10,
                border: "1px solid #e6eaf0",
              }}
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
              onLoad={(event) => {
                event.currentTarget.style.display = "block";
              }}
            />
          )}
          <label>
            Publication status
            <select
              className="field"
              value={form.status}
              onChange={(event) => update("status", event.target.value)}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </label>
          {!courseId && user.role === "admin" && (
            <label>
              Course instructor
              <select
                className="field"
                required
                value={instructorId}
                onChange={(event) => setInstructorId(event.target.value)}
              >
                <option value="" disabled>
                  {instructors.length
                    ? "Select instructor"
                    : "No active instructors found"}
                </option>
                {instructors.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} · {item.email}
                  </option>
                ))}
              </select>
            </label>
          )}
          {error && (
            <div role="alert" style={{ color: "#ad2c3c" }}>
              {error}
            </div>
          )}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button
              className="btn"
              disabled={
                busy ||
                (!courseId &&
                  user.role === "admin" &&
                  (!instructorId || !instructors.length))
              }
            >
              {busy ? "Saving…" : "Save course"}
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() =>
                router.push(
                  courseId || user.role === "instructor"
                    ? "/dashboard/instructor?section=courses"
                    : "/dashboard/admin",
                )
              }
            >
              Cancel
            </button>
          </div>
        </form>
      </main>
    </>
  );
}
