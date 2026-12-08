import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL;
const SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');
  const [result, setResult] = useState(null); // { ok, text }

  useEffect(() => {
    fetch(`${API}/doctors`)
      .then((r) => r.json())
      .then((data) => setDoctors(data.doctors || []))
      .catch(() => setResult({ ok: false, text: 'Could not load doctors' }));
  }, []);

  // Derived during render (NOT a separate state): recalculates whenever doctor or visit type changes
  const selected = doctors.find((d) => d._id === doctorId);
  const payableFee = selected
    ? visitType === 'video'
      ? Math.round(selected.consultationFee * 0.8)
      : selected.consultationFee
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setResult(null);
    try {
      const res = await fetch(`${API}/appointments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ doctorId, date, timeSlot, visitType }),
      });
      const data = await res.json();
      if (res.ok) setResult({ ok: true, text: `Booked! Your appointment number: ${data.appointment.appointmentNo}` });
      else setResult({ ok: false, text: data.message });
    } catch {
      setResult({ ok: false, text: 'Server not reachable' });
    }
  };

  return (
    <div className="page">
      <div className="panel">
      <h2>Book Appointment</h2>
      <p className="subtitle">Choose a doctor, date and time slot</p>
      <form onSubmit={handleSubmit} className="form">
        <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} required>
          <option value="">Select doctor</option>
          {doctors.map((d) => (
            <option key={d._id} value={d._id} disabled={!d.isAvailable}>
              {d.name} - {d.specialization} (₹{d.consultationFee}){!d.isAvailable ? ' - unavailable' : ''}
            </option>
          ))}
        </select>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}>
          {SLOTS.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select value={visitType} onChange={(e) => setVisitType(e.target.value)}>
          <option value="in-person">in-person</option>
          <option value="video">video</option>
        </select>
        <div className="fee-box"><span>Payable fee:</span><strong>₹{payableFee}</strong></div>
        <button type="submit">Book</button>
      </form>
      {result && <p className={result.ok ? 'msg ok' : 'msg err'}>{result.text}</p>}
      </div>
    </div>
  );
}
