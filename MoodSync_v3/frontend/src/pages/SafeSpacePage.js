import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createProblem,
  deleteProblem,
  getProblems,
  getSafeSpaceToolkit,
  replyProblem,
  supportProblem,
} from "../api";
import { useToast } from "../components/Toast";

const MOODS = [
  { value: "sad", label: "Sad", emoji: "😢" },
  { value: "anxious", label: "Anxious", emoji: "😰" },
  { value: "lonely", label: "Lonely", emoji: "🌙" },
  { value: "angry", label: "Angry", emoji: "😤" },
  { value: "stressed", label: "Stressed", emoji: "😵" },
  { value: "tired", label: "Tired", emoji: "😴" },
  { value: "mixed", label: "Mixed", emoji: "🫧" },
];

const GAME_COLORS = ["var(--cyan)", "var(--lime)", "var(--pink)", "var(--orange)"];

function ProblemCard({ post, onSupport, onReply, onDelete }) {
  const [reply, setReply] = useState("");
  const [open, setOpen] = useState(false);

  const sendReply = async () => {
    if (!reply.trim()) return;
    await onReply(post.id, reply);
    setReply("");
    setOpen(true);
  };

  return (
    <article className="card fade-up" style={{ marginBottom: "0.9rem" }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 12 }}>
        <div style={{
          width: 42, height: 42, borderRadius: 14, background: "var(--surface3)",
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.2rem",
          border: "1px solid var(--border2)", flexShrink: 0
        }}>{post.anon_emoji}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: 4 }}>
            <strong style={{ fontSize: "0.9rem" }}>{post.anon_name}</strong>
            <span className="pill pill-purple" style={{ fontSize: "0.62rem" }}>{post.mood}</span>
            {post.mine && <span className="pill pill-cyan" style={{ fontSize: "0.62rem" }}>mine</span>}
          </div>
          <h2 style={{ fontSize: "1rem", lineHeight: 1.35, marginBottom: 6 }}>{post.title}</h2>
          <p style={{ color: "var(--text2)", fontSize: "0.86rem", lineHeight: 1.65, whiteSpace: "pre-wrap" }}>{post.text}</p>
        </div>
      </div>

      <div style={{
        background: "rgba(34,211,238,0.07)", border: "1px solid rgba(34,211,238,0.15)",
        borderRadius: 14, padding: "0.75rem 0.9rem", marginBottom: 12
      }}>
        <div style={{ fontSize: "0.68rem", color: "var(--cyan)", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 }}>AI care note</div>
        <p style={{ fontSize: "0.8rem", color: "#b8f3ff", lineHeight: 1.55 }}>{post.ai_reflection}</p>
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: open ? 12 : 0 }}>
        <button className={post.supported ? "btn btn-primary" : "btn btn-ghost"} onClick={() => onSupport(post.id)} style={{ fontSize: "0.78rem" }}>
          {post.supported ? "supported" : "send support"} · {post.support_count}
        </button>
        <button className="btn btn-ghost" onClick={() => setOpen(v => !v)} style={{ fontSize: "0.78rem" }}>
          replies · {post.reply_count}
        </button>
        {post.mine && (
          <button className="btn btn-danger" onClick={() => onDelete(post.id)} style={{ fontSize: "0.78rem" }}>delete</button>
        )}
      </div>

      {open && (
        <div className="fade-in" style={{ borderTop: "1px solid var(--border)", paddingTop: 12 }}>
          {(post.replies || []).slice(-4).map((item, index) => (
            <div key={`${item.created_at}-${index}`} style={{ display: "flex", gap: 8, marginBottom: 8 }}>
              <span style={{ width: 26, height: 26, display: "inline-flex", alignItems: "center", justifyContent: "center", background: "var(--surface3)", borderRadius: 9 }}>{item.anon_emoji}</span>
              <div style={{ background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 12, padding: "0.55rem 0.7rem", flex: 1 }}>
                <div style={{ fontSize: "0.7rem", color: "var(--muted)", fontWeight: 700, marginBottom: 2 }}>{item.anon_name}</div>
                <div style={{ fontSize: "0.8rem", lineHeight: 1.5, color: "var(--text2)" }}>{item.text}</div>
              </div>
            </div>
          ))}
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <input className="input-field" value={reply} onChange={e => setReply(e.target.value)}
              onKeyDown={e => e.key === "Enter" && sendReply()}
              placeholder="kind anonymous reply..." maxLength={280} style={{ borderRadius: 99, flex: 1 }} />
            <button className="btn btn-primary" onClick={sendReply} disabled={!reply.trim()} style={{ borderRadius: 99 }}>send</button>
          </div>
        </div>
      )}
    </article>
  );
}

