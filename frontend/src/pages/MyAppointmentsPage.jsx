import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';

const API = import.meta.env.VITE_API_URL;

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${API}/appointments/my`, { headers: { Authorization: `Bearer ${token}` } });
        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }
        if (!res.ok) throw new Error('failed');
        const data = await res.json();
        setAppointments(data.appointments);
      } catch {
        setError('Unable to load your appointments. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleCancel = async (appointmentNo) => {
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    try {
      const res = await fetch(`${API}/appointments/${target._id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) return alert(data.message);
      // update just this appointment from the response (no re-fetch)
      setAppointments((prev) => prev.map((a) => (a._id === data.appointment._id ? data.appointment : a)));
    } catch {
      alert('Server not reachable');
    }
  };

  // Filters work on the already-fetched array; no new API request
  const visible = appointments.filter(
    (a) => (statusFilter === 'All' || a.status === statusFilter) && (typeFilter === 'All' || a.visitType === typeFilter)
  );

  if (loading) return <div className="page loading"><div className="spinner" />Loading your appointments…</div>;
  if (error) return <div className="page"><div className="msg err">{error}</div></div>;

  return (
    <div className="page">
      <h2>My Appointments</h2>
      <p className="subtitle">Track and manage your visits</p>
      <div className="filters">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          {['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          {['All', 'in-person', 'video'].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>
      {visible.length === 0 && <p className="empty">No appointments found.</p>}
      {visible.map((a) => (
        <AppointmentCard
          key={a._id}
          appointmentNo={a.appointmentNo}
          doctorName={a.doctorId?.name}
          date={a.date}
          timeSlot={a.timeSlot}
          visitType={a.visitType}
          status={a.status}
          fee={a.fee}
          onCancel={handleCancel}
        />
      ))}
    </div>
  );
}
