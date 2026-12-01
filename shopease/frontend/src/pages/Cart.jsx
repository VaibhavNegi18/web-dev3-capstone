import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import { useAuth, useCart } from '../context.jsx';

export default function Cart() {
  const { items, setQty, remove, clear, total } = useCart();
  const { user } = useAuth();
  const [address, setAddress] = useState(user?.address || '');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const placeOrder = async () => {
    try {
      await api.post('/orders', {
        items: items.map((i) => ({ productId: i._id, quantity: i.quantity })),
        shippingAddress: address,
      });
      clear();
      navigate('/orders');
    } catch (e) { setError(errMsg(e)); }
  };

  if (items.length === 0) return <p>Your cart is empty.</p>;

  return (
    <div className="card">
      <h2>Your Cart</h2>
      {error && <p className="error">{error}</p>}
      <table>
        <thead><tr><th>Item</th><th>Price</th><th>Qty</th><th>Subtotal</th><th></th></tr></thead>
        <tbody>
          {items.map((i) => (
            <tr key={i._id}>
              <td>{i.name}</td>
              <td>₹{i.price}</td>
              <td><input type="number" min="1" max={i.stock} value={i.quantity} onChange={(e) => setQty(i._id, Number(e.target.value))} style={{ width: 70 }} /></td>
              <td>₹{i.price * i.quantity}</td>
              <td><button className="btn-link" onClick={() => remove(i._id)}>Remove</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3>Total: ₹{total}</h3>
      <input placeholder="Shipping address" value={address} onChange={(e) => setAddress(e.target.value)} />
      <button className="btn" disabled={!address.trim()} onClick={placeOrder}>Place order</button>
    </div>
  );
}
