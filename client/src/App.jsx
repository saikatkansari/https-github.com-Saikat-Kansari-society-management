import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import api from "./api";
import AdminPortal from "./AdminPortal";
import SecurityPortal from "./pages/SecrutiyPortal";
import ResidentPortal from "./pages/ResidentPortal";

const ROLE_HOME = {
  admin: "/admin",
  guard: "/security",
  resident: "/resident",
};

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const { data } = await api.post("/auth/login", { email, password });
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      onLogin(data.user);
      await navigate(ROLE_HOME[data.user.role] || "/");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 340, margin: "60px auto", display: "grid", gap: 10 }}>
      <h2>Society Management Login</h2>
      <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      {error && <p style={{ color: "crimson" }}>{error}</p>}
      <button type="submit">Sign In</button>
    </form>
  );
}

function Protected({ user, role, children }) {
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={ROLE_HOME[user.role] || "/login"} replace />;
  return children;
}

function VisitorPopup({ visitor, onClose }) {
  if (!visitor) return null;

  const respond = async (status) => {
    await api.patch(`/visitors/${visitor._id}/decision`, { status });
    onClose();
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "grid", placeItems: "center" }}>
      <div style={{ background: "#fff", color: "#111", padding: 24, borderRadius: 8, width: 320 }}>
        <h3>Visitor at the Gate</h3>
        <p><strong>{visitor.name || "Guest"}</strong> is waiting for approval.</p>
        <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
          <button onClick={() => respond("approved")}>Approve</button>
          <button onClick={() => respond("rejected")}>Reject</button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user") || "null"));
  const [socket, setSocket] = useState(null);
  const [incomingVisitor, setIncomingVisitor] = useState(null);

  useEffect(() => {
    if (!user) return;
    const s = io("http://localhost:5000", { withCredentials: true });
    s.on("connect", () => {
      setSocket(s);
      s.emit("join", { userId: user.id, role: user.role });
    });

    if (user.role === "resident") {
      s.on("visitor:request", (visitor) => setIncomingVisitor(visitor));
    }

    return () => {
      s.disconnect();
      setSocket(null);
    };
  }, [user]);

  const logout = () => {
    localStorage.clear();
    setUser(null);
  };

  return (
    <BrowserRouter>
      {user && (
        <header style={{ display: "flex", justifyContent: "space-between", padding: 12, borderBottom: "1px solid #ddd" }}>
          <span>{user.name} ({user.role})</span>
          <button onClick={logout}>Logout</button>
        </header>
      )}
      <Routes>
        <Route path="/login" element={<Login onLogin={setUser} />} />
        <Route path="/admin" element={<Protected user={user} role="admin"><AdminPortal /></Protected>} />
        <Route path="/security" element={<Protected user={user} role="guard"><SecurityPortal socket={socket} /></Protected>} />
        <Route path="/resident" element={<Protected user={user} role="resident"><ResidentPortal /></Protected>} />
        <Route path="*" element={<Navigate to={user ? ROLE_HOME[user.role] : "/login"} replace />} />
      </Routes>
      <VisitorPopup visitor={incomingVisitor} onClose={() => setIncomingVisitor(null)} />
    </BrowserRouter>
  );
}