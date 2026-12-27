import { useEffect, useState } from "react";
import api from "./api";

export default function VisitorsTab({ socket }) {
  const [visitors, setVisitors] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [form, setForm] = useState({
    name: "",
    phone: "",
    flatNumber: "",
    purpose: "Guest",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    const query =
      statusFilter === "All" ? "" : `?status=${encodeURIComponent(statusFilter)}`;

    api
      .get(`/visitors${query}`)
      .then(({ data }) => {
        if (!ignore) {
          setVisitors(Array.isArray(data) ? data : []);
          setError("");
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(
            err.response?.data?.message || err.message || "Failed to load visitors"
          );
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [statusFilter]);

  useEffect(() => {
    if (!socket) return;

    const onCreated = (visitor) => {
      setVisitors((prev) => {
        if (prev.some((v) => v._id === visitor._id)) return prev;
        if (statusFilter !== "All" && visitor.status !== statusFilter) return prev;
        return [visitor, ...prev];
      });
    };

    const onUpdated = (visitor) => {
      setVisitors((prev) => {
        const next = prev.map((v) => (v._id === visitor._id ? visitor : v));
        if (statusFilter === "All") return next;
        return next.filter((v) => v.status === statusFilter);
      });
    };

    socket.on("visitor:created", onCreated);
    socket.on("visitor:updated", onUpdated);
    return () => {
      socket.off("visitor:created", onCreated);
      socket.off("visitor:updated", onUpdated);
    };
  }, [socket, statusFilter]);

  function handleFilterChange(nextStatus) {
    if (nextStatus === statusFilter) return;
    setLoading(true);
    setError("");
    setStatusFilter(nextStatus);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      const { data: created } = await api.post("/visitors", form);
      setVisitors((prev) =>
        prev.some((v) => v._id === created._id) ? prev : [created, ...prev]
      );
      setForm({ name: "", phone: "", flatNumber: "", purpose: "Guest" });
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Failed to add visitor"
      );
    }
  }

  async function handleExit(id) {
    setError("");
    try {
      const { data: updated } = await api.patch(`/visitors/${id}/exit`);
      setVisitors((prev) => prev.map((v) => (v._id === id ? updated : v)));
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Failed to update exit"
      );
    }
  }

  return (
    <div>
      <h2>Visitors</h2>

      {error && <p style={{ color: "crimson" }}>{error}</p>}

      <form
        onSubmit={handleSubmit}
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
          placeholder="Flat (e.g. B-204)"
          value={form.flatNumber}
          onChange={(e) => setForm({ ...form, flatNumber: e.target.value })}
        />
        <input
          placeholder="Purpose"
          value={form.purpose}
          onChange={(e) => setForm({ ...form, purpose: e.target.value })}
        />
        <button type="submit">Log Entry</button>
      </form>

      <div style={{ marginBottom: 12 }}>
        {["All", "Inside", "Exited"].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => handleFilterChange(status)}
            style={{
              fontWeight: statusFilter === status ? "bold" : "normal",
              marginRight: 8,
            }}
          >
            {status}
          </button>
        ))}
      </div>

      {loading ? (
        <p>Loading visitors...</p>
      ) : visitors.length === 0 ? (
        <p>No visitors found.</p>
      ) : (
        <table
          border="1"
          cellPadding="8"
          style={{ width: "100%", borderCollapse: "collapse" }}
        >
          <thead>
            <tr>
              <th>Name</th>
              <th>Phone</th>
              <th>Flat</th>
              <th>Purpose</th>
              <th>Entry Time</th>
              <th>Exit Time</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {visitors.map((v) => (
              <tr key={v._id}>
                <td>{v.name}</td>
                <td>{v.phone}</td>
                <td>{v.flatNumber}</td>
                <td>{v.purpose}</td>
                <td>{new Date(v.createdAt).toLocaleString()}</td>
                <td>{v.exitTime ? new Date(v.exitTime).toLocaleString() : "—"}</td>
                <td>{v.status}</td>
                <td>
                  {v.status === "Inside" ? (
                    <button type="button" onClick={() => handleExit(v._id)}>
                      Mark Exited
                    </button>
                  ) : (
                    "Completed"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}