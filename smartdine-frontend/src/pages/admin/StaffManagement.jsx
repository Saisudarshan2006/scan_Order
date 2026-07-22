import { useState, useEffect } from 'react';
import AdminHeader from '../../components/AdminHeader';
import { adminService } from '../../services/orderService';
import { FiPlus, FiUsers, FiTrash2, FiUserCheck, FiUserX, FiX, FiMail, FiLock, FiUser } from 'react-icons/fi';
import toast from 'react-hot-toast';
import './StaffManagement.css';

export default function StaffManagement() {
  const [chefs, setChefs] = useState([]);
  const [waiters, setWaiters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [staffForm, setStaffForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'CHEF'
  });

  const loadStaff = async () => {
    setLoading(true);
    try {
      const [chefsRes, waitersRes] = await Promise.all([
        adminService.getChefs(),
        adminService.getWaiters()
      ]);
      setChefs(chefsRes.data);
      setWaiters(waitersRes.data);
    } catch {
      toast.error('Failed to load staff accounts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStaff();
  }, []);

  const handleAddStaff = async (e) => {
    e.preventDefault();
    try {
      await adminService.addStaff(staffForm);
      toast.success(`New ${staffForm.role.toLowerCase()} account created!`);
      setShowAddModal(false);
      setStaffForm({ name: '', email: '', password: '', role: 'CHEF' });
      loadStaff();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create staff user');
    }
  };

  const handleToggleActive = async (user) => {
    const nextState = !user.active;
    try {
      await adminService.updateStaff(user.id, { name: user.name, active: nextState });
      toast.success(`${user.name} is now ${nextState ? 'Active' : 'Disabled'}`);
      loadStaff();
    } catch {
      toast.error('Failed to update staff status');
    }
  };

  const handleDeleteStaff = async (id, name) => {
    if (!window.confirm(`Are you sure you want to remove ${name}?`)) return;
    try {
      await adminService.deleteStaff(id);
      toast.success('Staff account deleted');
      loadStaff();
    } catch {
      toast.error('Failed to delete staff member');
    }
  };

  return (
    <div className="admin-page-container">
      <AdminHeader />

      <main className="admin-content">
        <div className="admin-page-header">
          <div>
            <h2>Staff Team Management</h2>
            <p>Create & manage credentials for Kitchen Chefs and Waitstaff</p>
          </div>
          <button className="admin-btn primary" onClick={() => setShowAddModal(true)}>
            <FiPlus size={16} /> Register Staff Account
          </button>
        </div>

        {loading ? (
          <div className="admin-loading-state">
            <div className="spinner" style={{ width: 44, height: 44, borderTopColor: '#10B981' }} />
            <p>Loading staff directories...</p>
          </div>
        ) : (
          <div className="staff-columns-grid">
            {/* Kitchen Chefs Column */}
            <div className="staff-section-card">
              <div className="staff-card-header">
                <h3>👨‍🍳 Kitchen Chefs ({chefs.length})</h3>
                <span className="role-chip chef">CHEF ROLE</span>
              </div>
              <div className="staff-list">
                {chefs.length === 0 ? (
                  <div className="empty-staff">No chefs registered</div>
                ) : (
                  chefs.map(user => (
                    <div key={user.id} className={`staff-row ${!user.active ? 'disabled' : ''}`}>
                      <div className="staff-avatar chef-av">👨‍🍳</div>
                      <div className="staff-info-col">
                        <strong>{user.name}</strong>
                        <small>{user.email}</small>
                      </div>
                      <div className="staff-row-actions">
                        <button
                          className={`active-toggle-btn ${user.active ? 'active' : 'inactive'}`}
                          onClick={() => handleToggleActive(user)}
                          title="Toggle Active / Disabled"
                        >
                          {user.active ? <FiUserCheck size={14} /> : <FiUserX size={14} />}
                        </button>
                        <button
                          className="icon-action-btn delete"
                          onClick={() => handleDeleteStaff(user.id, user.name)}
                          title="Delete Account"
                        >
                          <FiTrash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Waiters Column */}
            <div className="staff-section-card">
              <div className="staff-card-header">
                <h3>🧑‍🍽️ Waitstaff Team ({waiters.length})</h3>
                <span className="role-chip waiter">WAITER ROLE</span>
              </div>
              <div className="staff-list">
                {waiters.length === 0 ? (
                  <div className="empty-staff">No waitstaff registered</div>
                ) : (
                  waiters.map(user => (
                    <div key={user.id} className={`staff-row ${!user.active ? 'disabled' : ''}`}>
                      <div className="staff-avatar waiter-av">🧑‍🍽️</div>
                      <div className="staff-info-col">
                        <strong>{user.name}</strong>
                        <small>{user.email}</small>
                      </div>
                      <div className="staff-row-actions">
                        <button
                          className={`active-toggle-btn ${user.active ? 'active' : 'inactive'}`}
                          onClick={() => handleToggleActive(user)}
                          title="Toggle Active / Disabled"
                        >
                          {user.active ? <FiUserCheck size={14} /> : <FiUserX size={14} />}
                        </button>
                        <button
                          className="icon-action-btn delete"
                          onClick={() => handleDeleteStaff(user.id, user.name)}
                          title="Delete Account"
                        >
                          <FiTrash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Add Staff Modal */}
      {showAddModal && (
        <div className="modal-backdrop">
          <div className="modal-card animate-scale-up">
            <div className="modal-header">
              <h3>Register Staff Account</h3>
              <button className="modal-close-btn" onClick={() => setShowAddModal(false)}><FiX size={20} /></button>
            </div>

            <form onSubmit={handleAddStaff} className="modal-form">
              <div className="form-group">
                <label>Full Name</label>
                <div className="input-with-icon">
                  <FiUser size={16} className="input-ic" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. John Doe"
                    value={staffForm.name}
                    onChange={e => setStaffForm({ ...staffForm, name: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <div className="input-with-icon">
                  <FiMail size={16} className="input-ic" />
                  <input
                    type="email"
                    required
                    placeholder="chef2@smartdine.com"
                    value={staffForm.email}
                    onChange={e => setStaffForm({ ...staffForm, email: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Password</label>
                <div className="input-with-icon">
                  <FiLock size={16} className="input-ic" />
                  <input
                    type="password"
                    required
                    placeholder="Set initial password"
                    value={staffForm.password}
                    onChange={e => setStaffForm({ ...staffForm, password: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Role</label>
                <select
                  value={staffForm.role}
                  onChange={e => setStaffForm({ ...staffForm, role: e.target.value })}
                >
                  <option value="CHEF">👨‍🍳 Kitchen Chef</option>
                  <option value="WAITER">🧑‍🍽️ Waitstaff</option>
                </select>
              </div>

              <div className="modal-actions">
                <button type="button" className="admin-btn secondary" onClick={() => setShowAddModal(false)}>Cancel</button>
                <button type="submit" className="admin-btn primary">Create Account</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
