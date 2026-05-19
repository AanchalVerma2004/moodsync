import { useEffect, useState, useCallback } from "react";
import { getFeed } from "../api";
import MoodCard from "../components/MoodCard";
import { useToast } from "../components/Toast";
import { useNavigate } from "react-router-dom";

const MOOD_FILTERS = [
  { val: "all", emoji: "✦", label: "All" },
  { val: "happy", emoji: "😄", label: "Happy" },
  { val: "sad", emoji: "😢", label: "Sad" },
  { val: "angry", emoji: "😤", label: "Angry" },
  { val: "anxious", emoji: "😰", label: "Anxious" },
  { val: "excited", emoji: "🔥", label: "Excited" },
  { val: "tired", emoji: "😴", label: "Tired" },
  { val: "grateful", emoji: "🙏", label: "Grateful" },
  { val: "stressed", emoji: "😵", label: "Stressed" },
  { val: "motivated", emoji: "🚀", label: "Motivated" },
  { val: "lonely", emoji: "🌙", label: "Lonely" },
];

export default function FeedPage() {
  const [moods, setMoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const { showToast } = useToast();
  const navigate = useNavigate();

  const load = useCallback(async () => {
    setLoading(true);
    try { const res = await getFeed(); setMoods(res.data); }
    catch { showToast("couldn't load vibes 💀", "error"); }
    setLoading(false);
  }, [showToast]);

  useEffect(() => { load(); }, [load]);

  const filtered = filter === "all" ? moods : moods.filter(m => m.mood.toLowerCase() === filter);

  const handleMatchClick = (mood) => {
    navigate("/match", { state: { mood } });
  };

  return (
    <div style={{ maxWidth: 640, margin: "0 auto", padding: "1.75rem 1.25rem" }}>
      {/* Header */}
      <div style={{ marginBottom: "1.5rem", display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "2.2rem", letterSpacing: "0.04em", lineHeight: 1 }}>
              Vibe <span className="gradient-text">Feed</span>
            </h1>
            <span className="pill pill-lime">Live</span>
          </div>
          <p style={{ color: "var(--muted)", fontSize: "0.83rem" }}>see what the world is feeling rn</p>
        </div>
        <button className="btn btn-ghost" onClick={load} style={{ fontSize: "0.78rem", marginTop: 4 }}>↺ refresh</button>
      </div>

      {/* Filter pills */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: "1.25rem" }}>
        {MOOD_FILTERS.map(f => (
          <button key={f.val} onClick={() => setFilter(f.val)} style={{
            padding: "0.32rem 0.85rem", borderRadius: 99, fontSize: "0.77rem", fontWeight: 600,
            border: filter === f.val ? "1px solid var(--lime)" : "1px solid var(--border2)",
            background: filter === f.val ? "rgba(200,241,53,0.1)" : "transparent",
            color: filter === f.val ? "var(--lime)" : "var(--muted)", cursor: "pointer",
            transition: "all 0.15s", letterSpacing: "0.01em"
          }}>{f.emoji} {f.label}</button>
        ))}
      </div>

      {/* Feed */}
      {loading ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}>
          {[1,2,3].map(i => (
            <div key={i} className="shimmer" style={{ height: 140, borderRadius: 22 }}
              style={{ height: 140, borderRadius: 22, background: "linear-gradient(90deg, var(--surface2) 25%, var(--surface3) 50%, var(--surface2) 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.5s infinite", borderRadius: 22 }} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "4rem 2rem", color: "var(--muted)" }}>
          <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🌫️</div>
          <p style={{ fontWeight: 600, marginBottom: 6 }}>no vibes here</p>
          <p style={{ fontSize: "0.83rem" }}>be the first to drop a mood</p>
        </div>
      ) : (
        filtered.map((mood, i) => (
          <MoodCard key={mood.id} mood={mood} onMatchClick={handleMatchClick}
            style={{ animationDelay: `${i * 0.05}s` }}
            onDelete={id => setMoods(m => m.filter(x => x.id !== id))} />
        ))
      )}
    </div>
  );
}
