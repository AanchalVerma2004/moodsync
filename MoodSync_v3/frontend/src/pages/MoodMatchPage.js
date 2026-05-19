import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { findMoodMatch, getMoodMatchPeople, getMatchSession, leaveMatchSession, sendMatchMessage } from "../api";
import { useAuth } from "../context/AuthContext";

const MOODS = ["happy","sad","angry","anxious","excited","tired","grateful","stressed","motivated","lonely"];
const MOOD_EMOJIS = { happy:"😄",sad:"😢",angry:"😤",anxious:"😰",excited:"🔥",tired:"😴",grateful:"🙏",stressed:"😵",motivated:"🚀",lonely:"🌙" };
const MOOD_COLORS = { happy:"#fbbf24",sad:"#60a5fa",angry:"#f87171",anxious:"#a78bfa",excited:"#fb923c",tired:"#94a3b8",grateful:"#4ade80",stressed:"#f43f8f",motivated:"#22d3ee",lonely:"#818cf8" };

const ANON_NAMES = ["StarDust","NeonSoul","GlitchWave","VoidWalker","PrismBreak","LunaCore","StaticDream","EchoShift","PixelGhost","CipherByte","NightBloom","CloudSurfer","NeonMoth","RiftRunner","ZeroGhost"];
const ANON_EMOJIS = ["👾","🌙","⚡","🔮","🎭","🌊","🎪","🦋","🌸","🎯","🌀","💫","🔥","🌺","🎸"];

// Simulated messages for same-mood people
const MOOD_RESPONSES = {
  happy: ["omg same!! literally bouncing off walls rn 😄","yesss what happened tell me everything!!","happy gang rise up 🌟","we manifested good vibes fr","finally!! good energy only 🔥"],
  sad: ["ugh yeah me too... sending virtual hugs 💙","it's okay to feel this way, you're not alone","same... wanna just sit in it together for a bit?","days like this are the worst but we get through","💙 i feel you so much rn"],
  angry: ["SAME i'm literally fuming 😤","who do we need to fight because i'm ready","the audacity of some people honestly 💢","validating your anger 100%","vent it out!! this is a safe space"],
  anxious: ["oh god yes my heart is racing too 😰","breathing together: in... out... we got this","anxiety brain is so exhausting fr","same same same you're not being dramatic","let's ground ourselves: name 5 things you can see"],
  excited: ["LETS GOOO tell me everything 🔥","excited energy is contagious omg","we're THRIVING and it shows 🚀","match!! what are we excited about??","energy is immaculate rn fr fr"],
  tired: ["bro same i cannot 😴","just vibing horizontally together","tired squad we need a nap","lowkey struggling today ngl","same... coffee isn't even helping at this point"],
  grateful: ["gratitude hours!!! 🙏","counting blessings together ✨","the little things hit different fr","same!! what are you grateful for today?","good vibes only in this lane 🌸"],
  stressed: ["stress twin!! what's going on?","omg yes my brain is going a million mph","let's stress spiral together and then figure it out","you're not alone in this i promise","stressed but make it aesthetic 😵"],
  motivated: ["let's GOOOO we're in the zone 🚀","motivation era activated!!","productive girlie/guy hours fr","we're building something fr","unstoppable today and we know it ⚡"],
  lonely: ["hi, i see you 🌙","not alone anymore, i'm here","the quiet hits different sometimes huh","sending company through the screen 💫","same... this app hits different when you feel like this"],
};

const AI_SUGGESTIONS = {
  happy: "Your happiness is valid — share it and let it ripple out ✨",
  sad: "Feeling sad is brave. Connecting with others helps lift the weight 💙",
  angry: "Your anger signals something matters to you. Venting with empathy helps 🔥",
  anxious: "Anxiety is your brain caring too hard. Grounding with others can help calm it 🌿",
  excited: "Excitement is energy — channel it and share it with your match ⚡",
  tired: "Rest is productive too. Sometimes just being heard helps recharge you 💤",
  grateful: "Gratitude multiplies when shared. Tell your match what you appreciate today 🙏",
  stressed: "Stress shared is stress halved. Your match gets it fr 💜",
  motivated: "Motivation peaks when you have someone else in your corner 🚀",
  lonely: "You reached out — that takes courage. You're not as alone as it feels 🌙",
};

