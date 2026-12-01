import { createContext, useContext, useState } from 'react';

const AuthContext = createContext();
const CartContext = createContext();

export const useAuth = () => useContext(AuthContext);
export const useCart = () => useContext(CartContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));

  const login = ({ user, token }) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setUser(user);
  };
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };
  const updateUser = (u) => {
    localStorage.setItem('user', JSON.stringify(u));
    setUser(u);
  };

  return <AuthContext.Provider value={{ user, login, logout, updateUser }}>{children}</AuthContext.Provider>;
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => JSON.parse(localStorage.getItem('cart') || '[]'));

  const persist = (next) => {
    localStorage.setItem('cart', JSON.stringify(next));
    setItems(next);
  };

  const add = (product) => {
    const found = items.find((i) => i._id === product._id);
    if (found) {
      persist(items.map((i) => (i._id === product._id ? { ...i, quantity: Math.min(i.quantity + 1, product.stock) } : i)));
    } else {
      persist([...items, { _id: product._id, name: product.name, price: product.price, stock: product.stock, quantity: 1 }]);
    }
  };
  const setQty = (id, quantity) =>
    persist(items.map((i) => (i._id === id ? { ...i, quantity: Math.max(1, Math.min(quantity, i.stock)) } : i)));
  const remove = (id) => persist(items.filter((i) => i._id !== id));
  const clear = () => persist([]);
  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const count = items.reduce((s, i) => s + i.quantity, 0);

  return <CartContext.Provider value={{ items, add, setQty, remove, clear, total, count }}>{children}</CartContext.Provider>;
}
