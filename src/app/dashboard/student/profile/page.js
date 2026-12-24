"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import SiteNav from "../../../../components/SiteNav";
import StudentNav from "../../../../components/student/StudentNav";
import api, { dataOf } from "../../../../services/api";
import { useAuth } from "../../../../context/AuthContext";
export default function StudentProfilePage() {
  const { user, loading, setUser } = useAuth(),
    router = useRouter();
  const [form, setForm] = useState({ name: "", photoURL: "" }),
    [password, setPassword] = useState({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
  const [profileBusy, setProfileBusy] = useState(false),
    [passwordBusy, setPasswordBusy] = useState(false),
    [profileMessage, setProfileMessage] = useState(""),
    [passwordMessage, setPasswordMessage] = useState(""),
    [profileError, setProfileError] = useState(""),
    [passwordError, setPasswordError] = useState("");
  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login?next=/dashboard/student/profile");
      return;
    }
    if (user.role !== "student") {
      router.replace("/dashboard");
      return;
    }
    setForm({ name: user.name || "", photoURL: user.photoURL || "" });
  }, [loading, user, router]);
  async function saveProfile(event) {
    event.preventDefault();
    setProfileBusy(true);
    setProfileMessage("");
    setProfileError("");
    try {
      const result = dataOf(
        await api.patch("/auth/profile", {
          name: form.name,
          photoURL: form.photoURL,
        }),
      );
      setUser(result.user);
      setProfileMessage("Profile updated successfully.");
    } catch (e) {
      setProfileError(
        e.response?.data?.message ||
          e.response?.data?.errors?.[0]?.message ||
          "Profile could not be updated.",
      );
    } finally {
      setProfileBusy(false);
    }
  }
  async function savePassword(event) {
    event.preventDefault();
    setPasswordBusy(true);
    setPasswordMessage("");
    setPasswordError("");
    if (password.newPassword !== password.confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      setPasswordBusy(false);
      return;
    }
    if (password.newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters.");
      setPasswordBusy(false);
      return;
    }
    try {
      await api.patch("/auth/password", {
        currentPassword: password.currentPassword,
        newPassword: password.newPassword,
      });
      setPassword({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setPasswordMessage("Password changed successfully.");
    } catch (e) {
      setPasswordError(
        e.response?.data?.message ||
          e.response?.data?.errors?.[0]?.message ||
          "Password could not be changed.",
      );
    } finally {
      setPasswordBusy(false);
    }
  }
  if (loading || !user || user.role !== "student")
    return (
      <>
        <SiteNav />
        <main className="container" style={{ padding: 45 }}>
          Loading profile…
        </main>
      </>
    );
  return (
    <>
      <SiteNav />
      <main className="container student-shell">
        <div className="eyebrow">Student workspace</div>
        <h1>Profile</h1>
        <p className="student-lead">
          Manage your personal profile and sign-in password.
        </p>
        <StudentNav />
        <div className="student-profile-grid">
          <section className="card student-profile-card">
            <h2>Account details</h2>
            <div className="student-account-summary">
              {form.photoURL ? (
                <img src={form.photoURL} alt="Profile" />
              ) : (
                <div className="student-avatar">
                  {user.name?.slice(0, 1).toUpperCase()}
                </div>
              )}
              <div>
                <b>{user.name}</b>
                <span>{user.email}</span>
              </div>
            </div>
            <dl className="student-account-facts">
              <dt>Email</dt>
              <dd>{user.email}</dd>
              <dt>Role</dt>
              <dd>
                <span className="status-pill">{user.role}</span>
              </dd>
              <dt>Account status</dt>
              <dd>
                <span className={`status-pill ${user.status || "active"}`}>
                  {user.status || "active"}
                </span>
              </dd>
            </dl>
            <form onSubmit={saveProfile} className="student-profile-form">
              <label>
                Full name
                <input
                  className="field"
                  required
                  minLength="2"
                  maxLength="100"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </label>
              <label>
                Profile image URL (optional)
                <input
                  className="field"
                  type="url"
                  value={form.photoURL}
                  onChange={(e) =>
                    setForm({ ...form, photoURL: e.target.value })
                  }
                  placeholder="https://example.com/photo.jpg"
                />
              </label>
              {profileError && (
                <div className="instructor-alert error" role="alert">
                  {profileError}
                </div>
              )}
              {profileMessage && (
                <div className="instructor-alert success" role="status">
                  {profileMessage}
                </div>
              )}
              <button className="btn" disabled={profileBusy}>
                {profileBusy ? "Saving…" : "Save profile"}
              </button>
            </form>
          </section>
          <section className="card student-profile-card">
            <h2>Password</h2>
            {user.hasPassword ? (
              <form onSubmit={savePassword} className="student-profile-form">
                <label>
                  Current password
                  <input
                    className="field"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password.currentPassword}
                    onChange={(e) =>
                      setPassword({
                        ...password,
                        currentPassword: e.target.value,
                      })
                    }
                  />
                </label>
                <label>
                  New password
                  <input
                    className="field"
                    type="password"
                    autoComplete="new-password"
                    minLength="8"
                    required
                    value={password.newPassword}
                    onChange={(e) =>
                      setPassword({ ...password, newPassword: e.target.value })
                    }
                  />
                </label>
                <label>
                  Confirm new password
                  <input
                    className="field"
                    type="password"
                    autoComplete="new-password"
                    minLength="8"
                    required
                    value={password.confirmPassword}
                    onChange={(e) =>
                      setPassword({
                        ...password,
                        confirmPassword: e.target.value,
                      })
                    }
                  />
                </label>
                {passwordError && (
                  <div className="instructor-alert error" role="alert">
                    {passwordError}
                  </div>
                )}
                {passwordMessage && (
                  <div className="instructor-alert success" role="status">
                    {passwordMessage}
                  </div>
                )}
                <button className="btn" disabled={passwordBusy}>
                  {passwordBusy ? "Changing…" : "Change password"}
                </button>
              </form>
            ) : (
              <div className="instructor-empty">
                This Google account does not currently use password sign-in.
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}
