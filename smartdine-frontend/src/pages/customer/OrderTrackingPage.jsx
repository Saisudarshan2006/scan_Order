import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { orderService } from '../../services/orderService';
import { useSocket } from '../../context/SocketContext';
import './OrderTrackingPage.css';

const STATUSES = ['PLACED', 'ACCEPTED', 'PREPARING', 'READY', 'SERVED'];

const STATUS_INFO = {
  PLACED:    { icon: '🛒', label: 'Order Placed',   desc: 'Your order has been received!', color: '#f59e0b' },
  ACCEPTED:  { icon: '✅', label: 'Accepted',        desc: 'Chef has accepted your order', color: '#3b82f6' },
  PREPARING: { icon: '👨‍🍳', label: 'Preparing',     desc: 'Chef is preparing your food', color: '#8b5cf6' },
  READY:     { icon: '🔔', label: 'Ready!',           desc: 'Your food is ready for delivery', color: '#10b981' },
  SERVED:    { icon: '🍽️', label: 'Served',          desc: 'Enjoy your meal! Bon appétit!', color: '#14532D' },
  CANCELLED: { icon: '❌', label: 'Cancelled',        desc: 'Your order was cancelled', color: '#ef4444' },
};

export default function OrderTrackingPage() {
  const { tableId, orderId } = useParams();
  const navigate = useNavigate();
  const { subscribe, connected } = useSocket();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const subRef = useRef(null);

  useEffect(() => {
    orderService.getStatus(orderId)
      .then(r => setOrder(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [orderId]);

  useEffect(() => {
    if (!connected || !order) return;
    if (subRef.current) subRef.current.unsubscribe?.();
    subRef.current = subscribe(`/topic/orders/table/${tableId}`, (updatedOrder) => {
      if (updatedOrder.id == orderId) setOrder(updatedOrder);
    });
    return () => subRef.current?.unsubscribe?.();
  }, [connected, tableId, orderId, order]);

  if (loading) {
    return (
      <div className="tracking-page">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
          <div className="spinner" style={{ width: 50, height: 50 }} />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="tracking-page">
        <div className="track-error">
          <div style={{ fontSize: 60 }}>❌</div>
          <h3>Order not found</h3>
          <button className="btn btn-primary" onClick={() => navigate(`/table/${tableId}`)}>Go to Menu</button>
        </div>
      </div>
    );
  }

  const currentIdx = STATUSES.indexOf(order.status);
  const info = STATUS_INFO[order.status] || STATUS_INFO.PLACED;

  return (
    <div className="tracking-page">
      {/* Header */}
      <div className="tracking-header" style={{ background: `linear-gradient(135deg, ${info.color}cc, ${info.color})` }}>
        <div className="track-status-icon animate-bounce-in">{info.icon}</div>
        <h2 className="track-status-label">{info.label}</h2>
        <p className="track-status-desc">{info.desc}</p>
        <div className="track-meta">
          <span>🏷️ Order #{order.id}</span>
          <span>📍 Table {order.tableNumber}</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="progress-section">
        <div className="progress-steps">
          {STATUSES.filter(s => s !== 'CANCELLED').map((status, idx) => {
            const done = currentIdx >= idx;
            const active = idx === currentIdx;
            const si = STATUS_INFO[status];
            return (
              <div key={status} className={`progress-step ${done ? 'done' : ''} ${active ? 'active' : ''}`}>
                <div className="step-circle">
                  {done ? si.icon : '○'}
                </div>
                {idx < STATUSES.length - 2 && (
                  <div className={`step-line ${currentIdx > idx ? 'done' : ''}`} />
                )}
                <span className="step-label">{si.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Order Details */}
      <div className="tracking-content">
        <div className="order-items-card">
          <h3>🧾 Your Order</h3>
          {order.items.map(item => (
            <div key={item.id} className="track-item">
              <img
                src={item.foodImage || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100'}
                alt={item.foodName}
                className="track-item-img"
                onError={e => { e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100'; }}
              />
              <div className="track-item-info">
                <span className="track-item-name">{item.foodName}</span>
                {item.specialInstructions && (
                  <span className="track-item-note">📝 {item.specialInstructions}</span>
                )}
              </div>
              <div className="track-item-right">
                <span className="track-item-qty">×{item.quantity}</span>
                <span className="track-item-price">₹{item.subtotal?.toFixed(0)}</span>
              </div>
            </div>
          ))}
          <div className="track-total">
            <span>Total</span>
            <span>₹{order.totalAmount?.toFixed(2)}</span>
          </div>
        </div>

        {order.status === 'SERVED' && (
          <div className="feedback-card animate-fade-in">
            <h3>⭐ How was your experience?</h3>
            <div className="feedback-stars">
              {[1,2,3,4,5].map(s => (
                <button key={s} className="star-btn" onClick={() => alert(`Thank you for ${s} stars!`)}>⭐</button>
              ))}
            </div>
          </div>
        )}

        <button className="btn btn-outline w-full" onClick={() => navigate(`/table/${tableId}`)}>
          + Order More Items
        </button>
      </div>
    </div>
  );
}
