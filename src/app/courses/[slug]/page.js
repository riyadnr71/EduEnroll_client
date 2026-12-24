"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import SiteNav from "../../../components/SiteNav";
import api, { dataOf } from "../../../services/api";
import { useAuth } from "../../../context/AuthContext";
export default function CourseDetail() {
  const { slug } = useParams(),
    router = useRouter(),
    { user } = useAuth(),
    [course, setCourse] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    api
      .get(`/courses/${slug}`)
      .then((r) => setCourse(dataOf(r)))
      .catch(() => setError("This course could not be found."));
  }, [slug]);
  async function enroll() {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(`/courses/${slug}`)}`);
      return;
    }
    setBusy(true);
    try {
      const { url } = dataOf(
        await api.post("/payments/create-checkout-session", {
          courseId: course._id,
        }),
      );
      location.href = url;
    } catch (e) {
      setError(
        e.response?.data?.message ||
          "Could not start checkout. Please try again.",
      );
      setBusy(false);
    }
  }
  return (
    <>
      <SiteNav />
      <main className="container" style={{ padding: "45px 0" }}>
        {error && !course ? (
          <div className="card" style={{ padding: 28 }}>
            {error}
          </div>
        ) : (
          course && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1.6fr .8fr",
                gap: 35,
              }}
            >
              <article>
                <div
                  style={{
                    height: 320,
                    borderRadius: 16,
                    background: course.thumbnail
                      ? `url(${course.thumbnail}) center/cover`
                      : "linear-gradient(135deg,#e6edff,#f4f6fb)",
                  }}
                />
                <div className="eyebrow" style={{ marginTop: 25 }}>
                  {course.category} · {course.level}
                </div>
                <h1
                  style={{
                    fontSize: 42,
                    letterSpacing: "-.05em",
                    margin: "9px 0",
                  }}
                >
                  {course.title}
                </h1>
                <p style={{ fontSize: 18, color: "#68778d", lineHeight: 1.6 }}>
                  {course.shortDescription}
                </p>
                <h2 style={{ marginTop: 34 }}>About this course</h2>
                <p
                  style={{
                    whiteSpace: "pre-wrap",
                    lineHeight: 1.8,
                    color: "#53637a",
                  }}
                >
                  {course.description}
                </p>
                <p style={{ color: "#697991" }}>
                  Instructor: {course.instructor?.name} · Duration:{" "}
                  {course.duration}
                </p>
              </article>
              <aside
                className="card"
                style={{
                  padding: 24,
                  height: "fit-content",
                  position: "sticky",
                  top: 20,
                }}
              >
                <div style={{ fontSize: 32, fontWeight: 800 }}>
                  {course.price === 0
                    ? "Free"
                    : `$${(course.price / 100).toFixed(2)}`}
                </div>
                <p style={{ color: "#738096" }}>One-time course enrollment</p>
                {error && (
                  <div
                    style={{ color: "#ae2b3c", fontSize: 14, margin: "12px 0" }}
                  >
                    {error}
                  </div>
                )}
                <button
                  disabled={busy}
                  className="btn"
                  onClick={enroll}
                  style={{ width: "100%", marginTop: 12 }}
                >
                  {busy
                    ? "Opening secure checkout…"
                    : "Enroll with secure checkout"}
                </button>
                <div
                  style={{
                    fontSize: 12,
                    color: "#78859a",
                    lineHeight: 1.5,
                    marginTop: 14,
                  }}
                >
                  Payment is processed securely by Stripe. Access is confirmed
                  after the payment provider verifies your checkout.
                </div>
              </aside>
            </div>
          )
        )}
      </main>
    </>
  );
}
