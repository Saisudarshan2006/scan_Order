import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { orderService } from '../../services/orderService';
import { FiLogOut, FiRefreshCw, FiCheck } from 'react-icons/fi';
import toast from 'react-hot-toast';
import './WaiterDashboard.css';

export default function WaiterDashboard() {
  const { user, logout } = useAuth();
  const { subscribe, connected } = useSocket();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [served, setServed] = useState([]);
  const [loading, setLoading] = useState(true);
  const subRef = useRef(null);

  const loadOrders = () => {
    orderService.getReadyOrders()
      .then(r => setOrders(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadOrders(); }, []);

  useEffect(() => {
    if (!connected) return;
    if (subRef.current) subRef.current.unsubscribe?.();
    subRef.current = subscribe('/topic/orders/ready', (order) => {
      setOrders(prev => {
        if (prev.find(o => o.id === order.id)) return prev;
        return [...prev, order];
      });
      toast('🔔 Table ' + order.tableNumber + ' Order Ready!', {
        style: { background: '#14532D', color: 'white' },
        duration: 5000
      });
    });
    return () => subRef.current?.unsubscribe?.();
  }, [connected]);

  const handleDeliver = async (orderId, tableNumber) => {
    try {
      await orderService.serveOrder(orderId);
      setOrders(prev => prev.filter(o => o.id !== orderId));
      setServed(prev => [...prev, { id: orderId, tableNumber, time: new Date() }]);
      toast.success(`Table ${tableNumber} served! 🍽️`);
    } catch {
      toast.error('Failed to update order');
    }
  };

  return (
    <div className="waiter-dashboard">
      <header className="waiter-header">
        <div className="waiter-header-left">
          <div className="waiter-logo">🧑‍🍽️</div>
          <div>
            <h1>Waiter Dashboard</h1>
            <p>Welcome, {user?.name}</p>
          </div>
        </div>
        <div className="waiter-header-right">
          <div className={`ws-indicator ${connected ? 'connected' : 'disconnected'}`}>
            <span className="ws-dot" />
            {connected ? 'Live' : 'Offline'}
          </div>
          <button className="waiter-icon-btn" onClick={loadOrders}>
            <FiRefreshCw size={16} />
          </button>
          <button className="waiter-icon-btn" onClick={() => { logout(); navigate('/waiter/login'); }}>
            <FiLogOut size={16} />
          </button>
        </div>
      </header>

      <div className="waiter-content">
        {/* Ready Orders */}
        <section className="waiter-section">
          <div className="waiter-section-title">
            <div className="section-badge ready">🔔 Ready to Deliver</div>
            <span className="badge-count">{orders.length}</span>
          </div>

          {loading ? (
            <div className="waiter-loading">
              <div className="spinner" style={{ borderTopColor: '#14532D' }} />
            </div>
          ) : orders.length === 0 ? (
            <div className="waiter-empty">
              <span style={{ fontSize: 56 }}>✅</span>
              <h3>All clear!</h3>
              <p>No pending deliveries</p>
            </div>
          ) : (
            <div className="ready-grid">
              {orders.map(order => (
                <div key={order.id} className="ready-card animate-fade-in">
                  <div className="ready-card-top">
                    <div className="ready-table">Table {order.tableNumber}</div>
                    <div className="ready-time">
                      🕐 {order.readyAt ? new Date(order.readyAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Now'}
                    </div>
                  </div>
                  <div className="ready-items">
                    {order.items.map(item => (
                      <div key={item.id} className="ready-item">
                        <span className="ready-qty">×{item.quantity}</span>
                        <span className="ready-name">{item.foodName}</span>
                        {item.specialInstructions && (
                          <span className="ready-note">({item.specialInstructions})</span>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="ready-footer">
                    <span className="ready-amount">₹{order.totalAmount?.toFixed(0)}</span>
                    <button
                      className="deliver-btn"
                      onClick={() => handleDeliver(order.id, order.tableNumber)}
                    >
                      <FiCheck size={16} /> Delivered
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Delivery History */}
        {served.length > 0 && (
          <section className="waiter-section">
            <div className="waiter-section-title">
              <div className="section-badge history">✅ Delivery History</div>
              <span className="badge-count">{served.length}</span>
            </div>
            <div className="history-list">
              {served.slice().reverse().map((s, i) => (
                <div key={i} className="history-item">
                  <span>🍽️ Table {s.tableNumber} served</span>
                  <span>{s.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
