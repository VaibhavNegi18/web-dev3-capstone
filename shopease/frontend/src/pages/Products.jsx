import { useEffect, useState } from 'react';
import api, { errMsg } from '../api.js';
import { useAuth, useCart } from '../context.jsx';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const { user } = useAuth();
  const { add } = useCart();

  useEffect(() => {
    const t = setTimeout(async () => {
      try {
        const { data } = await api.get('/products', { params: { search, category } });
        setProducts(data.data.products);
        setError('');
      } catch (e) { setError(errMsg(e)); }
    }, 250);
    return () => clearTimeout(t);
  }, [search, category]);

  const addToCart = (p) => {
    add(p);
    setToast(`${p.name} added to cart`);
    setTimeout(() => setToast(''), 1500);
  };

  return (
    <>
      <div className="toolbar">
        <input placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          <option>Electronics</option>
          <option>Fashion</option>
          <option>Home</option>
          <option>General</option>
        </select>
      </div>
      {error && <p className="error">{error}</p>}
      {toast && <div className="toast">{toast}</div>}
      <div className="grid">
        {products.map((p) => (
          <div className="card" key={p._id}>
            <h3>{p.name}</h3>
            <p className="muted">{p.description}</p>
            <p><span className="tag">{p.category}</span></p>
            <p className="price">₹{p.price}</p>
            <p className="muted">{p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}</p>
            {user?.role === 'user' && (
              <button className="btn" disabled={p.stock === 0} onClick={() => addToCart(p)}>Add to cart</button>
            )}
          </div>
        ))}
        {products.length === 0 && !error && <p>No products found.</p>}
      </div>
    </>
  );
}
