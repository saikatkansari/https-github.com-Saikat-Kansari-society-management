import { useEffect, useMemo, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import api from "./api";
import AdminPortal from "./AdminPortal";
import SecurityPortal from "./pages/SecrutiyPortal";
import ResidentPortal from "./pages/ResidentPortal";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const SOCKET_URL = API_URL.replace(/\/api\/?$/, "");

const ROLE_HOME = {
  admin: "/admin",
  guard: "/security",
  resident: "/resident",
};

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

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
      navigate(ROLE_HOME[data.user.role] || "/");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Society Login</h1>
      {error && <p style={{ color: "crimson" }}>{error}</p>}
      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: 8, maxWidth: 320 }}
      >
        <input
          required
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          required
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit">Login</button>
      </form>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(getStoredUser);

  const socket = useMemo(() => {
    if (!user) return null;
    return io(SOCKET_URL, {
      auth: { token: localStorage.getItem("token") || "" },
    });
  }, [user]);

  useEffect(() => {
    if (!socket) return;
    return () => {
      socket.disconnect();
    };
  }, [socket]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <BrowserRouter>
      {user && (
        <div style={{ padding: "8px 20px", borderBottom: "1px solid #ddd" }}>
          <span>
            {user.name || user.email} ({user.role}){" "}
          </span>
          <button type="button" onClick={handleLogout}>
            Logout
          </button>
        </div>
      )}

      <Routes>
        <Route path="/login" element={<Login onLogin={setUser} />} />
        <Route
          path="/admin"
          element={
            user?.role === "admin" ? (
              <AdminPortal socket={socket} />
            ) : (
              <Navigate to={ROLE_HOME[user?.role] || "/login"} replace />
            )
          }
        />
        <Route
          path="/security"
          element={
            user?.role === "guard" ? (
              <SecurityPortal socket={socket} />
            ) : (
              <Navigate to={ROLE_HOME[user?.role] || "/login"} replace />
            )
          }
        />
        <Route
          path="/resident"
          element={
            user?.role === "resident" ? (
              <ResidentPortal socket={socket} />
            ) : (
              <Navigate to={ROLE_HOME[user?.role] || "/login"} replace />
            )
          }
        />
        <Route
          path="*"
          element={<Navigate to={ROLE_HOME[user?.role] || "/login"} replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}