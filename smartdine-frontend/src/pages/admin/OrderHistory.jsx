import { useState, useEffect } from 'react';
import AdminHeader from '../../components/AdminHeader';
import { orderService } from '../../services/orderService';
import { FiClock, FiSearch, FiFilter, FiCheckCircle, FiXCircle, FiRefreshCw, FiEye, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';
import './OrderHistory.css';

const STATUS_OPTIONS = ['ALL', 'PLACED', 'ACCEPTED', 'PREPARING', 'READY', 'SERVED', 'CANCELLED'];

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await orderService.getAllOrders();
      setOrders(res.data);
    } catch {
      toast.error('Failed to load order history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const filteredOrders = orders.filter(order => {
    const matchesStatus = statusFilter === 'ALL' || order.status === statusFilter;
    const matchesSearch = order.id.toString().includes(searchTerm) ||
                          order.tableNumber.toString().includes(searchTerm) ||
                          (order.customerName && order.customerName.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="admin-page-container">
      <AdminHeader />

      <main className="admin-content">
        <div className="admin-page-header">
          <div>
            <h2>Order History & Auditing</h2>
            <p>Monitor customer orders, status timelines, and fulfillment records</p>
          </div>
          <button className="admin-btn secondary" onClick={loadOrders} disabled={loading}>
            <FiRefreshCw size={16} className={loading ? 'spin' : ''} />
            <span>Refresh Records</span>
          </button>
        </div>

        {/* Filters */}
        <div className="orders-filter-bar">
          <div className="search-box">
            <FiSearch size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search by Order ID, Table #, or Customer..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="status-tabs">
            {STATUS_OPTIONS.map(st => (
              <button
                key={st}
                className={`status-tab-btn ${statusFilter === st ? 'active' : ''}`}
                onClick={() => setStatusFilter(st)}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Orders Table */}
        {loading ? (
          <div className="admin-loading-state">
            <div className="spinner" style={{ width: 44, height: 44, borderTopColor: '#10B981' }} />
            <p>Fetching order history...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="admin-empty-card">
            <span style={{ fontSize: 48 }}>📋</span>
            <h3>No Orders Match Filter</h3>
            <p>Try switching status tabs or clearing search criteria</p>
          </div>
        ) : (
          <div className="orders-table-wrapper">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Table</th>
                  <th>Customer</th>
                  <th>Items Count</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                  <th>Placed At</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map(order => (
                  <tr key={order.id}>
                    <td>
                      <strong className="order-id-code">#{order.id}</strong>
                    </td>
                    <td>
                      <span className="table-badge">Table {order.tableNumber}</span>
                    </td>
                    <td>{order.customerName || 'Guest'}</td>
                    <td>{order.items?.length || 0} items</td>
                    <td>
                      <strong className="order-amount-text">₹{order.totalAmount?.toFixed(0)}</strong>
                    </td>
                    <td>
                      <span className={`status-pill status-${order.status.toLowerCase()}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="time-col">
                      {new Date(order.createdAt).toLocaleString([], {
                        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                      })}
                    </td>
                    <td>
                      <button
                        className="icon-action-btn edit"
                        onClick={() => setSelectedOrder(order)}
                        title="View Details"
                      >
                        <FiEye size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="modal-backdrop">
          <div className="modal-card animate-scale-up">
            <div className="modal-header">
              <h3>Order #{selectedOrder.id} Details</h3>
              <button className="modal-close-btn" onClick={() => setSelectedOrder(null)}><FiX size={20} /></button>
            </div>

            <div className="modal-body">
              <div className="order-detail-meta">
                <div className="meta-box">
                  <span className="meta-lbl">Table</span>
                  <strong>Table {selectedOrder.tableNumber}</strong>
                </div>
                <div className="meta-box">
                  <span className="meta-lbl">Customer</span>
                  <strong>{selectedOrder.customerName || 'Guest'}</strong>
                </div>
                <div className="meta-box">
                  <span className="meta-lbl">Status</span>
                  <span className={`status-pill status-${selectedOrder.status.toLowerCase()}`}>
                    {selectedOrder.status}
                  </span>
                </div>
              </div>

              <h4 className="detail-subtitle">Ordered Items</h4>
              <div className="items-detail-list">
                {selectedOrder.items?.map(item => (
                  <div key={item.id} className="item-detail-row">
                    <div className="item-detail-info">
                      <span className="item-qty">×{item.quantity}</span>
                      <span className="item-name">{item.foodName}</span>
                    </div>
                    <span className="item-price">₹{(item.unitPrice * item.quantity).toFixed(0)}</span>
                  </div>
                ))}
              </div>

              {selectedOrder.specialNote && (
                <div className="order-note-box">
                  <strong>📝 Kitchen Instructions:</strong> {selectedOrder.specialNote}
                </div>
              )}

              <div className="order-total-bar">
                <span>Total Amount:</span>
                <strong className="total-val">₹{selectedOrder.totalAmount?.toFixed(0)}</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
