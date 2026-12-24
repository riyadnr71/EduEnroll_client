"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import SiteNav from "../../components/SiteNav";
import { useAuth } from "../../context/AuthContext";
export default function Register() {
  const { register } = useAuth(),
    router = useRouter(),
    [form, setForm] = useState({ name: "", email: "", password: "" }),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await register(form);
      router.push("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.errors?.[0]?.message ||
          "Unable to create account.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <SiteNav />
      <main className="container" style={{ padding: "55px 0", maxWidth: 520 }}>
        <div className="card" style={{ padding: 32 }}>
          <div className="eyebrow">Create your account</div>
          <h1
            style={{ fontSize: 32, letterSpacing: "-.04em", margin: "8px 0" }}
          >
            Start learning today
          </h1>
          <p style={{ color: "#718097" }}>
            Your account will be created with student access.
          </p>
          <form
            onSubmit={submit}
            style={{ display: "grid", gap: 15, marginTop: 25 }}
          >
            <label>
              Full name
              <input
                required
                minLength="2"
                className="field"
                style={{ display: "block", marginTop: 6 }}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </label>
            <label>
              Email
              <input
                required
                type="email"
                className="field"
                style={{ display: "block", marginTop: 6 }}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </label>
            <label>
              Password
              <input
                required
                type="password"
                minLength="8"
                className="field"
                style={{ display: "block", marginTop: 6 }}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </label>
            {error && (
              <div role="alert" style={{ color: "#b12f3d", fontSize: 14 }}>
                {error}
              </div>
            )}
            <button className="btn" disabled={busy}>
              {busy ? "Creating account…" : "Create account"}
            </button>
          </form>
          <div style={{ fontSize: 14, color: "#6e7c91", marginTop: 20 }}>
            Already registered?{" "}
            <Link style={{ color: "#3157d5", fontWeight: 700 }} href="/login">
              Sign in
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
