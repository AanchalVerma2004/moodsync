import { useState } from "react";
import { likeMood, commentMood, deleteMood } from "../api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "./Toast";

const MOOD_COLORS = {
  happy: "#fbbf24", sad: "#60a5fa", angry: "#f87171", anxious: "#a78bfa",
  excited: "#fb923c", tired: "#94a3b8", grateful: "#4ade80", stressed: "#f43f8f",
  motivated: "#22d3ee", lonely: "#818cf8",
};

function timeAgo(dateStr) {
  if (!dateStr) return "";
  const diff = (Date.now() - new Date(dateStr)) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function MoodCard({ mood, onDelete, onMatchClick }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [liked, setLiked] = useState(mood.liked);
  const [likes, setLikes] = useState(mood.likes || 0);
  const [comments, setComments] = useState(mood.comments || []);
  const [commentText, setCommentText] = useState("");
  const [showComments, setShowComments] = useState(false);
  const [posting, setPosting] = useState(false);
  const [likeAnim, setLikeAnim] = useState(false);

  const moodColor = MOOD_COLORS[mood.mood?.toLowerCase()] || "#8b5cf6";
  const isOwner = user && user.id === mood.user_id;

  const handleLike = async () => {
    setLikeAnim(true);
    setTimeout(() => setLikeAnim(false), 400);
    try {
      const res = await likeMood(mood.id);
      setLiked(res.data.liked); setLikes(res.data.likes);
    } catch { showToast("Failed to like", "error"); }
  };

  const handleComment = async () => {
    if (!commentText.trim()) return;
    setPosting(true);
    try {
      const res = await commentMood(mood.id, commentText);
      setComments(c => [...c, res.data.comment]);
      setCommentText("");
    } catch { showToast("Failed to comment", "error"); }
    setPosting(false);
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this mood?")) return;
    try { await deleteMood(mood.id); showToast("Gone ✓", "success"); onDelete && onDelete(mood.id); }
    catch { showToast("Failed to delete", "error"); }
  };

  return (
    <div className="card fade-up" style={{
      marginBottom: "0.875rem",
      borderLeft: `3px solid ${moodColor}`,
      background: `linear-gradient(135deg, rgba(${hexToRgb(moodColor)},0.04) 0%, var(--surface) 100%)`
    }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "0.875rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: "50%",
            background: `linear-gradient(135deg, ${moodColor}66, ${moodColor}33)`,
            border: `1px solid ${moodColor}44`,
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1rem", flexShrink: 0
          }}>{mood.avatar_emoji || "😊"}</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: "0.875rem" }}>{mood.username}</div>
            <div style={{ fontSize: "0.7rem", color: "var(--muted)", marginTop: 1 }}>{timeAgo(mood.created_at)}</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span className="mood-tag" style={{ borderColor: `${moodColor}44`, color: moodColor }}>
            {mood.mood_emoji} {mood.mood}
          </span>
          {isOwner && (
            <button onClick={handleDelete} style={{ background: "none", border: "none", color: "var(--muted2)", fontSize: "0.9rem", cursor: "pointer", padding: 4 }}>✕</button>
          )}
        </div>
      </div>

      {/* Note */}
      {mood.note && (
        <p style={{ fontSize: "0.9rem", lineHeight: 1.65, color: "var(--text2)", marginBottom: "0.75rem", fontWeight: 400 }}>
          {mood.note}
        </p>
      )}

      {/* AI suggestion */}
      {mood.ai_suggestion && (
        <div style={{
          background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.18)",
          borderRadius: 12, padding: "0.6rem 0.9rem", marginBottom: "0.75rem",
          display: "flex", gap: 8, alignItems: "flex-start"
        }}>
          <span style={{ fontSize: "0.85rem", flexShrink: 0 }}>✦</span>
          <p style={{ fontSize: "0.8rem", color: "#c4b5fd", lineHeight: 1.55 }}>{mood.ai_suggestion}</p>
        </div>
      )}

      {/* Actions */}
      <div style={{ display: "flex", alignItems: "center", gap: 4, paddingTop: "0.625rem", borderTop: "1px solid var(--border)" }}>
        <button onClick={handleLike} style={{
          background: liked ? "rgba(244,63,143,0.1)" : "none",
          border: liked ? "1px solid rgba(244,63,143,0.2)" : "1px solid transparent",
          borderRadius: 10, color: liked ? "var(--pink)" : "var(--muted)",
          fontSize: "0.82rem", display: "flex", alignItems: "center", gap: 5, cursor: "pointer",
          padding: "0.4rem 0.7rem",
          transition: "all 0.2s",
          transform: likeAnim ? "scale(1.2)" : "scale(1)"
        }}>
          {liked ? "♥" : "♡"} <span style={{ fontWeight: 600 }}>{likes}</span>
        </button>

        <button onClick={() => setShowComments(!showComments)} style={{
          background: showComments ? "rgba(34,211,238,0.08)" : "none",
          border: showComments ? "1px solid rgba(34,211,238,0.2)" : "1px solid transparent",
          borderRadius: 10, color: showComments ? "var(--cyan)" : "var(--muted)",
          fontSize: "0.82rem", display: "flex", alignItems: "center", gap: 5, cursor: "pointer",
          padding: "0.4rem 0.7rem", transition: "all 0.2s"
        }}>
          ◎ <span style={{ fontWeight: 600 }}>{comments.length}</span>
        </button>

        {/* Match button — only for others' moods */}
        {!isOwner && onMatchClick && (
          <button onClick={() => onMatchClick(mood)} style={{
            background: "rgba(200,241,53,0.08)",
            border: "1px solid rgba(200,241,53,0.2)",
            borderRadius: 10, color: "var(--lime)",
            fontSize: "0.78rem", fontWeight: 700, display: "flex", alignItems: "center", gap: 5, cursor: "pointer",
            padding: "0.4rem 0.85rem", marginLeft: "auto", transition: "all 0.2s",
            textTransform: "uppercase", letterSpacing: "0.04em"
          }}>
            🫂 vibe match
          </button>
        )}
      </div>

      {/* Comments section */}
      {showComments && (
        <div className="fade-up" style={{ marginTop: "0.875rem" }}>
          {comments.length > 0 && comments.map((c, i) => (
            <div key={i} style={{
              display: "flex", gap: 8, alignItems: "flex-start",
              marginBottom: "0.5rem", padding: "0.5rem 0.75rem",
              background: "var(--surface2)", borderRadius: 12
            }}>
              <span style={{ fontSize: "0.95rem" }}>{c.avatar_emoji || "😊"}</span>
              <div>
                <span style={{ fontSize: "0.72rem", color: "var(--lime)", fontWeight: 700 }}>{c.username} </span>
                <span style={{ fontSize: "0.84rem", color: "var(--text2)" }}>{c.text}</span>
              </div>
            </div>
          ))}
          <div style={{ display: "flex", gap: 8, marginTop: "0.5rem" }}>
            <input className="input-field" placeholder="say something..."
              value={commentText} onChange={e => setCommentText(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleComment()} style={{ flex: 1 }} />
            <button className="btn btn-purple" onClick={handleComment} disabled={posting} style={{ padding: "0.65rem 1rem" }}>
              {posting ? <span className="spinner" /> : "→"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r},${g},${b}`;
}
