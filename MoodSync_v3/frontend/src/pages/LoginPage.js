import { useState } from "react";
import { login } from "../api";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault && e.preventDefault();
    if (!email || !password) { setError("fill everything in 💀"); return; }
    setLoading(true); setError("");
    try {
      const res = await login({ email, password });
      loginUser(res.data.user, res.data.access_token);
      navigate("/feed");
    } catch (err) {
      setError(err.response?.data?.detail || "wrong credentials no cap");
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      padding: "1.5rem", position: "relative", overflow: "hidden"
    }}>
      {/* BG blobs */}
      <div style={{ position: "fixed", top: "-15%", left: "-10%", width: "50vw", height: "50vw", borderRadius: "50%", background: "radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 70%)", pointerEvents: "none" }} />
      <div style={{ position: "fixed", bottom: "-15%", right: "-10%", width: "45vw", height: "45vw", borderRadius: "50%", background: "radial-gradient(circle, rgba(200,241,53,0.07) 0%, transparent 70%)", pointerEvents: "none" }} />

      <div className="fade-up" style={{ width: "100%", maxWidth: 400 }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
          <div style={{ width: 56, height: 56, borderRadius: 18, background: "var(--lime)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem", margin: "0 auto 1rem", color: "#070710" }}>◈</div>
          <div className="logo-text" style={{ fontSize: "2rem" }}>Mood<span className="accent">Sync</span></div>
          <p style={{ color: "var(--muted)", fontSize: "0.83rem", marginTop: 6 }}>your feelings, your people</p>
        </div>

        {/* Card */}
        <div className="card" style={{ padding: "1.75rem" }}>
          <h2 style={{ fontWeight: 800, fontSize: "1.2rem", marginBottom: "1.5rem" }}>welcome back 👋</h2>

          {error && (
            <div style={{ background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.25)", borderRadius: 12, padding: "0.65rem 1rem", marginBottom: "1rem", fontSize: "0.83rem", color: "var(--danger)" }}>
              {error}
            </div>
          )}

          <div style={{ marginBottom: "1rem" }}>
            <label className="input-label">email</label>
            <input className="input-field" type="email" placeholder="you@vibes.com" value={email} onChange={e => setEmail(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSubmit(e)} />
          </div>
          <div style={{ marginBottom: "1.5rem" }}>
            <label className="input-label">password</label>
            <input className="input-field" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSubmit(e)} />
          </div>

          <button className="btn btn-primary btn-full" onClick={handleSubmit} disabled={loading} style={{ padding: "0.85rem", fontSize: "0.95rem" }}>
            {loading ? <span className="spinner" style={{ borderTopColor: "#070710" }} /> : "sign in →"}
          </button>
        </div>

        <p style={{ textAlign: "center", marginTop: "1.25rem", color: "var(--muted)", fontSize: "0.83rem" }}>
          new here? <Link to="/signup" style={{ color: "var(--lime)", fontWeight: 700 }}>create account →</Link>
        </p>
      </div>
    </div>
  );
}
