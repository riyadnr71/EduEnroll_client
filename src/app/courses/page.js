"use client";
import { useEffect, useState } from "react";
import SiteNav from "../../components/SiteNav";
import CourseCard from "../../components/CourseCard";
import api, { dataOf } from "../../services/api";
export default function Courses() {
  const [data, setData] = useState({ items: [], pagination: {} }),
    [form, setForm] = useState({
      search: "",
      category: "",
      level: "",
      sort: "newest",
    }),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  async function load() {
    setLoading(true);
    setError("");
    try {
      const p = new URLSearchParams(
        Object.fromEntries(Object.entries(form).filter(([, v]) => v)),
      );
      p.set("limit", "12");
      setData(dataOf(await api.get(`/courses?${p}`)));
    } catch {
      setError("Could not load courses. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
  }, [form]);
  return (
    <>
      <SiteNav />
      <main className="container" style={{ padding: "48px 0 70px" }}>
        <div className="eyebrow">Course catalog</div>
        <h1 style={{ fontSize: 42, letterSpacing: "-.05em", margin: "8px 0" }}>
          Find your next course
        </h1>
        <p style={{ color: "#68778d", marginTop: 0 }}>
          Search a growing catalog of instructor-led learning.
        </p>
        <div
          className="card"
          style={{
            padding: 16,
            display: "grid",
            gridTemplateColumns: "2fr 1fr 1fr 1fr",
            gap: 10,
            margin: "25px 0",
          }}
        >
          <input
            className="field"
            placeholder="Search courses"
            value={form.search}
            onChange={(e) => setForm({ ...form, search: e.target.value })}
          />
          <input
            className="field"
            placeholder="Category"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          />
          <select
            className="field"
            value={form.level}
            onChange={(e) => setForm({ ...form, level: e.target.value })}
          >
            <option value="">All levels</option>
            <option>beginner</option>
            <option>intermediate</option>
            <option>advanced</option>
          </select>
          <select
            className="field"
            value={form.sort}
            onChange={(e) => setForm({ ...form, sort: e.target.value })}
          >
            <option value="newest">Newest</option>
            <option value="popular">Most popular</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>
        </div>
        {error ? (
          <div className="card" style={{ padding: 24 }}>
            {error}
            <button className="btn" onClick={load} style={{ marginLeft: 12 }}>
              Retry
            </button>
          </div>
        ) : loading ? (
          <div style={{ padding: 35, color: "#718097" }}>Loading courses…</div>
        ) : data.items.length ? (
          <>
            <div style={{ color: "#758198", fontSize: 14, marginBottom: 16 }}>
              {data.pagination.total} courses
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))",
                gap: 18,
              }}
            >
              {data.items.map((c) => (
                <CourseCard key={c._id} course={c} />
              ))}
            </div>
          </>
        ) : (
          <div className="card" style={{ padding: 32, color: "#6e7c91" }}>
            No courses match those filters. Try a different search.
          </div>
        )}
      </main>
    </>
  );
}
