import { useEffect, useState } from "react";
import api from "../api";

function getStoredFlatNumber() {
  try {
    const saved = JSON.parse(localStorage.getItem("user") || "{}");
    return saved.flatNumber || saved.flat || "";
  } catch {
    return "";
  }
}

export default function ResidentPortal({ socket }) {
  const [bills, setBills] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [visitors, setVisitors] = useState([]);
  const [residentFlatNumber, setResidentFlatNumber] = useState(
    getStoredFlatNumber
  );
  const [complaintText, setComplaintText] = useState("");
  const [bookingForm, setBookingForm] = useState({
    facility: "clubhouse",
    date: "",
    slot: "",
  });
  const [msg, setMsg] = useState("");

  const fetchVisitorsForFlat = async (flat) => {
    const trimmed = flat.trim();
    if (!trimmed) return [];
    const { data } = await api.get(
      `/visitors?flatNumber=${encodeURIComponent(trimmed)}`
    );
    return Array.isArray(data) ? data : [];
  };

  const refreshData = async () => {
    const [bRes, cRes, kRes, vList] = await Promise.all([
      api.get("/bills/my"),
      api.get("/complaints/my"),
      api.get("/bookings/my"),
      fetchVisitorsForFlat(residentFlatNumber),
    ]);
    setBills(bRes.data);
    setComplaints(cRes.data);
    setBookings(kRes.data);
    setVisitors(vList);
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get("/bills/my"),
      api.get("/complaints/my"),
      api.get("/bookings/my"),
      residentFlatNumber.trim()
        ? api
            .get(
              `/visitors?flatNumber=${encodeURIComponent(
                residentFlatNumber.trim()
              )}`
            )
            .then((r) => (Array.isArray(r.data) ? r.data : []))
        : Promise.resolve([]),
    ])
      .then(([bRes, cRes, kRes, vList]) => {
        if (!active) return;
        setBills(bRes.data);
        setComplaints(cRes.data);
        setBookings(kRes.data);
        setVisitors(vList);
      })
      .catch((err) => {
        if (active) {
          setMsg(err.response?.data?.message || "Failed to load resident data");
        }
      });

    return () => {
      active = false;
    };
  }, [residentFlatNumber]);

  useEffect(() => {
    if (!socket) return;
    const flat = residentFlatNumber.trim().toLowerCase();
    if (!flat) return;

    const onCreated = (visitor) => {
      if ((visitor.flatNumber || "").trim().toLowerCase() !== flat) return;
      setVisitors((prev) =>
        prev.some((v) => v._id === visitor._id) ? prev : [visitor, ...prev]
      );
    };

    const onUpdated = (visitor) => {
      if ((visitor.flatNumber || "").trim().toLowerCase() !== flat) return;
      setVisitors((prev) =>
        prev.map((v) => (v._id === visitor._id ? visitor : v))
      );
    };

    socket.on("visitor:created", onCreated);
    socket.on("visitor:updated", onUpdated);
    return () => {
      socket.off("visitor:created", onCreated);
      socket.off("visitor:updated", onUpdated);
    };
  }, [socket, residentFlatNumber]);

  const submitComplaint = async (e) => {
    e.preventDefault();
    setMsg("");
    await api.post("/complaints", { text: complaintText });
    setComplaintText("");
    setMsg("Complaint submitted");
    await refreshData();
  };

  const submitBooking = async (e) => {
    e.preventDefault();
    setMsg("");
    await api.post("/bookings", bookingForm);
    setBookingForm({ facility: "clubhouse", date: "", slot: "" });
    setMsg("Booking requested");
    await refreshData();
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Resident Portal</h1>
      {msg && <p>{msg}</p>}

      <section style={{ marginBottom: 24 }}>
        <h2>My Bills ({bills.length})</h2>
        <ul>
          {bills.map((b) => (
            <li key={b._id}>
              {b.month || "Bill"} — ₹{b.amount} ({b.status || "Pending"})
            </li>
          ))}
        </ul>
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>My Complaints ({complaints.length})</h2>
        <form onSubmit={submitComplaint} style={{ marginBottom: 8 }}>
          <input
            required
            placeholder="Describe your complaint"
            value={complaintText}
            onChange={(e) => setComplaintText(e.target.value)}
          />
          <button type="submit">Submit</button>
        </form>
        <ul>
          {complaints.map((c) => (
            <li key={c._id}>
              {c.text || c.description} ({c.status || "Open"})
            </li>
          ))}
        </ul>
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>My Bookings ({bookings.length})</h2>
        <form
          onSubmit={submitBooking}
          style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}
        >
          <select
            value={bookingForm.facility}
            onChange={(e) =>
              setBookingForm({ ...bookingForm, facility: e.target.value })
            }
          >
            <option value="clubhouse">Clubhouse</option>
            <option value="gym">Gym</option>
            <option value="hall">Community Hall</option>
          </select>
          <input
            required
            type="date"
            value={bookingForm.date}
            onChange={(e) =>
              setBookingForm({ ...bookingForm, date: e.target.value })
            }
          />
          <input
            required
            placeholder="Slot (e.g. 6 PM - 8 PM)"
            value={bookingForm.slot}
            onChange={(e) =>
              setBookingForm({ ...bookingForm, slot: e.target.value })
            }
          />
          <button type="submit">Book</button>
        </form>
        <ul>
          {bookings.map((k) => (
            <li key={k._id}>
              {k.facility} — {k.date} ({k.slot})
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>My Flat Visitors (Read-Only)</h2>
        <div style={{ marginBottom: 12 }}>
          <input
            placeholder="Enter flat number (e.g. B-204)"
            value={residentFlatNumber}
            onChange={(e) => setResidentFlatNumber(e.target.value)}
          />
        </div>

        {!residentFlatNumber.trim() ? (
          <p>Enter your flat number to view visitor history.</p>
        ) : visitors.length === 0 ? (
          <p>No visitors logged for {residentFlatNumber}.</p>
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
                <th>Purpose</th>
                <th>Entry Time</th>
                <th>Exit Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {visitors.map((v) => (
                <tr key={v._id}>
                  <td>{v.name}</td>
                  <td>{v.phone}</td>
                  <td>{v.purpose}</td>
                  <td>{new Date(v.createdAt).toLocaleString()}</td>
                  <td>
                    {v.exitTime ? new Date(v.exitTime).toLocaleString() : "—"}
                  </td>
                  <td>{v.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}