"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import SiteNav from "../components/SiteNav";
import CourseCard from "../components/CourseCard";
import api, { dataOf } from "../services/api";
export default function Home() {
  const [courses, setCourses] = useState([]),
    [error, setError] = useState("");
  useEffect(() => {
    api
      .get("/courses?limit=3&sort=popular")
      .then((r) => setCourses(dataOf(r).items))
      .catch(() =>
        setError("Courses are temporarily unavailable. Please try again."),
      );
  }, []);
  return (
    <>
      <SiteNav />
      <main>
        <section style={{ background: "#f5f7fb", padding: "76px 0 82px" }}>
          <div
            className="container"
            style={{
              display: "grid",
              gridTemplateColumns: "1.08fr .92fr",
              gap: 50,
              alignItems: "center",
            }}
          >
            <div>
              <div className="eyebrow">A clearer path to your next skill</div>
              <h1
                style={{
                  fontSize: "clamp(42px,6vw,66px)",
                  lineHeight: 1.02,
                  letterSpacing: "-.06em",
                  margin: "18px 0",
                }}
              >
                Learn skills that
                <br />
                <span style={{ color: "#3157d5" }}>move you forward.</span>
              </h1>
              <p
                style={{
                  fontSize: 18,
                  lineHeight: 1.7,
                  color: "#5e6d82",
                  maxWidth: 520,
                }}
              >
                Practical courses, thoughtful instructors, and a learning
                experience built around your goals.
              </p>
              <div style={{ display: "flex", gap: 12, marginTop: 25 }}>
                <Link className="btn" href="/courses">
                  Explore courses
                </Link>
                <Link className="btn btn-outline" href="/register">
                  Create an account
                </Link>
              </div>
              <div style={{ fontSize: 13, color: "#748197", marginTop: 22 }}>
                Learn at your pace · Track every enrollment · Build with
                confidence
              </div>
            </div>
            <div className="card" style={{ padding: 28, background: "white" }}>
              <div className="eyebrow">Learning, made practical</div>
              <div
                style={{
                  fontSize: 26,
                  fontWeight: 750,
                  lineHeight: 1.3,
                  margin: "15px 0",
                }}
              >
                Build expertise through focused lessons and real progress.
              </div>
              <div
                style={{ height: 1, background: "#edf0f5", margin: "22px 0" }}
              />
              <div style={{ display: "grid", gap: 17 }}>
                {[
                  [
                    "01",
                    "Choose a course",
                    "Find a program that matches your goals.",
                  ],
                  [
                    "02",
                    "Learn with direction",
                    "Follow structured lessons at your pace.",
                  ],
                  [
                    "03",
                    "Track your progress",
                    "See your enrollments and milestones in one place.",
                  ],
                ].map((x) => (
                  <div key={x[0]} style={{ display: "flex", gap: 14 }}>
                    <b style={{ color: "#3157d5" }}>{x[0]}</b>
                    <div>
                      <b>{x[1]}</b>
                      <div
                        style={{ fontSize: 13, color: "#738096", marginTop: 4 }}
                      >
                        {x[2]}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
        <section className="container" style={{ padding: "65px 0" }}>
          <div
            style={{
              display: "flex",
              alignItems: "end",
              justifyContent: "space-between",
              marginBottom: 24,
            }}
          >
            <div>
              <div className="eyebrow">Start learning</div>
              <h2
                style={{
                  fontSize: 32,
                  letterSpacing: "-.04em",
                  margin: "8px 0",
                }}
              >
                Popular courses
              </h2>
            </div>
            <Link className="navlink" href="/courses">
              Browse all courses →
            </Link>
          </div>
          {error ? (
            <div className="card" style={{ padding: 25 }}>
              {error}
            </div>
          ) : courses.length ? (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))",
                gap: 18,
              }}
            >
              {courses.map((c) => (
                <CourseCard key={c._id} course={c} />
              ))}
            </div>
          ) : (
            <div className="card" style={{ padding: 28, color: "#6e7c91" }}>
              No published courses yet. Check back soon.
            </div>
          )}
        </section>
        <section
          style={{ background: "#14233b", color: "white", padding: "52px 0" }}
        >
          <div
            className="container"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 20,
              flexWrap: "wrap",
            }}
          >
            <div>
              <div className="eyebrow" style={{ color: "#a9bbff" }}>
                Your next step starts here
              </div>
              <h2 style={{ fontSize: 30, margin: "10px 0" }}>
                Make room for what you can become.
              </h2>
            </div>
            <Link
              className="btn"
              href="/courses"
              style={{ background: "white", color: "#14233b" }}
            >
              Find your course
            </Link>
          </div>
        </section>
      </main>
      <footer style={{ padding: "26px 0", color: "#77849a", fontSize: 13 }}>
        <div className="container">
          © {new Date().getFullYear()} EduEnroll · Learn with direction.
        </div>
      </footer>
    </>
  );
}
