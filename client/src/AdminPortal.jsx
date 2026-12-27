import { useEffect, useState } from "react";
import VisitorsTab from "./VisitorsTab";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function AdminPortal({ socket }) {
  const [flats, setFlats] = useState([]);
  const [residents, setResidents] = useState([]);
  const [bills, setBills] = useState([]);

  const [flatNumber, setFlatNumber] = useState("");
  const [block, setBlock] = useState("");

  const [residentId, setResidentId] = useState("");
  const [amount, setAmount] = useState("");
  const [month, setMonth] = useState("");

  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const getHeaders = () => {
    const token = localStorage.getItem("token");
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  useEffect(() => {
    let ignore = false;
    const headers = getHeaders();

    Promise.all([
      fetch(`${API_BASE}/flats`, { headers }).then((r) => (r.ok ? r.json() : [])),
      fetch(`${API_BASE}/users?role=resident`, { headers }).then((r) =>
        r.ok ? r.json() : []
      ),
      fetch(`${API_BASE}/bills`, { headers }).then((r) => (r.ok ? r.json() : [])),
    ])
      .then(([flatsData, residentsData, billsData]) => {
        if (ignore) return;
        setFlats(Array.isArray(flatsData) ? flatsData : []);
        setResidents(Array.isArray(residentsData) ? residentsData : []);
        setBills(Array.isArray(billsData) ? billsData : []);
      })
      .catch(() => {
        if (!ignore) setStatusMsg("Failed to load admin data");
      });

    return () => {
      ignore = true;
    };
  }, []);

  async function handleAddFlat(e) {
    e.preventDefault();
    setStatusMsg("");
    try {
      const res = await fetch(`${API_BASE}/flats`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ flatNumber, block }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to add flat");
      setFlats((prev) => [data, ...prev]);
      setFlatNumber("");
      setBlock("");
      setStatusMsg("Flat added");
    } catch (err) {
      setStatusMsg(err.message);
    }
  }

  async function handleAddBill(e) {
    e.preventDefault();
    setStatusMsg("");
    try {
      const res = await fetch(`${API_BASE}/bills`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          resident: residentId,
          amount: Number(amount),
          month,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to create bill");
      setBills((prev) => [data, ...prev]);
      setResidentId("");
      setAmount("");
      setMonth("");
      setStatusMsg("Bill created");
    } catch (err) {
      setStatusMsg(err.message);
    }
  }

  async function handleAddNotice(e) {
    e.preventDefault();
    setStatusMsg("");
    try {
      const res = await fetch(`${API_BASE}/notices`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ title, message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to post notice");
      setTitle("");
      setMessage("");
      setStatusMsg("Notice posted");
    } catch (err) {
      setStatusMsg(err.message);
    }
  }

  return (
    <div style={{ padding: 20 }}>
      <h1>Admin Portal</h1>
      {statusMsg && <p>{statusMsg}</p>}

      <section style={{ marginBottom: 24 }}>
        <h2>Add Flat ({flats.length})</h2>
        <form onSubmit={handleAddFlat} style={{ display: "flex", gap: 8 }}>
          <input
            required
            placeholder="Flat number (e.g. A-101)"
            value={flatNumber}
            onChange={(e) => setFlatNumber(e.target.value)}
          />
          <input
            required
            placeholder="Block (e.g. A)"
            value={block}
            onChange={(e) => setBlock(e.target.value)}
          />
          <button type="submit">Add Flat</button>
        </form>
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>Create Bill ({bills.length})</h2>
        <form onSubmit={handleAddBill} style={{ display: "flex", gap: 8 }}>
          <select
            required
            value={residentId}
            onChange={(e) => setResidentId(e.target.value)}
          >
            <option value="">Select resident</option>
            {residents.map((r) => (
              <option key={r._id} value={r._id}>
                {r.name || r.email}
              </option>
            ))}
          </select>
          <input
            required
            type="number"
            placeholder="Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <input
            required
            placeholder="Month (e.g. Dec 2026)"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          />
          <button type="submit">Create Bill</button>
        </form>
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>Post Notice</h2>
        <form onSubmit={handleAddNotice} style={{ display: "flex", gap: 8 }}>
          <input
            required
            placeholder="Notice title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <input
            required
            placeholder="Notice message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <button type="submit">Post Notice</button>
        </form>
      </section>

      <VisitorsTab socket={socket} />
    </div>
  );
}