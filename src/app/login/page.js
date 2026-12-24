"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import SiteNav from "../../components/SiteNav";
import { useAuth } from "../../context/AuthContext";
import { safeInternalPath } from "../../utils/safeRedirect.mjs";

const oauthErrors = {
  google_not_configured: "Google sign in is not configured yet.",
  google_state_invalid:
    "Google sign in could not be verified. Please try again.",
  google_cancelled: "Google sign in was cancelled.",
  google_email_unverified: "Google could not verify your email address.",
  google_email_exists:
    "An account already uses this email. Sign in with your password first.",
  blocked: "This account is blocked. Contact support for help.",
  google_failed: "Google sign in failed. Please try again.",
};

export default function Login() {
  const { login } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [oauthError, setOauthError] = useState("");

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("error");
    setOauthError(oauthErrors[code] || "");
  }, []);

  function requestedPath() {
    const next = new URLSearchParams(window.location.search).get("next");
    return safeInternalPath(next);
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const user = await login(form);
      router.push(requestedPath() || `/dashboard?role=${user.role}`);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  }

  function continueWithGoogle() {
    setGoogleBusy(true);
    setError("");
    const apiBase = (
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api"
    ).replace(/\/$/, "");
    const query = requestedPath()
      ? `?next=${encodeURIComponent(requestedPath())}`
      : "";
    window.location.assign(`${apiBase}/auth/google${query}`);
  }

  return (
    <>
      <SiteNav />
      <main className="container" style={{ padding: "55px 0", maxWidth: 520 }}>
        <div className="card" style={{ padding: 32 }}>
          <div className="eyebrow">Welcome back</div>
          <h1
            style={{ fontSize: 32, letterSpacing: "-.04em", margin: "8px 0" }}
          >
            Sign in to EduEnroll
          </h1>
          <p style={{ color: "#718097" }}>Continue your learning journey.</p>
          {(error || oauthError) && (
            <div
              role="alert"
              style={{ color: "#b12f3d", fontSize: 14, marginTop: 16 }}
            >
              {error || oauthError}
            </div>
          )}
          <button
            type="button"
            className="btn"
            disabled={busy || googleBusy}
            onClick={continueWithGoogle}
            style={{
              width: "100%",
              marginTop: 22,
              background: "#fff",
              color: "#17233c",
              border: "1px solid #d7deea",
            }}
          >
            {googleBusy ? "Connecting to Google…" : "Continue with Google"}
          </button>
          <div
            style={{
              textAlign: "center",
              color: "#8290a4",
              fontSize: 13,
              margin: "14px 0",
            }}
          >
            or sign in with email
          </div>
          <form onSubmit={submit} style={{ display: "grid", gap: 15 }}>
            <label>
              Email
              <input
                required
                type="email"
                autoComplete="email"
                className="field"
                style={{ display: "block", marginTop: 6 }}
                value={form.email}
                onChange={(event) =>
                  setForm({ ...form, email: event.target.value })
                }
              />
            </label>
            <label>
              Password
              <input
                required
                type="password"
                autoComplete="current-password"
                className="field"
                style={{ display: "block", marginTop: 6 }}
                value={form.password}
                onChange={(event) =>
                  setForm({ ...form, password: event.target.value })
                }
              />
            </label>
            <button className="btn" disabled={busy || googleBusy}>
              {busy ? "Signing in…" : "Sign in"}
            </button>
          </form>
          <div style={{ fontSize: 14, color: "#6e7c91", marginTop: 20 }}>
            New to EduEnroll?{" "}
            <Link
              style={{ color: "#3157d5", fontWeight: 700 }}
              href="/register"
            >
              Create an account
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
