// colour-map object: status -> pill colour
const STATUS_COLORS = {
  booked: '#2563eb',
  'checked-in': '#0d9488',
  'in-consultation': '#ea580c',
  completed: '#16a34a',
  cancelled: '#6b7280',
};

// ISO date -> DD/MM/YYYY (uses UTC because dates are stored at midnight UTC)
function formatDate(iso) {
  const d = new Date(iso);
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getUTCFullYear()}`;
}

// Presentational: only receives props, never calls the API
export default function AppointmentCard({ appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel }) {
  return (
    <div className="card" style={{ '--status': STATUS_COLORS[status] }}>
      <div className="card-head">
        <strong>{appointmentNo}</strong>
        <span className="pill" style={{ background: STATUS_COLORS[status] }}>
          {status}
        </span>
        {visitType === 'video' && <span className="video-tag">VIDEO</span>}
      </div>
      <div className="card-grid">
        <div><span>Doctor</span>{doctorName}</div>
        <div><span>Date</span>{formatDate(date)}</div>
        <div><span>Time slot</span>{timeSlot}</div>
        <div><span>Visit type</span>{visitType}</div>
      </div>
      <div className="card-foot">
        <div className="card-fee">₹{fee}</div>
        {status === 'booked' && (
          <button className="btn-cancel" onClick={() => onCancel(appointmentNo)}>
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}
