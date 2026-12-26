import { useEffect, useState } from "react";
import api from "./api";

export default function AdminPortal() {
  const [flats, setFlats] = useState([]);
  const [notices, setNotices] = useState([]);
  const [flatForm, setFlatForm] = useState({ flatNumber: "", block: "" });
  const [billForm, setBillForm] = useState({ user: "", amount: "", month: "" });
  const [noticeForm, setNoticeForm] = useState({ title: "", message: "" });
  const [status, setStatus] = useState("");

  const refreshData = async () => {
    const [fRes, nRes] = await Promise.all([api.get("/flats"), api.get("/notices")]);
    setFlats(fRes.data);
    setNotices(nRes.data);
  };

  useEffect(() => {
    let active = true;
    Promise.all([api.get("/flats"), api.get("/notices")])
      .then(([fRes, nRes]) => {
        if (!active) return;
        setFlats(fRes.data);
        setNotices(nRes.data);
      })
      .catch((err) => {
        if (active) setStatus(err.response?.data?.message || "Failed to load data");
      });
    return () => {
      active = false;
    };
  }, []);

  const addFlat = async (e) => {
    e.preventDefault();
    await api.post("/flats", flatForm);
    setFlatForm({ flatNumber: "", block: "" });
    setStatus("Flat added");
    await refreshData();
  };

  const generateBill = async (e) => {
    e.preventDefault();
    await api.post("/bills", { ...billForm, amount: Number(billForm.amount) });
    setBillForm({ user: "", amount: "", month: "" });
    setStatus("Bill generated");
  };

  const postNotice = async (e) => {
    e.preventDefault();
    await api.post("/notices", noticeForm);
    setNoticeForm({ title: "", message: "" });
    setStatus("Notice posted");
    await refreshData();
  };

  return (
    <div style={{ maxWidth: 720, margin: "24px auto", display: "grid", gap: 20 }}>
      <h2>Admin Portal</h2>
      {status && <p style={{ color: "green" }}>{status}</p>}

      <form onSubmit={addFlat} style={{ display: "flex", gap: 8 }}>
        <input
          placeholder="Flat number (e.g. A-101)"
          value={flatForm.flatNumber}
          onChange={(e) => setFlatForm({ ...flatForm, flatNumber: e.target.value })}
          required
        />
        <input
          placeholder="Block"
          value={flatForm.block}
          onChange={(e) => setFlatForm({ ...flatForm, block: e.target.value })}
        />
        <button type="submit">Add Flat</button>
      </form>

      <form onSubmit={generateBill} style={{ display: "flex", gap: 8 }}>
        <input
          placeholder="Resident User ID"
          value={billForm.user}
          onChange={(e) => setBillForm({ ...billForm, user: e.target.value })}
          required
        />
        <input
          type="number"
          placeholder="Amount (₹)"
          value={billForm.amount}
          onChange={(e) => setBillForm({ ...billForm, amount: e.target.value })}
          required
        />
        <input
          placeholder="Month (e.g. Dec 2026)"
          value={billForm.month}
          onChange={(e) => setBillForm({ ...billForm, month: e.target.value })}
          required
        />
        <button type="submit">Generate Bill</button>
      </form>

      <form onSubmit={postNotice} style={{ display: "grid", gap: 8 }}>
        <input
          placeholder="Notice title"
          value={noticeForm.title}
          onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
          required
        />
        <textarea
          placeholder="Notice message"
          value={noticeForm.message}
          onChange={(e) => setNoticeForm({ ...noticeForm, message: e.target.value })}
          required
        />
        <button type="submit">Post Notice</button>
      </form>

      <div>
        <h3>Flats ({flats.length})</h3>
        <ul>{flats.map((f) => <li key={f._id}>{f.flatNumber} {f.block}</li>)}</ul>
      </div>

      <div>
        <h3>Notices ({notices.length})</h3>
        <ul>{notices.map((n) => <li key={n._id}><strong>{n.title}:</strong> {n.message}</li>)}</ul>
      </div>
    </div>
  );
}