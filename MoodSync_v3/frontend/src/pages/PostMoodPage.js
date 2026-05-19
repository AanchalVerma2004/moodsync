import { useState } from "react";
import { postMood, getAiSuggestion } from "../api";
import { useToast } from "../components/Toast";
import { useNavigate } from "react-router-dom";

const MOODS = [
  { label: "Happy", emoji: "😄", value: "happy", color: "#fbbf24", bg: "rgba(251,191,36,0.1)" },
  { label: "Sad", emoji: "😢", value: "sad", color: "#60a5fa", bg: "rgba(96,165,250,0.1)" },
  { label: "Angry", emoji: "😤", value: "angry", color: "#f87171", bg: "rgba(248,113,113,0.1)" },
  { label: "Anxious", emoji: "😰", value: "anxious", color: "#a78bfa", bg: "rgba(167,139,250,0.1)" },
  { label: "Excited", emoji: "🔥", value: "excited", color: "#fb923c", bg: "rgba(251,146,60,0.1)" },
  { label: "Tired", emoji: "😴", value: "tired", color: "#94a3b8", bg: "rgba(148,163,184,0.1)" },
  { label: "Grateful", emoji: "🙏", value: "grateful", color: "#4ade80", bg: "rgba(74,222,128,0.1)" },
  { label: "Stressed", emoji: "😵", value: "stressed", color: "#f43f8f", bg: "rgba(244,63,143,0.1)" },
  { label: "Motivated", emoji: "🚀", value: "motivated", color: "#22d3ee", bg: "rgba(34,211,238,0.1)" },
  { label: "Lonely", emoji: "🌙", value: "lonely", color: "#818cf8", bg: "rgba(129,140,248,0.1)" },
];

export default function PostMoodPage() {
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState("");
  const [aiSuggestion, setAiSuggestion] = useState("");
  const [loadingAi, setLoadingAi] = useState(false);
  const [posting, setPosting] = useState(false);
  const [charCount, setCharCount] = useState(0);
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleAiPreview = async () => {
    if (!selected) { showToast("pick a vibe first 💀", "error"); return; }
    setLoadingAi(true);
    try {
      const res = await getAiSuggestion(selected.value);
      setAiSuggestion(res.data.ai_suggestion);
    } catch { showToast("AI is offline rn, try posting anyway", "error"); }
    setLoadingAi(false);
  };

  const handlePost = async () => {
    if (!selected) { showToast("pick a vibe first 💀", "error"); return; }
    setPosting(true);
    try {
      await postMood({ mood: selected.value, mood_emoji: selected.emoji, note });
      showToast("vibe dropped ✓", "success");
      navigate("/feed");
    } catch (err) { showToast(err.response?.data?.detail || "posting failed", "error"); }
    setPosting(false);
  };

  return (
    <div style={{ maxWidth: 580, margin: "0 auto", padding: "1.75rem 1.25rem" }}>
      {/* Header */}
      <div style={{ marginBottom: "2rem" }}>
        <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "2.2rem", letterSpacing: "0.04em", lineHeight: 1, marginBottom: 6 }}>
          Drop Your <span className="gradient-text">Vibe</span>
        </h1>
        <p style={{ color: "var(--muted)", fontSize: "0.83rem" }}>how are you actually feeling rn?</p>
      </div>

      {/* Selected mood big display */}
      {selected && (
        <div className="fade-up" style={{
          textAlign: "center", marginBottom: "1.5rem", padding: "1.25rem",
          background: selected.bg, borderRadius: 20,
          border: `1px solid ${selected.color}33`,
          boxShadow: `0 0 40px ${selected.color}15`
        }}>
          <div style={{ fontSize: "3.5rem", marginBottom: 8, animation: "float 2s ease-in-out infinite" }}>{selected.emoji}</div>
          <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.4rem", letterSpacing: "0.06em", color: selected.color }}>
            {selected.label.toUpperCase()}
          </div>
        </div>
      )}

      {/* Mood Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8, marginBottom: "1.5rem" }}>
        {MOODS.map(m => (
          <button key={m.value} onClick={() => { setSelected(m); setAiSuggestion(""); }}
            style={{
              padding: "0.9rem 0.4rem", borderRadius: 16, border: "1px solid",
              borderColor: selected?.value === m.value ? m.color : "var(--border2)",
              background: selected?.value === m.value ? m.bg : "var(--surface2)",
              cursor: "pointer", transition: "all 0.2s cubic-bezier(.16,1,.3,1)",
              display: "flex", flexDirection: "column", alignItems: "center", gap: 5,
              transform: selected?.value === m.value ? "scale(1.06)" : "scale(1)",
              boxShadow: selected?.value === m.value ? `0 4px 20px ${m.color}25` : "none"
            }}>
            <span style={{ fontSize: "1.4rem" }}>{m.emoji}</span>
            <span style={{ fontSize: "0.63rem", color: selected?.value === m.value ? m.color : "var(--muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em" }}>
              {m.label}
            </span>
          </button>
        ))}
      </div>

      {/* Note */}
      <div style={{ marginBottom: "1rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <label className="input-label">spill the tea (optional)</label>
          <span style={{ fontSize: "0.7rem", color: charCount > 240 ? "var(--danger)" : "var(--muted2)" }}>{charCount}/280</span>
        </div>
        <textarea className="input-field" rows={3} placeholder="what's actually on your mind rn..."
          value={note} onChange={e => { setNote(e.target.value); setCharCount(e.target.value.length); }}
          style={{ resize: "none", lineHeight: 1.65 }} maxLength={280} />
      </div>

      {/* AI Button */}
      <button className="btn btn-ghost btn-full" onClick={handleAiPreview} disabled={loadingAi || !selected}
        style={{ marginBottom: "0.75rem", borderColor: "rgba(139,92,246,0.3)", color: "#c4b5fd", fontSize: "0.84rem" }}>
        {loadingAi ? <><span className="spinner" /> getting insights...</> : "✦ get AI insight"}
      </button>

      {/* AI suggestion */}
      {aiSuggestion && (
        <div className="fade-up" style={{
          background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.2)",
          borderRadius: 14, padding: "0.85rem 1rem", marginBottom: "1rem",
          display: "flex", gap: 10
        }}>
          <span style={{ fontSize: "0.9rem" }}>✦</span>
          <p style={{ fontSize: "0.85rem", color: "#c4b5fd", lineHeight: 1.6 }}>{aiSuggestion}</p>
        </div>
      )}

      {/* Post */}
      <button className="btn btn-primary btn-full" onClick={handlePost} disabled={posting || !selected}
        style={{ padding: "0.9rem", fontSize: "0.95rem" }}>
        {posting ? <span className="spinner" style={{ borderTopColor: "#070710" }} /> : "drop it →"}
      </button>
    </div>
  );
}
