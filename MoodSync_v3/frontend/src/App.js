import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ToastProvider } from "./components/Toast";
import Sidebar from "./components/Sidebar";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import FeedPage from "./pages/FeedPage";
import PostMoodPage from "./pages/PostMoodPage";
import MyMoodsPage from "./pages/MyMoodsPage";
import ProfilePage from "./pages/ProfilePage";
import MoodMatchPage from "./pages/MoodMatchPage";
import SafeSpacePage from "./pages/SafeSpacePage";

function ProtectedLayout() {
  const { user, loading } = useAuth();

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", flexDirection: "column", gap: "1rem" }}>
      <div style={{ width: 44, height: 44, borderRadius: 14, background: "var(--lime)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.3rem", color: "#070710", animation: "pulse 1.5s ease-in-out infinite" }}>◈</div>
      <span style={{ color: "var(--muted)", fontSize: "0.83rem", fontWeight: 600 }}>loading vibes...</span>
    </div>
  );

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-content">
        <Routes>
          <Route path="/feed" element={<FeedPage />} />
          <Route path="/post" element={<PostMoodPage />} />
          <Route path="/match" element={<MoodMatchPage />} />
          <Route path="/safe-space" element={<SafeSpacePage />} />
          <Route path="/my-moods" element={<MyMoodsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="*" element={<Navigate to="/feed" replace />} />
        </Routes>
      </div>
    </div>
  );
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/feed" replace /> : children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ToastProvider />
        <Routes>
          <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/signup" element={<PublicRoute><SignupPage /></PublicRoute>} />
          <Route path="/*" element={<ProtectedLayout />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
