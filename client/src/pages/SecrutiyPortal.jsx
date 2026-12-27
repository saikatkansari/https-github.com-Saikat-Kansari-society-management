import { useEffect, useState } from "react";
import api from "../api";
import VisitorsTab from "../VisitorsTab";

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
    const { data } = await api.post("/visitors", {
      ...form,
      flatNumber: form.host,
    });
    setLogged((prev) => [data, ...prev]);
    setForm({ name: "", phone: "", host: "", purpose: "" });
  };

  const markExit = async (id) => {
    const { data } = await api.patch(`/visitors/${id}/exit`);
    setLogged((prev) => prev.map((v) => (v._id === data._id ? data : v)));
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Security Portal</h1>

      {lastDecision && (
        <p>
          Latest update: {lastDecision.name} — {lastDecision.status}
        </p>
      )}

      <form
        onSubmit={sendRequest}
        style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}
      >
        <input
          required
          placeholder="Visitor name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <input
          required
          placeholder="Phone"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
        <input
          required
          placeholder="Host / Flat"
          value={form.host}
          onChange={(e) => setForm({ ...form, host: e.target.value })}
        />
        <input
          placeholder="Purpose"
          value={form.purpose}
          onChange={(e) => setForm({ ...form, purpose: e.target.value })}
        />
        <button type="submit">Send Request</button>
      </form>

      {logged.length > 0 && (
        <ul style={{ marginBottom: 20 }}>
          {logged.map((v) => (
            <li key={v._id}>
              {v.name} ({v.status}){" "}
              {v.status === "Inside" && (
                <button type="button" onClick={() => markExit(v._id)}>
                  Mark Exited
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      <VisitorsTab socket={socket} />
    </div>
  );
}