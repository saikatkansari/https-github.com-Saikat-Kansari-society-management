import { useEffect, useState } from "react";
import api from "../api";

export default function SecurityPortal({ socket }) {
  const [form, setForm] = useState({ name: "", phone: "", host: "", purpose: "" });
  const [lastDecision, setLastDecision] = useState(null);
  const [logged, setLogged] = useState([]);

  useEffect(() => {
    if (!socket) return;
    const onDecision = (visitor) => {
      setLastDecision(visitor);
      setLogged((prev) => prev.map((v) => (v._id === visitor._id ? visitor : v)));
    };
    socket.on("visitor:decision", onDecision);
    return () => socket.off("visitor:decision", onDecision);
  }, [socket]);

  const sendRequest = async (e) => {
    e.preventDefault();
    const { data } = await api.post("/visitors", form);
    setLogged((prev) => [data, ...prev]);
    setForm({ name: "", phone: "", host: "", purpose: "" });
  };

  const markExit = async (id) => {
    const { data } = await api.patch(`/visitors/${id}/exit`);
    setLogged((prev) => prev.map((v) => (v._id === data._id ? data : v)));
  };

  return (
    <div style={{ maxWidth: 680, margin: "24px auto", display: "grid", gap: 16 }}>
      <h2>Security Gate Portal</h2>

      {lastDecision && (
        <div style={{ padding: 12, borderRadius: 6, background: lastDecision.status === "approved" ? "#dcfce7" : "#fee2e2", color: "#111" }}>
          <strong>{lastDecision.name}</strong> was <strong>{lastDecision.status}</strong> by resident.
        </div>
      )}

      <form onSubmit={sendRequest} style={{ display: "grid", gap: 8 }}>
        <input placeholder="Visitor name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <input placeholder="Resident User ID (host)" value={form.host} onChange={(e) => setForm({ ...form, host: e.target.value })} required />
        <input placeholder="Purpose" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} />
        <button type="submit">Log Visitor & Send Approval Request</button>
      </form>

      <ul>
        {logged.map((v) => (
          <li key={v._id} style={{ marginBottom: 8 }}>
            {v.name} — <strong>{v.status}</strong>{" "}
            {!v.exitTime && <button onClick={() => markExit(v._id)}>Mark Exit</button>}
          </li>
        ))}
      </ul>
    </div>
  );
}