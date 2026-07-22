import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { orderService } from '../../services/orderService';
import { FiArrowLeft, FiTrash2, FiPlus, FiMinus, FiShoppingBag } from 'react-icons/fi';
import toast from 'react-hot-toast';
import './CartPage.css';

export default function CartPage() {
  const { tableId } = useParams();
  const navigate = useNavigate();
  const { items, removeItem, updateQuantity, clearCart, totalAmount } = useCart();
  const [customerName, setCustomerName] = useState('');
  const [specialNote, setSpecialNote] = useState('');
  const [placing, setPlacing] = useState(false);

  const tax = totalAmount * 0.05;
  const grandTotal = totalAmount + tax;

  const handlePlaceOrder = async () => {
    if (items.length === 0) { toast.error('Cart is empty!'); return; }
    setPlacing(true);
    try {
      const payload = {
        tableNumber: parseInt(tableId),
        customerName: customerName || 'Guest',
        specialNote,
        items: items.map(i => ({
          foodId: i.food.id,
          quantity: i.quantity,
          specialInstructions: i.instructions || ''
        }))
      };
      const res = await orderService.placeOrder(payload);
      clearCart();
      toast.success('Order placed successfully! 🎉');
      navigate(`/table/${tableId}/order/${res.data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="cart-page">
        <header className="cart-header">
          <button className="back-btn" onClick={() => navigate(`/table/${tableId}`)}>
            <FiArrowLeft size={20} />
          </button>
          <h2>Your Cart</h2>
        </header>
        <div className="empty-cart">
          <div className="empty-cart-icon">🛒</div>
          <h3>Your cart is empty</h3>
          <p>Add some delicious items to get started</p>
          <button className="btn btn-primary btn-lg" onClick={() => navigate(`/table/${tableId}`)}>
            Browse Menu
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <header className="cart-header">
        <button className="back-btn" onClick={() => navigate(`/table/${tableId}`)}>
          <FiArrowLeft size={20} />
        </button>
        <h2>Your Cart</h2>
        <span className="cart-count">{items.length} items</span>
      </header>

      <div className="cart-content">
        {/* Items List */}
        <div className="cart-items-section">
          <div className="section-title">
            <FiShoppingBag size={18} /> Order Items
          </div>
          {items.map((item, idx) => (
            <div key={idx} className="cart-item animate-fade-in">
              <img
                src={item.food.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200'}
                alt={item.food.name}
                className="cart-item-img"
                onError={e => { e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200'; }}
              />
              <div className="cart-item-info">
                <h4>{item.food.name}</h4>
                {item.instructions && (
                  <p className="item-instructions">📝 {item.instructions}</p>
                )}
                <span className="item-unit-price">₹{item.food.price} each</span>
              </div>
              <div className="cart-item-actions">
                <div className="qty-stepper">
                  <button onClick={() => updateQuantity(item.food.id, item.instructions, item.quantity - 1)}>
                    <FiMinus size={12} />
                  </button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.food.id, item.instructions, item.quantity + 1)}>
                    <FiPlus size={12} />
                  </button>
                </div>
                <div className="item-subtotal">₹{(item.food.price * item.quantity).toFixed(0)}</div>
                <button className="remove-btn" onClick={() => removeItem(item.food.id, item.instructions)}>
                  <FiTrash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Customer Details */}
        <div className="cart-details-section">
          <div className="section-title">👤 Your Details (Optional)</div>
          <div className="form-group">
            <input
              className="form-control"
              type="text"
              placeholder="Your name (e.g. Table 5 - John)"
              value={customerName}
              onChange={e => setCustomerName(e.target.value)}
            />
          </div>
          <div className="form-group">
            <textarea
              className="form-control"
              rows={3}
              placeholder="Any special note for the kitchen? (e.g. No nuts, allergies)"
              value={specialNote}
              onChange={e => setSpecialNote(e.target.value)}
            />
          </div>
        </div>

        {/* Bill Summary */}
        <div className="bill-summary">
          <div className="section-title">🧾 Bill Summary</div>
          <div className="bill-row">
            <span>Item Total</span>
            <span>₹{totalAmount.toFixed(2)}</span>
          </div>
          <div className="bill-row">
            <span>GST (5%)</span>
            <span>₹{tax.toFixed(2)}</span>
          </div>
          <div className="bill-divider" />
          <div className="bill-row total">
            <span>Grand Total</span>
            <span>₹{grandTotal.toFixed(2)}</span>
          </div>

          <button
            className="btn btn-primary btn-lg w-full place-order-btn"
            onClick={handlePlaceOrder}
            disabled={placing}
          >
            {placing ? (
              <><div className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} /> Placing Order...</>
            ) : (
              <>🛒 Place Order • ₹{grandTotal.toFixed(0)}</>
            )}
          </button>

          <p className="order-note">
            📍 Table {tableId} • Your order will go directly to the kitchen
          </p>
        </div>
      </div>
    </div>
  );
}