const MINI_GAMES = [
  { id: "two-truths", title: "2 truths", prompt: "game: send two true things about today and one tiny exaggeration. i'll guess the exaggeration." },
  { id: "emoji-read", title: "emoji read", prompt: "game: describe your day in exactly three emojis. i'll decode it." },
  { id: "song-swap", title: "song swap", prompt: "game: name one song that matches this mood. no judging, only vibes." },
  { id: "one-line", title: "one-line story", prompt: "game: let's build a story one line at a time. you start with a dramatic first line." },
];

function genAnonIdentity() {
  const name = ANON_NAMES[Math.floor(Math.random() * ANON_NAMES.length)];
  const emoji = ANON_EMOJIS[Math.floor(Math.random() * ANON_EMOJIS.length)];
  return { name: `${name}`, emoji };
}

export default function MoodMatchPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [phase, setPhase] = useState("select"); // select | searching | matched | chatting
  const [selectedMood, setSelectedMood] = useState(location.state?.mood?.mood || null);
  const [matchedPerson, setMatchedPerson] = useState(null);
  const [myAnon, setMyAnon] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [searchDots, setSearchDots] = useState(0);
  const [matchedUsersCount, setMatchedUsersCount] = useState(0);
  const [vibeScore, setVibeScore] = useState(0);
  const [sessionId, setSessionId] = useState(null);
  const [yourRole, setYourRole] = useState(null);
  const [selectedGame, setSelectedGame] = useState(MINI_GAMES[0]);
  const chatEndRef = useRef(null);
  const searchTimerRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Animate search dots
  useEffect(() => {
    if (phase !== "searching") return;
    const t = setInterval(() => setSearchDots(d => (d + 1) % 4), 500);
    return () => clearInterval(t);
  }, [phase]);

  // Fetch real users with same mood from backend to show count
  useEffect(() => {
    if (!selectedMood) return;
    getMoodMatchPeople(selectedMood).then(res => {
      setMatchedUsersCount(res.data.count || 0);
    }).catch(() => {});
  }, [selectedMood, user]);

  const startSearch = async () => {
    if (!selectedMood) return;
    setPhase("searching");
    try {
      const res = await findMoodMatch(selectedMood);
      setSessionId(res.data.session_id);
      setYourRole(res.data.your_role);
      setMyAnon(res.data.your_anon);
      setMatchedPerson(res.data.match_anon);
      setVibeScore(res.data.vibe_score);
      searchTimerRef.current = setTimeout(() => {
        setPhase("matched");
      }, 900);
    } catch {
      const anon = genAnonIdentity();
      const match = genAnonIdentity();
      setMyAnon(anon);
      setMatchedPerson(match);
      setVibeScore(Math.floor(75 + Math.random() * 25));
      setPhase("matched");
    }
  };

  const startChat = async () => {
    setPhase("chatting");
    if (sessionId) {
      try {
        const res = await getMatchSession(sessionId);
        const serverMessages = (res.data.messages || []).map(msg => ({
          from: msg.from_role === yourRole ? "me" : "them",
          text: msg.text,
          time: msg.timestamp,
        }));
        setMessages(serverMessages);
      } catch {}
    }
    if (messages.length === 0) {
      setTimeout(() => {
        const responses = MOOD_RESPONSES[selectedMood] || ["hey! same mood 👋"];
        const opening = responses[Math.floor(Math.random() * responses.length)];
        setMessages(prev => prev.length ? prev : [{ from: "them", text: opening, time: new Date() }]);
      }, 900);
    }
  };

  const sendMessage = async (overrideText) => {
    const text = (overrideText || input).trim();
    if (!text) return;
    const myMsg = { from: "me", text, time: new Date() };
    setMessages(prev => [...prev, myMsg]);
    setInput("");
    if (sessionId) {
      try { await sendMatchMessage(sessionId, text); } catch {}
    }

    // Keeps the room alive when the match is still waiting/offline.
    setTimeout(() => {
      const responses = MOOD_RESPONSES[selectedMood] || ["fr fr 💯", "same honestly", "i feel you so much"];
      const reply = responses[Math.floor(Math.random() * responses.length)];
      setMessages(prev => [...prev, { from: "them", text: reply, time: new Date() }]);
    }, 1000 + Math.random() * 2000);
  };

  const resetAll = () => {
    clearTimeout(searchTimerRef.current);
    if (sessionId) leaveMatchSession(sessionId).catch(() => {});
    setPhase("select");
    setMatchedPerson(null);
    setMyAnon(null);
    setMessages([]);
    setInput("");
    setVibeScore(0);
    setSessionId(null);
    setYourRole(null);
  };

  const moodColor = MOOD_COLORS[selectedMood] || "#8b5cf6";
  const moodEmoji = MOOD_EMOJIS[selectedMood] || "✨";

  // ─── Phase: SELECT ───
  if (phase === "select") return (
    <div style={{ maxWidth: 580, margin: "0 auto", padding: "1.75rem 1.25rem" }}>
      <div style={{ marginBottom: "2rem" }}>
        <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "2.2rem", letterSpacing: "0.04em", lineHeight: 1, marginBottom: 6 }}>
          Mood <span className="gradient-text">Match</span>
        </h1>
        <p style={{ color: "var(--muted)", fontSize: "0.83rem" }}>connect anonymously with someone feeling the same way 🫂</p>
      </div>

      {/* Info card */}
      <div style={{
        background: "rgba(200,241,53,0.06)", border: "1px solid rgba(200,241,53,0.15)",
        borderRadius: 18, padding: "1rem 1.1rem", marginBottom: "1.5rem",
        display: "flex", gap: 12, alignItems: "flex-start"
      }}>
        <span style={{ fontSize: "1.2rem" }}>🔒</span>
        <div>
          <div style={{ fontWeight: 700, fontSize: "0.85rem", color: "var(--lime)", marginBottom: 3 }}>100% Anonymous</div>
          <div style={{ fontSize: "0.8rem", color: "var(--muted)", lineHeight: 1.5 }}>
            You get a random alias. No one knows who you are. Chat freely, leave anytime.
          </div>
        </div>
      </div>

      {/* Mood selector */}
      <label className="input-label" style={{ marginBottom: 10 }}>pick your current vibe</label>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8, marginBottom: "1.5rem" }}>
        {MOODS.map(m => (
          <button key={m} onClick={() => setSelectedMood(m)} style={{
            padding: "0.9rem 0.4rem", borderRadius: 16, border: "1px solid",
            borderColor: selectedMood === m ? MOOD_COLORS[m] : "var(--border2)",
            background: selectedMood === m ? `${MOOD_COLORS[m]}15` : "var(--surface2)",
            cursor: "pointer", transition: "all 0.2s",
            display: "flex", flexDirection: "column", alignItems: "center", gap: 5,
            transform: selectedMood === m ? "scale(1.06)" : "scale(1)",
            boxShadow: selectedMood === m ? `0 4px 20px ${MOOD_COLORS[m]}20` : "none"
          }}>
            <span style={{ fontSize: "1.4rem" }}>{MOOD_EMOJIS[m]}</span>
            <span style={{ fontSize: "0.62rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em",
              color: selectedMood === m ? MOOD_COLORS[m] : "var(--muted)" }}>{m}</span>
          </button>
        ))}
      </div>

      {/* Match count hint */}
      {selectedMood && matchedUsersCount > 0 && (
        <div className="fade-in" style={{
          textAlign: "center", marginBottom: "1rem",
          padding: "0.5rem", color: "var(--muted)", fontSize: "0.8rem"
        }}>
          <span style={{ color: moodColor, fontWeight: 700 }}>{matchedUsersCount}</span> {matchedUsersCount === 1 ? "person" : "people"} feeling {selectedMood} rn
        </div>
      )}

      {/* AI tip for mood */}
      {selectedMood && (
        <div className="fade-up" style={{
          background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.18)",
          borderRadius: 14, padding: "0.8rem 1rem", marginBottom: "1.25rem",
          display: "flex", gap: 10, alignItems: "flex-start"
        }}>
          <span>✦</span>
          <p style={{ fontSize: "0.82rem", color: "#c4b5fd", lineHeight: 1.55 }}>{AI_SUGGESTIONS[selectedMood]}</p>
        </div>
      )}

      <button className="btn btn-primary btn-full" onClick={startSearch} disabled={!selectedMood}
        style={{ padding: "0.9rem", fontSize: "0.95rem" }}>
        find my vibe match →
      </button>
    </div>
  );

  // ─── Phase: SEARCHING ───
  if (phase === "searching") return (
    <div style={{ maxWidth: 480, margin: "0 auto", padding: "1.75rem 1.25rem", textAlign: "center" }}>
      <div style={{ marginTop: "4rem", marginBottom: "2rem" }}>
        {/* Radar animation */}
        <div style={{ position: "relative", width: 120, height: 120, margin: "0 auto 2rem" }}>
          {[1,2,3].map(i => (
            <div key={i} style={{
              position: "absolute", inset: 0,
              borderRadius: "50%", border: `2px solid ${moodColor}`,
              opacity: 0, animation: `ripple 2s ${i * 0.6}s ease-out infinite`
            }} />
          ))}
          <div style={{
            position: "absolute", inset: "20%",
            borderRadius: "50%", background: `${moodColor}15`,
            border: `2px solid ${moodColor}`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "2rem"
          }}>{moodEmoji}</div>
        </div>
        <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.8rem", letterSpacing: "0.04em", marginBottom: 8 }}>
          Searching{".".repeat(searchDots)}
        </div>
        <p style={{ color: "var(--muted)", fontSize: "0.85rem", marginBottom: "0.5rem" }}>
          finding someone feeling <span style={{ color: moodColor, fontWeight: 700 }}>{selectedMood}</span>
        </p>
        <p style={{ color: "var(--muted2)", fontSize: "0.78rem" }}>you'll be matched anonymously 🔒</p>
      </div>
      <button className="btn btn-ghost" onClick={resetAll} style={{ fontSize: "0.83rem" }}>cancel</button>

      <style>{`
        @keyframes ripple {
          0% { transform: scale(0.8); opacity: 0.8; }
          100% { transform: scale(2.5); opacity: 0; }
        }
      `}</style>
    </div>
  );

  // ─── Phase: MATCHED ───
  if (phase === "matched") return (
    <div style={{ maxWidth: 480, margin: "0 auto", padding: "1.75rem 1.25rem", textAlign: "center" }}>
      <div className="fade-up" style={{ marginTop: "3rem" }}>
        {/* Match reveal */}
        <div style={{ marginBottom: "1.5rem" }}>
          <div style={{ fontSize: "0.78rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--muted)", marginBottom: "1.5rem" }}>
            vibe match found ✓
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "1.5rem", marginBottom: "1.5rem" }}>
            <div style={{ textAlign: "center" }}>
              <div style={{
                width: 60, height: 60, borderRadius: "50%",
                background: `linear-gradient(135deg, var(--purple), var(--pink))`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "1.5rem", margin: "0 auto 6px", border: "2px solid rgba(139,92,246,0.4)"
              }}>{myAnon?.emoji}</div>
              <div style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 600 }}>{myAnon?.name}</div>
              <div style={{ fontSize: "0.65rem", color: "var(--muted2)" }}>you (anon)</div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <div style={{ fontSize: "1.5rem" }}>🫂</div>
              <div style={{ fontSize: "0.65rem", color: moodColor, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>{selectedMood}</div>
            </div>

            <div style={{ textAlign: "center" }}>
              <div style={{
                width: 60, height: 60, borderRadius: "50%",
                background: `linear-gradient(135deg, var(--cyan), var(--lime))`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "1.5rem", margin: "0 auto 6px", border: "2px solid rgba(34,211,238,0.4)"
              }}>{matchedPerson?.emoji}</div>
              <div style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 600 }}>{matchedPerson?.name}</div>
              <div style={{ fontSize: "0.65rem", color: "var(--muted2)" }}>your match (anon)</div>
            </div>
          </div>
        </div>

        {/* Vibe score */}
        <div className="card" style={{ marginBottom: "1.5rem", textAlign: "left" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <span style={{ fontSize: "0.78rem", color: "var(--muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>Vibe Score</span>
            <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.4rem", color: "var(--lime)" }}>{vibeScore}%</span>
          </div>
          <div className="vibe-bar-track">
            <div className="vibe-bar-fill" style={{ width: `${vibeScore}%` }} />
          </div>
          <div style={{ fontSize: "0.75rem", color: "var(--muted)", marginTop: 8 }}>
            {vibeScore >= 90 ? "🔥 uncanny — you're basically the same person rn"
              : vibeScore >= 80 ? "⚡ strong match — sharing this feeling deeply"
              : "💫 solid match — you'll vibe well together"}
          </div>
        </div>

        {/* CTA */}
        <button className="btn btn-primary btn-full match-pulse" onClick={startChat}
          style={{ padding: "0.9rem", fontSize: "0.95rem", marginBottom: "0.75rem" }}>
          start chatting anonymously →
        </button>
        <button className="btn btn-ghost btn-full" onClick={resetAll} style={{ fontSize: "0.83rem" }}>
          find different match
        </button>
      </div>
    </div>
  );

  // ─── Phase: CHATTING ───
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", maxHeight: "100vh" }}>
      {/* Chat header */}
      <div style={{
        padding: "1rem 1.25rem", background: "var(--surface)",
        borderBottom: "1px solid var(--border)",
        display: "flex", alignItems: "center", gap: 12, flexShrink: 0
      }}>
        <button onClick={resetAll} style={{ background: "none", border: "none", color: "var(--muted)", fontSize: "1.1rem", cursor: "pointer", padding: 4 }}>←</button>
        <div style={{
          width: 36, height: 36, borderRadius: "50%",
          background: "linear-gradient(135deg, var(--cyan), var(--lime))",
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1rem"
        }}>{matchedPerson?.emoji}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>{matchedPerson?.name}</div>
          <div style={{ fontSize: "0.7rem", color: "var(--muted)", display: "flex", alignItems: "center", gap: 5 }}>
            <span style={{ width: 5, height: 5, borderRadius: "50%", background: moodColor, display: "inline-block" }} />
            feeling {selectedMood} {moodEmoji} · anonymous chat
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span className="pill pill-lime" style={{ fontSize: "0.63rem" }}>🔒 anon</span>
        </div>
      </div>

      {/* System message */}
      <div style={{ textAlign: "center", padding: "1rem 1.5rem 0.5rem", flexShrink: 0 }}>
        <span style={{
          fontSize: "0.72rem", color: "var(--muted2)", background: "var(--surface2)",
          padding: "4px 12px", borderRadius: 99, border: "1px solid var(--border)"
        }}>
          you're chatting as <strong style={{ color: "var(--muted)" }}>{myAnon?.name}</strong> · no real names shared ever
        </span>
      </div>

      {/* AI tip strip */}
      <div style={{
        margin: "0.75rem 1.25rem 0", padding: "0.6rem 0.9rem",
        background: "rgba(139,92,246,0.06)", border: "1px solid rgba(139,92,246,0.15)",
        borderRadius: 12, display: "flex", gap: 8, alignItems: "center", flexShrink: 0
      }}>
        <span style={{ fontSize: "0.85rem" }}>✦</span>
        <p style={{ fontSize: "0.77rem", color: "#c4b5fd", lineHeight: 1.4 }}>{AI_SUGGESTIONS[selectedMood]}</p>
      </div>

      {/* Mini games */}
      <div style={{
        margin: "0.65rem 1.25rem 0", padding: "0.6rem 0.75rem",
        background: "var(--surface2)", border: "1px solid var(--border)",
        borderRadius: 12, flexShrink: 0
      }}>
        <div style={{ display: "flex", gap: 7, alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
          <span style={{ fontSize: "0.7rem", color: "var(--muted)", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em" }}>
            tiny game
          </span>
          <button className="btn btn-primary" onClick={() => sendMessage(selectedGame.prompt)}
            style={{ padding: "0.34rem 0.65rem", fontSize: "0.72rem", borderRadius: 99 }}>
            play
          </button>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {MINI_GAMES.map(game => (
            <button key={game.id} onClick={() => setSelectedGame(game)}
              className={selectedGame.id === game.id ? "btn btn-primary" : "btn btn-ghost"}
              style={{ padding: "0.3rem 0.58rem", fontSize: "0.7rem", borderRadius: 99 }}>
              {game.title}
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "1rem 1.25rem", display: "flex", flexDirection: "column", gap: "0.625rem" }}>
        {messages.length === 0 && (
          <div style={{ textAlign: "center", padding: "2rem", color: "var(--muted)", fontSize: "0.85rem" }}>
            <div style={{ fontSize: "2rem", marginBottom: 8 }}>🫂</div>
            <p>matched! say hi to <strong>{matchedPerson?.name}</strong></p>
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={msg.from === "me" ? "chat-bubble-mine fade-up" : "chat-bubble-theirs fade-up"}>
            {msg.text}
            <div style={{ fontSize: "0.65rem", color: "var(--muted2)", marginTop: 4, textAlign: msg.from === "me" ? "right" : "left" }}>
              {msg.from === "me" ? myAnon?.name : matchedPerson?.name} · {new Date(msg.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      {/* Input */}
      <div style={{
        padding: "0.875rem 1.25rem", background: "var(--surface)",
        borderTop: "1px solid var(--border)",
        display: "flex", gap: 8, flexShrink: 0
      }}>
        <input className="input-field" placeholder={`talk to ${matchedPerson?.name}...`}
          value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && sendMessage()}
          style={{ flex: 1, borderRadius: 99 }} />
        <button className="btn btn-primary" onClick={sendMessage} disabled={!input.trim()}
          style={{ borderRadius: 99, padding: "0.65rem 1.1rem", flexShrink: 0 }}>→</button>
      </div>
    </div>
  );
}
