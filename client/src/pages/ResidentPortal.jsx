import { useEffect, useState } from "react";
import api from "../api";

export default function ResidentPortal() {
  const [bills, setBills] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [complaintText, setComplaintText] = useState("");
  const [bookingForm, setBookingForm] = useState({ facility: "clubhouse", date: "", slot: "" });
  const [msg, setMsg] = useState("");

  const refreshData = async () => {
    const [bRes, cRes, kRes] = await Promise.all([
      api.get("/bills/my"),
      api.get("/complaints/my"),
      api.get("/bookings/my"),
    ]);
    setBills(bRes.data);
    setComplaints(cRes.data);
    setBookings(kRes.data);
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get("/bills/my"),
      api.get("/complaints/my"),
      api.get("/bookings/my"),
    ])
      .then(([bRes, cRes, kRes]) => {
        if (!active) return;
        setBills(bRes.data);
        setComplaints(cRes.data);
        setBookings(kRes.data);
      })
      .catch((err) => {
        if (active) setMsg(err.response?.data?.message || "Failed to load data");
      });
    return () => {
      active = false;
    };
  }, []);

  const payBill = async (id) => {
    await api.patch(`/bills/${id}/pay`);
    await refreshData();
  };

  const raiseComplaint = async (e) => {
    e.preventDefault();
    await api.post("/complaints", { description: complaintText });
    setComplaintText("");
    await refreshData();
  };

  const bookFacility = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      await api.post("/bookings", bookingForm);
      setBookingForm({ facility: "clubhouse", date: "", slot: "" });
      setMsg("Booking requested");
      await refreshData();
    } catch (err) {
      setMsg(err.response?.data?.message || "Booking failed");
    }
  };

  return (
    <div style={{ maxWidth: 720, margin: "24px auto", display: "grid", gap: 20 }}>
      <h2>Resident Portal</h2>
      {msg && <p>{msg}</p>}

      <section>
        <h3>My Bills</h3>
        <ul>
          {bills.map((b) => (
            <li key={b._id}>
              {b.month} — ₹{b.amount} ({b.status}){" "}
              {b.status !== "paid" && <button onClick={() => payBill(b._id)}>Pay</button>}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3>Raise Complaint</h3>
        <form onSubmit={raiseComplaint} style={{ display: "flex", gap: 8 }}>
          <input
            placeholder="Describe issue"
            value={complaintText}
            onChange={(e) => setComplaintText(e.target.value)}
            required
          />
          <button type="submit">Submit</button>
        </form>
        <ul>{complaints.map((c) => <li key={c._id}>{c.description} ({c.status || "open"})</li>)}</ul>
      </section>

      <section>
        <h3>Book Facility</h3>
        <form onSubmit={bookFacility} style={{ display: "flex", gap: 8 }}>
          <select
            value={bookingForm.facility}
            onChange={(e) => setBookingForm({ ...bookingForm, facility: e.target.value })}
          >
            <option value="clubhouse">Clubhouse</option>
            <option value="gym">Gym</option>
          </select>
          <input
            type="date"
            value={bookingForm.date}
            onChange={(e) => setBookingForm({ ...bookingForm, date: e.target.value })}
            required
          />
          <input
            placeholder="Slot (e.g. 6PM-7PM)"
            value={bookingForm.slot}
            onChange={(e) => setBookingForm({ ...bookingForm, slot: e.target.value })}
            required
          />
          <button type="submit">Book</button>
        </form>
        <ul>{bookings.map((k) => <li key={k._id}>{k.facility} — {k.date} {k.slot} ({k.status || "pending"})</li>)}</ul>
      </section>
    </div>
  );
}