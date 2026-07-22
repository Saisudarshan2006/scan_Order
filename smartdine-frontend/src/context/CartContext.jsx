import { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('smartdine_cart')) || [];
    } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem('smartdine_cart', JSON.stringify(items));
  }, [items]);

  const addItem = (food, quantity = 1, instructions = '') => {
    setItems(prev => {
      const existing = prev.find(i => i.food.id === food.id && i.instructions === instructions);
      if (existing) {
        toast.success(`${food.name} updated in cart`);
        return prev.map(i =>
          i.food.id === food.id && i.instructions === instructions
            ? { ...i, quantity: i.quantity + quantity }
            : i
        );
      }
      toast.success(`${food.name} added to cart! 🛒`);
      return [...prev, { food, quantity, instructions }];
    });
  };

  const removeItem = (foodId, instructions) => {
    setItems(prev => prev.filter(i => !(i.food.id === foodId && i.instructions === instructions)));
  };

  const updateQuantity = (foodId, instructions, quantity) => {
    if (quantity <= 0) { removeItem(foodId, instructions); return; }
    setItems(prev => prev.map(i =>
      i.food.id === foodId && i.instructions === instructions
        ? { ...i, quantity }
        : i
    ));
  };

  const clearCart = () => {
    setItems([]);
    localStorage.removeItem('smartdine_cart');
  };

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalAmount = items.reduce((sum, i) => sum + i.food.price * i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQuantity, clearCart, totalItems, totalAmount }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be inside CartProvider');
  return ctx;
};
