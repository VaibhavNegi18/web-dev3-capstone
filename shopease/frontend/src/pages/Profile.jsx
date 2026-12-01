import { useState } from 'react';
import api, { errMsg } from '../api.js';
import { useAuth } from '../context.jsx';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user.name, address: user.address || '', password: '' });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setMsg(''); setError('');
    try {
      const body = { name: form.name, address: form.address };
      if (form.password) body.password = form.password;
      const { data } = await api.put('/users/profile', body);
      updateUser(data.data);
      setForm({ ...form, password: '' });
      setMsg('Profile updated');
    } catch (err) { setError(errMsg(err)); }
  };

  return (
    <form className="card form" onSubmit={submit}>
      <h2>My Profile</h2>
      <p className="muted">{user.email} · {user.role}</p>
      {msg && <p className="success">{msg}</p>}
      {error && <p className="error">{error}</p>}
      <input placeholder="Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <input placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
      <input type="password" placeholder="New password (optional)" minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
      <button className="btn">Save changes</button>
    </form>
  );
}
