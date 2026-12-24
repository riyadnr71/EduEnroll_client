"use client";
import Link from "next/link";
import { useAuth } from "../context/AuthContext";
export default function SiteNav() {
  const { user, loading, logout } = useAuth();
  const dashboardPath =
    user?.role === "student"
      ? "/dashboard/student"
      : user?.role === "instructor"
        ? "/dashboard/instructor"
        : user?.role === "admin"
          ? "/dashboard/admin"
          : "/dashboard";
  return (
    <header
      style={{ borderBottom: "1px solid #edf0f5", background: "#ffffffeb" }}
    >
      <nav
        className="container"
        style={{
          height: 72,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 18,
        }}
      >
        <Link
          href="/"
          style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-.06em" }}
        >
          <span style={{ color: "#3157d5" }}>Edu</span>Enroll
        </Link>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <Link className="navlink" href="/courses">
            Explore courses
          </Link>
          {!loading && user ? (
            <>
              <Link className="navlink" href={dashboardPath}>
                Dashboard
              </Link>
              <button
                className="btn btn-outline"
                style={{ padding: "9px 13px" }}
                onClick={() => logout().then(() => (location.href = "/"))}
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link className="navlink" href="/login">
                Log in
              </Link>
              <Link
                className="btn"
                href="/register"
                style={{ padding: "10px 15px" }}
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
