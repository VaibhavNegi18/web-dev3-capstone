import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import { useAuth } from '../context.jsx';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', address: '' });
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/users/register', form);
      login(data.data);
      navigate('/');
    } catch (err) { setError(errMsg(err)); }
  };

  return (
    <form className="card form" onSubmit={submit}>
      <h2>Register</h2>
      {error && <p className="error">{error}</p>}
      <input placeholder="Full name" required value={form.name} onChange={set('name')} />
      <input type="email" placeholder="Email" required value={form.email} onChange={set('email')} />
      <input type="password" placeholder="Password (min 6 chars)" minLength={6} required value={form.password} onChange={set('password')} />
      <input placeholder="Address" value={form.address} onChange={set('address')} />
      <button className="btn">Create account</button>
      <p>Already registered? <Link to="/login">Login</Link></p>
    </form>
  );
}
