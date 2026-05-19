import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { updateMe } from "../api";
import { useToast } from "../components/Toast";

const AVATARS = ["😊","🌙","🔥","🌊","⚡","🎭","🦋","🌸","🎯","🚀","💫","🎪","🌺","🐉","🎸","🌈"];

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ bio: user?.bio || "", avatar_emoji: user?.avatar_emoji || "😊" });
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateMe(form);
      setUser({ ...user, ...form });
      setEditing(false);
      showToast("Profile updated! ✨", "success");
    } catch { showToast("Failed to update", "error"); }
    setSaving(false);
  };

  if (!user) return null;

  return (
    <div style={{ maxWidth: 520, margin: "0 auto", padding: "1.5rem 1rem" }}>
      <h1 style={{ fontFamily: "Syne,sans-serif", fontSize: "1.6rem", fontWeight: 800, marginBottom: "1.5rem" }}>
        👤 Profile
      </h1>

      <div className="card" style={{ textAlign: "center", marginBottom: "1rem" }}>
        {/* Avatar */}
        <div style={{
          width: 72, height: 72, borderRadius: "50%", margin: "0 auto 1rem",
          background: "linear-gradient(135deg,var(--accent),var(--pink))",
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2rem",
          boxShadow: "0 8px 24px rgba(124,92,252,0.3)"
        }}>{editing ? form.avatar_emoji : user.avatar_emoji}</div>

        <h2 style={{ fontFamily: "Syne,sans-serif", fontSize: "1.3rem", fontWeight: 700 }}>{user.username}</h2>
        <p style={{ color: "var(--muted)", fontSize: "0.85rem", marginTop: 4 }}>{user.email}</p>

        {/* Badges */}
        <div style={{ display: "flex", justifyContent: "center", gap: 8, margin: "0.85rem 0" }}>
          {[
            { label: `${(user.followers || []).length} followers`, color: "var(--accent3)" },
            { label: `${(user.following || []).length} following`, color: "var(--teal)" },
          ].map(b => (
            <span key={b.label} style={{
              padding: "4px 12px", borderRadius: 99, fontSize: "0.75rem",
              background: "var(--surface2)", border: "1px solid var(--border)", color: b.color
            }}>{b.label}</span>
          ))}
        </div>

        {!editing ? (
          <>
            <p style={{ color: "var(--muted)", fontSize: "0.875rem", marginBottom: "1rem", minHeight: 20 }}>
              {user.bio || "No bio yet"}
            </p>
            <button className="btn btn-ghost" onClick={() => { setEditing(true); setForm({ bio: user.bio || "", avatar_emoji: user.avatar_emoji || "😊" }); }}>
              ✏️ Edit Profile
            </button>
          </>
        ) : (
          <div style={{ textAlign: "left", marginTop: "0.5rem" }}>
            <label className="input-label" style={{ display: "block", marginBottom: "0.75rem" }}>Choose avatar</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: "1rem", justifyContent: "center" }}>
              {AVATARS.map(a => (
                <button key={a} type="button" onClick={() => setForm({ ...form, avatar_emoji: a })}
                  style={{
                    width: 38, height: 38, borderRadius: 8, fontSize: "1.2rem",
                    border: form.avatar_emoji === a ? "2px solid var(--accent)" : "1px solid var(--border)",
                    background: form.avatar_emoji === a ? "rgba(124,92,252,0.15)" : "var(--surface3)",
                    cursor: "pointer", transform: form.avatar_emoji === a ? "scale(1.15)" : "scale(1)",
                    transition: "all 0.15s"
                  }}>{a}</button>
              ))}
            </div>
            <label className="input-label">Bio</label>
            <textarea className="input-field" rows={3} placeholder="Tell the world about yourself..."
              value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })}
              style={{ resize: "none", marginBottom: "0.75rem" }} />
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? <span className="spinner" /> : "Save"}
              </button>
              <button className="btn btn-ghost" onClick={() => setEditing(false)}>Cancel</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
