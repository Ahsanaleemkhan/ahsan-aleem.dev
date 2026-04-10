"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const router = useRouter();

  // Redirect if already authenticated
  useEffect(() => {
    fetch("/api/auth")
      .then((r) => r.json())
      .then((d) => {
        if (d.authenticated) router.replace("/admin/dashboard");
        else setChecking(false);
      })
      .catch(() => setChecking(false));
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();

      if (data.success) {
        router.push("/admin/dashboard");
      } else {
        setError(data.error || "Sign-in failed. Try again.");
      }
    } catch {
      setError("Connection error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <div style={styles.page}>
        <div style={styles.spinner} />
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        {/* Logo */}
        <div style={styles.logo}>
          <span style={styles.logoText}>AA</span>
        </div>

        <h1 style={styles.title}>Portfolio Admin</h1>
        <p style={styles.subtitle}>Sign in to manage your content</p>

        <form onSubmit={handleLogin} style={styles.form}>
          <div style={styles.fieldGroup}>
            <label style={styles.label}>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              style={styles.input}
              autoFocus
              required
            />
          </div>

          {error && (
            <div style={styles.errorBox}>
              <span>⚠ </span>{error}
            </div>
          )}

          <button type="submit" style={styles.btn} disabled={loading}>
            {loading ? "Signing in..." : "Sign In →"}
          </button>
        </form>

        <p style={styles.hint}>
          Admin credentials are managed through secure server environment variables.
        </p>

        <Link href="/" style={styles.backLink}>← Back to Portfolio</Link>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    background: "#0a0a0a",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "1.5rem",
    backgroundImage: "radial-gradient(ellipse 60% 40% at 50% 0%, rgba(212,168,83,0.06), transparent)",
  },
  card: {
    width: "100%",
    maxWidth: "400px",
    background: "#111",
    border: "1px solid rgba(212,168,83,0.15)",
    borderRadius: "16px",
    padding: "2.5rem",
    boxShadow: "0 0 60px rgba(212,168,83,0.08)",
    textAlign: "center" as const,
  },
  logo: {
    width: "56px",
    height: "56px",
    borderRadius: "12px",
    border: "2px solid #d4a853",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 1.25rem",
    boxShadow: "0 0 20px rgba(212,168,83,0.3)",
  },
  logoText: {
    color: "#d4a853",
    fontWeight: 700,
    fontSize: "18px",
    letterSpacing: "0.05em",
  },
  title: {
    color: "#fff",
    fontSize: "22px",
    fontWeight: 700,
    margin: "0 0 6px",
  },
  subtitle: {
    color: "#666",
    fontSize: "14px",
    margin: "0 0 2rem",
  },
  form: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "1rem",
    textAlign: "left" as const,
  },
  fieldGroup: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "6px",
  },
  label: {
    color: "#888",
    fontSize: "12px",
    fontWeight: 600,
    textTransform: "uppercase" as const,
    letterSpacing: "0.08em",
  },
  input: {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "8px",
    padding: "12px 14px",
    color: "#f0f0f0",
    fontSize: "14px",
    outline: "none",
    width: "100%",
    transition: "border-color 0.2s",
  },
  errorBox: {
    background: "rgba(255,80,80,0.08)",
    border: "1px solid rgba(255,80,80,0.2)",
    borderRadius: "8px",
    padding: "10px 14px",
    color: "#ff8080",
    fontSize: "13px",
  },
  btn: {
    background: "linear-gradient(135deg, #d4a853, #b8923e)",
    color: "#0a0a0a",
    fontWeight: 700,
    fontSize: "14px",
    padding: "12px",
    borderRadius: "8px",
    border: "none",
    cursor: "pointer",
    transition: "opacity 0.2s",
    marginTop: "4px",
  },
  hint: {
    color: "#444",
    fontSize: "12px",
    marginTop: "1.5rem",
    lineHeight: 1.5,
  },
  code: {
    background: "rgba(255,255,255,0.06)",
    padding: "2px 5px",
    borderRadius: "4px",
    color: "#888",
    fontFamily: "monospace",
  },
  backLink: {
    display: "block",
    color: "#555",
    fontSize: "13px",
    marginTop: "1rem",
    textDecoration: "none",
    transition: "color 0.2s",
  },
  spinner: {
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    border: "2px solid rgba(212,168,83,0.2)",
    borderTopColor: "#d4a853",
    animation: "spin 0.8s linear infinite",
  },
};
