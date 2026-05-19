import { useEffect, useState } from "react";
import { getMyMoods } from "../api";
import MoodCard from "../components/MoodCard";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";

export default function MyMoodsPage() {
  const [moods, setMoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    getMyMoods()
      .then(res => setMoods(res.data))
      .catch(() => showToast("Failed to load", "error"))
      .finally(() => setLoading(false));
  }, [showToast]);

  const moodCounts = moods.reduce((acc, m) => {
    acc[m.mood] = (acc[m.mood] || 0) + 1;
    return acc;
  }, {});

  const topMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0];

  return (
    <div style={{ maxWidth: 640, margin: "0 auto", padding: "1.5rem 1rem" }}>
      <div style={{ marginBottom: "1.5rem" }}>
        <h1 style={{ fontFamily: "Syne,sans-serif", fontSize: "1.6rem", fontWeight: 800 }}>📊 My Moods</h1>
        <p style={{ color: "var(--muted)", fontSize: "0.85rem", marginTop: 4 }}>Your mood history</p>
      </div>

      {/* Stats */}
      {moods.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: "1.5rem" }}>
          {[
            { label: "Total Moods", value: moods.length, icon: "🌊" },
            { label: "Top Mood", value: topMood ? topMood[0] : "—", icon: "🏆" },
            { label: "Total Likes", value: moods.reduce((a, m) => a + (m.likes || 0), 0), icon: "❤️" },
          ].map(s => (
            <div key={s.label} className="card" style={{ textAlign: "center" }}>
              <div style={{ fontSize: "1.4rem", marginBottom: 4 }}>{s.icon}</div>
              <div style={{ fontFamily: "Syne,sans-serif", fontSize: "1.2rem", fontWeight: 700 }}>{s.value}</div>
              <div style={{ fontSize: "0.7rem", color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "3rem" }}>
          <span className="spinner" style={{ width: 32, height: 32 }} />
        </div>
      ) : moods.length === 0 ? (
        <div style={{ textAlign: "center", padding: "3rem", color: "var(--muted)" }}>
          <div style={{ fontSize: "2.5rem", marginBottom: "0.75rem" }}>🌫️</div>
          <p>No moods posted yet</p>
        </div>
      ) : (
        moods.map(mood => (
          <MoodCard key={mood.id} mood={mood} onDelete={id => setMoods(m => m.filter(x => x.id !== id))} />
        ))
      )}
    </div>
  );
}
