import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminHeader from '../../components/AdminHeader';
import { adminService, orderService } from '../../services/orderService';
import {
  FiDollarSign, FiShoppingBag, FiClock, FiCheckCircle,
  FiTrendingUp, FiMenu, FiGrid, FiUsers, FiRefreshCw, FiAward
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import './AdminDashboard.css';

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [analyticsRes, ordersRes] = await Promise.all([
        adminService.getAnalytics(),
        orderService.getAllOrders()
      ]);
      setAnalytics(analyticsRes.data);
      setRecentOrders(ordersRes.data.slice(0, 6));
    } catch {
      toast.error('Failed to load dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  return (
    <div className="admin-page-container">
      <AdminHeader />

      <main className="admin-content">
        <div className="admin-dashboard-hero">
          <div className="hero-text">
            <h2>System Executive Dashboard</h2>
            <p>Real-time analytics, revenue insights, and quick controls for SmartDine</p>
          </div>
          <button className="admin-refresh-btn" onClick={loadDashboardData} disabled={loading}>
            <FiRefreshCw size={16} className={loading ? 'spin' : ''} />
            <span>Refresh Analytics</span>
          </button>
        </div>

        {loading ? (
          <div className="admin-loading-state">
            <div className="spinner" style={{ width: 44, height: 44, borderTopColor: '#10B981' }} />
            <p>Gathering restaurant telemetry...</p>
          </div>
        ) : (
          <>
            {/* Stat Cards Grid */}
            <div className="stats-grid">
              <div className="stat-card revenue-card">
                <div className="stat-icon-wrap green">
                  <FiDollarSign size={24} />
                </div>
                <div className="stat-info">
                  <span className="stat-label">Today's Revenue</span>
                  <h3 className="stat-value">₹{analytics?.todayRevenue?.toFixed(0) || 0}</h3>
                  <span className="stat-subtext">
                    7-Day: ₹{analytics?.weekRevenue?.toFixed(0) || 0}
                  </span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon-wrap blue">
                  <FiShoppingBag size={24} />
                </div>
                <div className="stat-info">
                  <span className="stat-label">Today's Orders</span>
                  <h3 className="stat-value">{analytics?.todayOrders || 0}</h3>
                  <span className="stat-subtext">Total: {analytics?.totalOrders || 0}</span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon-wrap amber">
                  <FiClock size={24} />
                </div>
                <div className="stat-info">
                  <span className="stat-label">Active Kitchen Orders</span>
                  <h3 className="stat-value">
                    {(analytics?.pendingOrders || 0) + (analytics?.preparingOrders || 0)}
                  </h3>
                  <span className="stat-subtext">
                    Pending: {analytics?.pendingOrders || 0} | Preparing: {analytics?.preparingOrders || 0}
                  </span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon-wrap purple">
                  <FiCheckCircle size={24} />
                </div>
                <div className="stat-info">
                  <span className="stat-label">Completed Orders</span>
                  <h3 className="stat-value">{analytics?.completedOrders || 0}</h3>
                  <span className="stat-subtext">Served to tables</span>
                </div>
              </div>
            </div>

            {/* Quick Actions Bar */}
            <div className="quick-actions-section">
              <h3 className="section-title">Quick Administration Actions</h3>
              <div className="quick-actions-grid">
                <div className="quick-action-card" onClick={() => navigate('/admin/menu')}>
                  <div className="action-icon" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>
                    <FiMenu size={22} />
                  </div>
                  <div>
                    <h4>Menu Catalog</h4>
                    <p>Add/edit food items & categories</p>
                  </div>
                </div>

                <div className="quick-action-card" onClick={() => navigate('/admin/tables')}>
                  <div className="action-icon" style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6' }}>
                    <FiGrid size={22} />
                  </div>
                  <div>
                    <h4>Tables & QR</h4>
                    <p>Manage dining tables & QR codes</p>
                  </div>
                </div>

                <div className="quick-action-card" onClick={() => navigate('/admin/orders')}>
                  <div className="action-icon" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}>
                    <FiClock size={22} />
                  </div>
                  <div>
                    <h4>Order Records</h4>
                    <p>Audit order history & status</p>
                  </div>
                </div>

                <div className="quick-action-card" onClick={() => navigate('/admin/staff')}>
                  <div className="action-icon" style={{ background: 'rgba(139, 92, 246, 0.15)', color: '#8b5cf6' }}>
                    <FiUsers size={22} />
                  </div>
                  <div>
                    <h4>Staff Team</h4>
                    <p>Manage Chefs & Waiters accounts</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Two Column Layout: Top Foods & Recent Orders */}
            <div className="dashboard-columns">
              {/* Top Selling Foods */}
              <div className="dashboard-card">
                <div className="card-header">
                  <h3><FiAward color="#f59e0b" style={{ marginRight: 8 }} /> Top Popular Items</h3>
                </div>
                <div className="top-foods-list">
                  {analytics?.topFoods?.length > 0 ? (
                    analytics.topFoods.map((item, idx) => (
                      <div key={idx} className="top-food-row">
                        <span className={`rank-badge rank-${idx + 1}`}>#{idx + 1}</span>
                        <span className="food-item-name">{item.name}</span>
                        <span className="food-item-qty">{item.quantity} orders</span>
                      </div>
                    ))
                  ) : (
                    <div className="empty-message">No order telemetry recorded yet</div>
                  )}
                </div>
              </div>

              {/* Recent Orders */}
              <div className="dashboard-card">
                <div className="card-header">
                  <h3><FiTrendingUp color="#3b82f6" style={{ marginRight: 8 }} /> Recent Orders</h3>
                  <button className="text-btn" onClick={() => navigate('/admin/orders')}>View All</button>
                </div>
                <div className="recent-orders-list">
                  {recentOrders.length > 0 ? (
                    recentOrders.map(order => (
                      <div key={order.id} className="recent-order-row">
                        <div className="order-row-left">
                          <span className="table-chip">T-{order.tableNumber}</span>
                          <div>
                            <strong>Order #{order.id}</strong>
                            <small className="order-row-time">
                              {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </small>
                          </div>
                        </div>
                        <div className="order-row-right">
                          <span className={`status-pill status-${order.status.toLowerCase()}`}>
                            {order.status}
                          </span>
                          <span className="order-row-amount">₹{order.totalAmount?.toFixed(0)}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="empty-message">No recent orders</div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
