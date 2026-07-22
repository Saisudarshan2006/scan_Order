import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { orderService } from '../../services/orderService';
import { FiLogOut, FiClock, FiBell, FiRefreshCw } from 'react-icons/fi';
import toast from 'react-hot-toast';
import './ChefDashboard.css';

const STATUS_LABELS = {
  PLACED: { label: 'New Order', color: '#f59e0b', bg: '#fef3c7', btnLabel: 'Accept', nextStatus: 'ACCEPTED' },
  ACCEPTED: { label: 'Accepted', color: '#3b82f6', bg: '#dbeafe', btnLabel: 'Start Cooking', nextStatus: 'PREPARING' },
  PREPARING: { label: 'Preparing', color: '#8b5cf6', bg: '#ede9fe', btnLabel: 'Mark Ready', nextStatus: 'READY' },
  READY: { label: 'Ready!', color: '#10b981', bg: '#d1fae5', btnLabel: null, nextStatus: null },
};

function Timer({ startTime }) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const start = new Date(startTime).getTime();
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - start) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [startTime]);

  const mins = Math.floor(elapsed / 60);
  const secs = elapsed % 60;
  const isLate = elapsed > 900; // 15 min

  return (
    <span className={`order-timer ${isLate ? 'late' : ''}`}>
      <FiClock size={12} /> {mins}:{secs.toString().padStart(2, '0')}
    </span>
  );
}

export default function ChefDashboard() {
  const { user, logout } = useAuth();
  const { subscribe, connected } = useSocket();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newOrderCount, setNewOrderCount] = useState(0);
  const subRef = useRef(null);

  const loadOrders = () => {
    orderService.getActiveOrders()
      .then(r => setOrders(r.data))
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadOrders(); }, []);

  useEffect(() => {
    if (!connected) return;
    if (subRef.current) subRef.current.unsubscribe?.();
    subRef.current = subscribe('/topic/orders/new', (newOrder) => {
      setOrders(prev => {
        if (prev.find(o => o.id === newOrder.id)) return prev;
        return [newOrder, ...prev];
      });
      setNewOrderCount(n => n + 1);
      toast('🔔 New Order Received! Table ' + newOrder.tableNumber, {
        style: { background: '#14532D', color: 'white' }
      });
      // Play notification sound
      try { new Audio('/notification.mp3').play(); } catch {}
    });
    return () => subRef.current?.unsubscribe?.();
  }, [connected]);

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      const res = await orderService.updateStatus(orderId, nextStatus);
      setOrders(prev => {
        if (nextStatus === 'READY') return prev.filter(o => o.id !== orderId);
        return prev.map(o => o.id === orderId ? res.data : o);
      });
      toast.success(`Order #${orderId} → ${nextStatus}`);
    } catch {
      toast.error('Failed to update order');
    }
  };

  const handleLogout = () => { logout(); navigate('/chef/login'); };

  const groupedOrders = {
    PLACED: orders.filter(o => o.status === 'PLACED'),
    ACCEPTED: orders.filter(o => o.status === 'ACCEPTED'),
    PREPARING: orders.filter(o => o.status === 'PREPARING'),
  };

  return (
    <div className="chef-dashboard">
      {/* Header */}
      <header className="chef-header">
        <div className="chef-header-left">
          <div className="chef-logo">👨‍🍳</div>
          <div>
            <h1>Kitchen Dashboard</h1>
            <p>Welcome back, {user?.name}</p>
          </div>
        </div>
        <div className="chef-header-right">
          <div className={`ws-indicator ${connected ? 'connected' : 'disconnected'}`}>
            <span className="ws-dot" />
            {connected ? 'Live' : 'Offline'}
          </div>
          {newOrderCount > 0 && (
            <button className="new-order-alert" onClick={() => setNewOrderCount(0)}>
              <FiBell size={16} />
              {newOrderCount} new
            </button>
          )}
          <button className="chef-btn" onClick={loadOrders} title="Refresh">
            <FiRefreshCw size={16} />
          </button>
          <button className="chef-btn" onClick={handleLogout}>
            <FiLogOut size={16} />
          </button>
        </div>
      </header>

      {/* Stats Bar */}
      <div className="chef-stats">
        <div className="stat-chip" style={{ background: '#fef3c7', color: '#d97706' }}>
          🟡 New: {groupedOrders.PLACED.length}
        </div>
        <div className="stat-chip" style={{ background: '#dbeafe', color: '#2563eb' }}>
          🔵 Accepted: {groupedOrders.ACCEPTED.length}
        </div>
        <div className="stat-chip" style={{ background: '#ede9fe', color: '#7c3aed' }}>
          🟣 Cooking: {groupedOrders.PREPARING.length}
        </div>
        <div className="stat-chip" style={{ background: '#dcfce7', color: '#16a34a' }}>
          🟢 Total Active: {orders.length}
        </div>
      </div>

      {/* Orders Board */}
      {loading ? (
        <div className="chef-loading">
          <div className="spinner" style={{ width: 50, height: 50, borderTopColor: '#F97316' }} />
          <p>Loading kitchen orders...</p>
        </div>
      ) : (
        <div className="kitchen-board">
          {['PLACED', 'ACCEPTED', 'PREPARING'].map(status => {
            const meta = STATUS_LABELS[status];
            const statusOrders = groupedOrders[status];
            return (
              <div key={status} className="board-column">
                <div className="column-header" style={{ borderColor: meta.color, color: meta.color }}>
                  <span className="column-dot" style={{ background: meta.color }} />
                  {meta.label}
                  <span className="column-count" style={{ background: meta.color }}>{statusOrders.length}</span>
                </div>

                <div className="orders-list">
                  {statusOrders.length === 0 ? (
                    <div className="empty-column">
                      <span>No orders here</span>
                    </div>
                  ) : statusOrders.map(order => (
                    <div key={order.id} className={`order-card order-${status.toLowerCase()} animate-slide-in`}>
                      <div className="order-card-header">
                        <div className="order-table-badge">Table {order.tableNumber}</div>
                        <div className="order-meta">
                          <span className="order-id">#Order{order.id}</span>
                          <Timer startTime={order.createdAt} />
                        </div>
                      </div>

                      <div className="order-items-list">
                        {order.items.map(item => (
                          <div key={item.id} className="kitchen-item">
                            <div className="kitchen-item-main">
                              <span className="kitchen-qty">×{item.quantity}</span>
                              <span className="kitchen-name">{item.foodName}</span>
                            </div>
                            {item.specialInstructions && (
                              <div className="kitchen-note">
                                📝 {item.specialInstructions}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      {order.specialNote && (
                        <div className="order-special-note">
                          ⚠️ {order.specialNote}
                        </div>
                      )}

                      <div className="order-card-footer">
                        <span className="order-amount">₹{order.totalAmount?.toFixed(0)}</span>
                        {meta.btnLabel && (
                          <button
                            className="action-btn"
                            style={{
                              background: `linear-gradient(135deg, ${meta.color}, ${meta.color}cc)`,
                            }}
                            onClick={() => handleStatusChange(order.id, meta.nextStatus)}
                          >
                            {meta.btnLabel}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
