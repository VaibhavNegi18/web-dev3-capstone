import { useEffect, useState } from 'react';
import api, { errMsg } from '../api.js';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const { data } = await api.get('/orders/my-orders');
      setOrders(data.data);
    } catch (e) { setError(errMsg(e)); }
  };
  useEffect(() => { load(); }, []);

  const cancel = async (id) => {
    try { await api.put(`/orders/${id}/cancel`); load(); } catch (e) { setError(errMsg(e)); }
  };

  return (
    <>
      <h2>My Orders</h2>
      {error && <p className="error">{error}</p>}
      {orders.length === 0 && <p>No orders yet.</p>}
      {orders.map((o) => (
        <div className="card" key={o._id}>
          <div className="row">
            <strong>{o.orderId}</strong>
            <span className={`status ${o.status}`}>{o.status}</span>
          </div>
          <ul>{o.items.map((i) => <li key={i._id}>{i.name} × {i.quantity} — ₹{i.price * i.quantity}</li>)}</ul>
          <p>Total: <strong>₹{o.totalAmount}</strong></p>
          <p className="muted">Ship to: {o.shippingAddress}</p>
          {o.status === 'Pending' && <button className="btn danger" onClick={() => cancel(o.orderId)}>Cancel order</button>}
        </div>
      ))}
    </>
  );
}
