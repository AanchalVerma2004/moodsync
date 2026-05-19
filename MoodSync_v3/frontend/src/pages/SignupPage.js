import { useState } from "react";
import { signup } from "../api";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";

const AVATAR_EMOJIS = ["😊","🔥","🌙","⚡","🌊","🎭","🦋","🌸","🎯","🌀","💫","🎪","👾","🔮","🌺"];

export default function SignupPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [avatar, setAvatar] = useState("😊");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (!username || !email || !password) { setError("fill everything in 💀"); return; }
    if (password.length < 6) { setError("password needs 6+ chars"); return; }
    setLoading(true); setError("");
    try {
      const res = await signup({ username, email, password, avatar_emoji: avatar });
      const loginRes = await import("../api").then(api => api.login({ email, password }));
      loginUser(loginRes.data.user, loginRes.data.access_token);
      navigate("/feed");
    } catch (err) {
      setError(err.response?.data?.detail || "something went wrong");
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      padding: "1.5rem", position: "relative", overflow: "hidden"
    }}>
      <div style={{ position: "fixed", top: "-15%", right: "-10%", width: "50vw", height: "50vw", borderRadius: "50%", background: "radial-gradient(circle, rgba(200,241,53,0.08) 0%, transparent 70%)", pointerEvents: "none" }} />
      <div style={{ position: "fixed", bottom: "-15%", left: "-10%", width: "45vw", height: "45vw", borderRadius: "50%", background: "radial-gradient(circle, rgba(244,63,143,0.07) 0%, transparent 70%)", pointerEvents: "none" }} />

      <div className="fade-up" style={{ width: "100%", maxWidth: 420 }}>
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div style={{ width: 56, height: 56, borderRadius: 18, background: "var(--lime)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem", margin: "0 auto 1rem", color: "#070710" }}>◈</div>
          <div className="logo-text" style={{ fontSize: "2rem" }}>Mood<span className="accent">Sync</span></div>
          <p style={{ color: "var(--muted)", fontSize: "0.83rem", marginTop: 6 }}>join the vibe</p>
        </div>

        <div className="card" style={{ padding: "1.75rem" }}>
          <h2 style={{ fontWeight: 800, fontSize: "1.2rem", marginBottom: "1.5rem" }}>create your account ✨</h2>

          {error && (
            <div style={{ background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.25)", borderRadius: 12, padding: "0.65rem 1rem", marginBottom: "1rem", fontSize: "0.83rem", color: "var(--danger)" }}>{error}</div>
          )}

          {/* Avatar picker */}
          <div style={{ marginBottom: "1.25rem" }}>
            <label className="input-label">pick your vibe emoji</label>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {AVATAR_EMOJIS.map(e => (
                <button key={e} onClick={() => setAvatar(e)} style={{
                  width: 38, height: 38, borderRadius: 10, fontSize: "1.2rem",
                  border: avatar === e ? "2px solid var(--lime)" : "1px solid var(--border2)",
                  background: avatar === e ? "rgba(200,241,53,0.1)" : "var(--surface2)",
                  cursor: "pointer", transition: "all 0.15s",
                  transform: avatar === e ? "scale(1.1)" : "scale(1)"
                }}>{e}</button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: "0.875rem" }}>
            <label className="input-label">username</label>
            <input className="input-field" placeholder="your handle" value={username} onChange={e => setUsername(e.target.value)} />
          </div>
          <div style={{ marginBottom: "0.875rem" }}>
            <label className="input-label">email</label>
            <input className="input-field" type="email" placeholder="you@vibes.com" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div style={{ marginBottom: "1.5rem" }}>
            <label className="input-label">password</label>
            <input className="input-field" type="password" placeholder="6+ characters" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSubmit()} />
          </div>

          <button className="btn btn-primary btn-full" onClick={handleSubmit} disabled={loading} style={{ padding: "0.85rem", fontSize: "0.95rem" }}>
            {loading ? <span className="spinner" style={{ borderTopColor: "#070710" }} /> : "create account →"}
          </button>
        </div>

        <p style={{ textAlign: "center", marginTop: "1.25rem", color: "var(--muted)", fontSize: "0.83rem" }}>
          already have an account? <Link to="/login" style={{ color: "var(--lime)", fontWeight: 700 }}>sign in →</Link>
        </p>
      </div>
    </div>
  );
}
