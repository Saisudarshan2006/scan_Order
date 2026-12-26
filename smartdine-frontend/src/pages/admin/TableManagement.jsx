import { useState, useEffect } from 'react';
import AdminHeader from '../../components/AdminHeader';
import { adminService } from '../../services/orderService';
import { FiPlus, FiGrid, FiTrash2, FiExternalLink, FiMaximize, FiX, FiPrinter, FiCopy } from 'react-icons/fi';
import toast from 'react-hot-toast';
import './TableManagement.css';

export default function TableManagement() {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTableNum, setNewTableNum] = useState('');
  const [selectedQR, setSelectedQR] = useState(null);

  const loadTables = async () => {
    setLoading(true);
    try {
      const res = await adminService.getTables();
      setTables(res.data.sort((a, b) => a.tableNumber - b.tableNumber));
    } catch {
      toast.error('Failed to load restaurant tables');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTables();
  }, []);

  const handleAddTable = async (e) => {
    e.preventDefault();
    const num = parseInt(newTableNum);
    if (isNaN(num) || num <= 0) {
      toast.error('Please enter a valid table number');
      return;
    }
    if (tables.some(t => t.tableNumber === num)) {
      toast.error(`Table ${num} already exists!`);
      return;
    }

    try {
      await adminService.addTable({ tableNumber: num });
      toast.success(`Table ${num} added successfully!`);
      setShowAddModal(false);
      setNewTableNum('');
      loadTables();
    } catch {
      toast.error('Failed to add table');
    }
  };

  const handleDeleteTable = async (id, tableNumber) => {
    if (!window.confirm(`Are you sure you want to delete Table ${tableNumber}?`)) return;
    try {
      await adminService.deleteTable(id);
      toast.success(`Table ${tableNumber} removed`);
      setTables(prev => prev.filter(t => t.id !== id));
    } catch {
      toast.error('Failed to delete table');
    }
  };

  const handleCopyLink = (url) => {
    navigator.clipboard.writeText(url);
    toast.success('Table QR link copied to clipboard! 📋');
  };

  return (
    <div className="admin-page-container">
      <AdminHeader />

      <main className="admin-content">
        <div className="admin-page-header">
          <div>
            <h2>Dining Tables & QR Code Management</h2>
            <p>Generate, manage, and print QR codes for customer table ordering</p>
          </div>
          <button className="admin-btn primary" onClick={() => setShowAddModal(true)}>
            <FiPlus size={16} /> Add New Table
          </button>
        </div>

        {loading ? (
          <div className="admin-loading-state">
            <div className="spinner" style={{ width: 44, height: 44, borderTopColor: '#10B981' }} />
            <p>Loading table configurations...</p>
          </div>
        ) : tables.length === 0 ? (
          <div className="admin-empty-card">
            <span style={{ fontSize: 48 }}>🪑</span>
            <h3>No Tables Configured</h3>
            <p>Add dining tables to generate customer QR codes</p>
          </div>
        ) : (
          <div className="tables-grid">
            {tables.map(table => {
              const targetUrl = table.qrCodeUrl || `${window.location.origin}/table/${table.tableNumber}`;
              const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(targetUrl)}`;

              return (
                <div key={table.id} className="table-card">
                  <div className="table-card-header">
                    <div className="table-badge-wrap">
                      <FiGrid size={18} />
                      <span>Table {table.tableNumber}</span>
                    </div>
                    <button
                      className="icon-action-btn delete"
                      onClick={() => handleDeleteTable(table.id, table.tableNumber)}
                      title="Delete Table"
                    >
                      <FiTrash2 size={15} />
                    </button>
                  </div>

                  <div className="qr-preview-box" onClick={() => setSelectedQR({ ...table, qrImageUrl, targetUrl })}>
                    <img src={qrImageUrl} alt={`QR Code Table ${table.tableNumber}`} />
                    <span className="qr-overlay-hint"><FiMaximize size={18} /> Click to View & Print</span>
                  </div>

                  <div className="table-card-body">
                    <span className="table-url-text">{targetUrl}</span>
                    <div className="table-card-actions">
                      <button className="table-action-btn" onClick={() => handleCopyLink(targetUrl)}>
                        <FiCopy size={14} /> Copy Link
                      </button>
                      <a
                        href={`/table/${table.tableNumber}`}
                        target="_blank"
                        rel="noreferrer"
                        className="table-action-btn primary"
                      >
                        <FiExternalLink size={14} /> Open Menu
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Add Table Modal */}
      {showAddModal && (
        <div className="modal-backdrop">
          <div className="modal-card animate-scale-up">
            <div className="modal-header">
              <h3>Add New Restaurant Table</h3>
              <button className="modal-close-btn" onClick={() => setShowAddModal(false)}><FiX size={20} /></button>
            </div>
            <form onSubmit={handleAddTable} className="modal-form">
              <div className="form-group">
                <label>Table Number</label>
                <input
                  type="number"
                  required
                  min="1"
                  placeholder="e.g. 21"
                  value={newTableNum}
                  onChange={e => setNewTableNum(e.target.value)}
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="admin-btn secondary" onClick={() => setShowAddModal(false)}>Cancel</button>
                <button type="submit" className="admin-btn primary">Create Table</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Code Standee Print Modal */}
      {selectedQR && (
        <div className="modal-backdrop">
          <div className="modal-card print-card animate-scale-up">
            <div className="modal-header">
              <h3>Table {selectedQR.tableNumber} - QR Standee</h3>
              <button className="modal-close-btn" onClick={() => setSelectedQR(null)}><FiX size={20} /></button>
            </div>
            <div className="qr-standee-container" id="printable-qr">
              <div className="standee-header">
                <h2>SmartDine</h2>
                <p>Scan to View Menu & Order</p>
              </div>

              <div className="standee-qr">
                <img src={selectedQR.qrImageUrl} alt="QR Code" />
              </div>

              <div className="standee-footer">
                <div className="standee-table-num">TABLE {selectedQR.tableNumber}</div>
                <small>Scan with phone camera or UPI app</small>
              </div>
            </div>

            <div className="modal-actions modal-padding">
              <button className="admin-btn secondary" onClick={() => setSelectedQR(null)}>Close</button>
              <button className="admin-btn primary" onClick={() => window.print()}>
                <FiPrinter size={16} /> Print Standee
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