export default function SafeSpacePage() {
  const [toolkit, setToolkit] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [mood, setMood] = useState("mixed");
  const [activeGame, setActiveGame] = useState(null);
  const { showToast } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [toolkitRes, postsRes] = await Promise.all([getSafeSpaceToolkit(), getProblems()]);
      setToolkit(toolkitRes.data);
      setPosts(postsRes.data);
      setActiveGame(current => current || toolkitRes.data.mini_games?.[0] || null);
    } catch {
      showToast("safe space load nahi ho paaya", "error");
    }
    setLoading(false);
  }, [showToast]);

  useEffect(() => { load(); }, [load]);

  const selectedMood = useMemo(() => MOODS.find(item => item.value === mood) || MOODS[6], [mood]);

  const submit = async (event) => {
    event.preventDefault();
    if (!title.trim() || text.trim().length < 10) return;
    try {
      const res = await createProblem({ title, text, mood });
      setPosts(prev => [res.data.problem, ...prev]);
      setTitle("");
      setText("");
      showToast("shared anonymously");
    } catch {
      showToast("post share nahi hua", "error");
    }
  };

  const onSupport = async (id) => {
    try {
      const res = await supportProblem(id);
      setPosts(prev => prev.map(post => post.id === id ? { ...post, ...res.data } : post));
    } catch {
      showToast("support update failed", "error");
    }
  };

  const onReply = async (id, replyText) => {
    try {
      const res = await replyProblem(id, replyText);
      setPosts(prev => prev.map(post => post.id === id ? {
        ...post,
        replies: [...(post.replies || []), res.data.reply],
        reply_count: (post.reply_count || 0) + 1,
      } : post));
      showToast("reply sent anonymously");
    } catch {
      showToast("reply nahi gaya", "error");
    }
  };

  const onDelete = async (id) => {
    try {
      await deleteProblem(id);
      setPosts(prev => prev.filter(post => post.id !== id));
      showToast("deleted");
    } catch {
      showToast("delete failed", "error");
    }
  };

  return (
    <div style={{ maxWidth: 1060, width: "100%", margin: "0 auto", padding: "1.75rem 1.25rem" }}>
      <header style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "flex-start", marginBottom: "1.3rem", flexWrap: "wrap" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 5 }}>
            <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "2.25rem", letterSpacing: "0.04em", lineHeight: 1 }}>
              Safe <span className="gradient-text">Space</span>
            </h1>
            <span className="pill pill-cyan">privacy first</span>
          </div>
          <p style={{ color: "var(--muted)", fontSize: "0.84rem" }}>anonymous problem sharing, AI care notes, and tiny games for hard moments</p>
        </div>
        <button className="btn btn-ghost" onClick={load} style={{ fontSize: "0.78rem" }}>refresh</button>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(280px, 390px) minmax(0, 1fr)", gap: "1rem", alignItems: "start" }} className="safe-space-grid">
        <aside style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <form className="card" onSubmit={submit}>
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: "0.7rem", color: "var(--lime)", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 5 }}>share without revealing yourself</div>
              <p style={{ color: "var(--muted)", fontSize: "0.79rem", lineHeight: 1.5 }}>No real names, phone numbers, school names, or exact locations. Keep it anonymous and safe.</p>
            </div>

            <label className="input-label">mood</label>
            <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginBottom: 12 }}>
              {MOODS.map(item => (
                <button key={item.value} type="button" onClick={() => setMood(item.value)}
                  className={mood === item.value ? "btn btn-primary" : "btn btn-ghost"}
                  style={{ padding: "0.42rem 0.68rem", fontSize: "0.74rem", borderRadius: 99 }}>
                  {item.emoji} {item.label}
                </button>
              ))}
            </div>

            <label className="input-label">title</label>
            <input className="input-field" value={title} onChange={e => setTitle(e.target.value)} maxLength={80}
              placeholder="what should people understand first?" style={{ marginBottom: 10 }} />

            <label className="input-label">what happened?</label>
            <textarea className="input-field" value={text} onChange={e => setText(e.target.value)} maxLength={900}
              placeholder={`write it as anonymous ${selectedMood.emoji}...`} rows={6} style={{ resize: "vertical", lineHeight: 1.55, marginBottom: 12 }} />

            <button className="btn btn-primary btn-full" disabled={!title.trim() || text.trim().length < 10}>share anonymously</button>
          </form>

          <section className="card">
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center", marginBottom: 12 }}>
              <div>
                <div style={{ fontSize: "0.7rem", color: "var(--cyan)", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em" }}>mini game</div>
                <h2 style={{ fontSize: "1rem", marginTop: 3 }}>{activeGame?.title || "Loading..."}</h2>
              </div>
              <span style={{ fontSize: "1.4rem" }}>🎮</span>
            </div>
            <p style={{ color: "var(--muted)", fontSize: "0.8rem", lineHeight: 1.55, marginBottom: 12 }}>{activeGame?.description}</p>
            <div style={{ display: "grid", gap: 8, marginBottom: 12 }}>
              {(activeGame?.steps || []).map((step, index) => (
                <div key={step} style={{ display: "flex", gap: 8, alignItems: "center", color: "var(--text2)", fontSize: "0.8rem" }}>
                  <span style={{ width: 24, height: 24, borderRadius: 8, background: GAME_COLORS[index % GAME_COLORS.length], color: "#070710", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 900 }}>{index + 1}</span>
                  {step}
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
              {(toolkit?.mini_games || []).map(game => (
                <button key={game.id} className={activeGame?.id === game.id ? "btn btn-primary" : "btn btn-ghost"}
                  onClick={() => setActiveGame(game)} style={{ fontSize: "0.72rem", padding: "0.4rem 0.62rem" }}>
                  {game.title}
                </button>
              ))}
            </div>
          </section>
        </aside>

        <main>
          {toolkit?.privacy_rules && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8, marginBottom: "0.9rem" }} className="privacy-grid">
              {toolkit.privacy_rules.map(rule => (
                <div key={rule} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: "0.75rem", color: "var(--muted)", fontSize: "0.74rem", lineHeight: 1.45 }}>
                  <strong style={{ color: "var(--lime)" }}>privacy</strong> · {rule}
                </div>
              ))}
            </div>
          )}

          {loading ? (
            <div className="card" style={{ color: "var(--muted)", textAlign: "center" }}>loading safe posts...</div>
          ) : posts.length === 0 ? (
            <div className="card" style={{ textAlign: "center", padding: "3rem 1.25rem" }}>
              <div style={{ fontSize: "2.4rem", marginBottom: 8 }}>🫧</div>
              <p style={{ fontWeight: 800, marginBottom: 5 }}>no anonymous shares yet</p>
              <p style={{ color: "var(--muted)", fontSize: "0.84rem" }}>first honest post starts the room</p>
            </div>
          ) : (
            posts.map(post => (
              <ProblemCard key={post.id} post={post} onSupport={onSupport} onReply={onReply} onDelete={onDelete} />
            ))
          )}
        </main>
      </div>
    </div>
  );
}
