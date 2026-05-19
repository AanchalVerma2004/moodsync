import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const navItems = [
  { path: "/feed", icon: "⚡", label: "Vibe Feed" },
  { path: "/post", icon: "✦", label: "Drop Mood" },
  { path: "/match", icon: "🫂", label: "Mood Match", badge: "NEW" },
  { path: "/safe-space", icon: "☂", label: "Safe Space", badge: "AI" },
  { path: "/my-moods", icon: "◈", label: "My Archive" },
  { path: "/profile", icon: "◉", label: "Profile" },
];

export default function Sidebar() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logoutUser(); navigate("/login"); };

  return (
    <div className="sidebar">
      {/* Logo */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: "2rem", padding: "0 0.25rem" }}>
        <div style={{
          width: 34, height: 34, borderRadius: 10,
          background: "var(--lime)", display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "1rem", flexShrink: 0, color: "#070710"
        }}>◈</div>
        <span className="logo-text">Mood<span className="accent">Sync</span></span>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
        {navItems.map((item) => (
          <NavLink key={item.path} to={item.path} className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}
            style={{ textDecoration: "none" }}>
            <span style={{ fontSize: "1rem", width: 20, textAlign: "center" }}>{item.icon}</span>
            <span style={{ flex: 1 }}>{item.label}</span>
            {item.badge && <span className="pill pill-lime" style={{ fontSize: "0.6rem", padding: "2px 7px" }}>{item.badge}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Divider */}
      <div style={{ height: 1, background: "var(--border)", margin: "1rem 0" }} />

      {/* User section */}
      {user && (
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0.5rem 0.5rem", marginBottom: "0.5rem" }}>
            <div style={{
              width: 32, height: 32, borderRadius: "50%",
              background: "linear-gradient(135deg, var(--purple), var(--pink))",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.95rem", flexShrink: 0
            }}>{user.avatar_emoji || "😊"}</div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: "0.83rem", fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {user.username}
              </div>
              <div style={{ fontSize: "0.67rem", color: "var(--muted)", display: "flex", alignItems: "center", gap: 4 }}>
                <span style={{ width: 5, height: 5, borderRadius: "50%", background: "var(--lime)", display: "inline-block" }} />
                online
              </div>
            </div>
          </div>
          <button className="btn btn-ghost btn-full" onClick={handleLogout} style={{ fontSize: "0.78rem" }}>
            ⎋ Sign out
          </button>
        </div>
      )}
    </div>
  );
}
