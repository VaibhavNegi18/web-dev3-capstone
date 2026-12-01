import { useEffect, useState } from 'react';
import api, { errMsg } from '../api.js';

const empty = { name: '', description: '', price: '', category: 'General', stock: '' };
const STATUSES = ['Pending', 'Shipped', 'Delivered', 'Cancelled'];

export default function Admin() {
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');

  const guard = async (fn) => { try { setError(''); await fn(); } catch (e) { setError(errMsg(e)); } };

  const load = () => guard(async () => {
    const [s, p, o, u] = await Promise.all([
      api.get('/admin/stats'), api.get('/products', { params: { limit: 100 } }),
      api.get('/admin/orders'), api.get('/admin/users'),
    ]);
    setStats(s.data.data); setProducts(p.data.data.products); setOrders(o.data.data); setUsers(u.data.data);
  });
  useEffect(() => { load(); }, []);

  const saveProduct = (e) => {
    e.preventDefault();
    guard(async () => {
      const body = { ...form, price: Number(form.price), stock: Number(form.stock) };
      if (editId) await api.put(`/products/${editId}`, body);
      else await api.post('/products', body);
      setForm(empty); setEditId(null); load();
    });
  };
  const startEdit = (p) => {
    setEditId(p._id);
    setForm({ name: p.name, description: p.description, price: p.price, category: p.category, stock: p.stock });
  };
  const delProduct = (id) => guard(async () => { await api.delete(`/products/${id}`); load(); });
  const setStatus = (id, status) => guard(async () => { await api.put(`/admin/orders/${id}/status`, { status }); load(); });
  const delUser = (id) => guard(async () => { await api.delete(`/admin/users/${id}`); load(); });

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <>
      <h2>Admin Dashboard</h2>
      <div className="tabs">
        {['overview', 'products', 'orders', 'users'].map((t) => (
          <button key={t} className={tab === t ? 'btn' : 'btn secondary'} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>
      {error && <p className="error">{error}</p>}

      {tab === 'overview' && stats && (
        <div className="grid">
          <div className="card"><h3>{stats.users}</h3><p>Users</p></div>
          <div className="card"><h3>{stats.products}</h3><p>Products</p></div>
          <div className="card"><h3>{stats.orders}</h3><p>Orders</p></div>
          <div className="card"><h3>₹{stats.revenue}</h3><p>Revenue</p></div>
        </div>
      )}

      {tab === 'products' && (
        <>
          <form className="card form" onSubmit={saveProduct}>
            <h3>{editId ? 'Edit product' : 'Add product'}</h3>
            <input placeholder="Name" required value={form.name} onChange={set('name')} />
            <input placeholder="Description" value={form.description} onChange={set('description')} />
            <input type="number" placeholder="Price" required min="0" value={form.price} onChange={set('price')} />
            <input type="number" placeholder="Stock" required min="0" value={form.stock} onChange={set('stock')} />
            <select value={form.category} onChange={set('category')}>
              <option>General</option><option>Electronics</option><option>Fashion</option><option>Home</option>
            </select>
            <button className="btn">{editId ? 'Update' : 'Add'}</button>
            {editId && <button type="button" className="btn secondary" onClick={() => { setEditId(null); setForm(empty); }}>Cancel</button>}
          </form>
          <table>
            <thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr></thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id}>
                  <td>{p.name}</td><td>{p.category}</td><td>₹{p.price}</td><td>{p.stock}</td>
                  <td>
                    <button className="btn-link" onClick={() => startEdit(p)}>Edit</button>{' '}
                    <button className="btn-link" onClick={() => delProduct(p._id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {tab === 'orders' && (
        <table>
          <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o._id}>
                <td>{o.orderId}</td>
                <td>{o.user?.name || 'Deleted user'}</td>
                <td>₹{o.totalAmount}</td>
                <td>
                  <select value={o.status} onChange={(e) => setStatus(o.orderId, e.target.value)}>
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {tab === 'users' && (
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th></th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>{u.name}</td><td>{u.email}</td><td>{u.role}</td>
                <td>{u.role !== 'admin' && <button className="btn-link" onClick={() => delUser(u._id)}>Delete</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
