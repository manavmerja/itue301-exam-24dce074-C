import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL;

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [message, setMessage] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      if (isRegister) {
        const res = await fetch(`${API}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        });
        const data = await res.json();
        if (!res.ok) return setMessage((data.errors || [data.message]).join(', '));
        setMessage('Registered! Now log in.');
        setIsRegister(false);
        return;
      }

      const res = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email, password: form.password }),
      });
      const data = await res.json();
      if (!res.ok) return setMessage(data.message);
      login(data.user, data.token);
      navigate(data.user.role === 'doctor' ? '/doctor' : '/my-appointments');
    } catch {
      setMessage('Server not reachable');
    }
  };

  return (
    <div className="page"><div className="panel">
      <h2>{isRegister ? 'Patient Registration' : 'Welcome back'}</h2>
      <p className="subtitle">{isRegister ? 'Create your MediSlot account' : 'Log in to book and track appointments'}</p>
      <form onSubmit={handleSubmit} className="form">
        {isRegister && (
          <>
            <input name="name" placeholder="Name" value={form.name} onChange={handleChange} required />
            <input name="phone" placeholder="Phone (10 digits)" value={form.phone} onChange={handleChange} />
          </>
        )}
        <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required />
        <input name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} required />
        <button type="submit">{isRegister ? 'Register' : 'Login'}</button>
      </form>
      {message && <p className="msg">{message}</p>}
      <button className="link-btn" onClick={() => setIsRegister(!isRegister)}>
        {isRegister ? 'Already have an account? Login' : 'New patient? Register'}
      </button>
    </div></div>
  );
}
