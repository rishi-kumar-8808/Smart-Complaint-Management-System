import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import './AdminPanel.css';

const AdminPanel = ({ user, onLogout }) => {
  const [stats, setStats] = useState({ totalUsers: 0, totalComplaints: 0, resolvedComplaints: 0, pendingComplaints: 0 });
  const [users, setUsers] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/stats');
      if (res.ok) setStats(await res.json());
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  }, []);

  const fetchUsers = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/users');
      if (res.ok) setUsers(await res.json());
    } catch (err) {
      console.error('Failed to fetch users:', err);
    }
  }, []);

  const fetchComplaints = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/complaints');
      if (res.ok) setComplaints(await res.json());
    } catch (err) {
      console.error('Failed to fetch complaints:', err);
    }
  }, []);

  const loadAll = useCallback(async () => {
    await Promise.all([fetchStats(), fetchUsers(), fetchComplaints()]);
  }, [fetchStats, fetchUsers, fetchComplaints]);

  useEffect(() => {
    if (!user || user.role !== 'ADMIN') {
      navigate('/login');
      return;
    }
    let cancelled = false;
    const init = async () => {
      await loadAll();
      if (!cancelled) setLoading(false);
    };
    init();
    return () => { cancelled = true; };
  }, [user, navigate, loadAll]);

  const handleDeleteUser = async (id) => {
    try {
      const res = await fetch(`/api/admin/users/${id}`, { method: 'DELETE' });
      if (res.ok) loadAll();
    } catch (err) {
      console.error('Failed to delete user:', err);
    }
  };

  const handleDeleteComplaint = async (id) => {
    try {
      const res = await fetch(`/api/admin/complaints/${id}`, { method: 'DELETE' });
      if (res.ok) loadAll();
    } catch (err) {
      console.error('Failed to delete complaint:', err);
    }
  };

  const handleResolveComplaint = async (id) => {
    try {
      const res = await fetch(`/api/admin/complaints/${id}/resolve`, { method: 'PUT' });
      if (res.ok) loadAll();
    } catch (err) {
      console.error('Failed to resolve complaint:', err);
    }
  };

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  return (
    <div className="admin-page">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-logo">Admin Panel</div>
        <nav className="admin-nav">
          <button className={`admin-nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>
            Dashboard
          </button>
          <button className={`admin-nav-btn ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>
            Users
          </button>
          <button className={`admin-nav-btn ${activeTab === 'complaints' ? 'active' : ''}`} onClick={() => setActiveTab('complaints')}>
            Complaints
          </button>
        </nav>
        <button className="admin-logout-btn" onClick={handleLogout}>Logout</button>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <h1>{activeTab === 'dashboard' ? 'Dashboard' : activeTab === 'users' ? 'Manage Users' : 'Manage Complaints'}</h1>
          <span className="admin-badge">Admin</span>
        </header>

        {activeTab === 'dashboard' && (
          <section className="admin-stats-grid">
            <div className="admin-stat-card blue">
              <h3>Total Users</h3>
              <div className="admin-stat-value">{loading ? '...' : stats.totalUsers}</div>
            </div>
            <div className="admin-stat-card purple">
              <h3>Total Complaints</h3>
              <div className="admin-stat-value">{loading ? '...' : stats.totalComplaints}</div>
            </div>
            <div className="admin-stat-card green">
              <h3>Resolved</h3>
              <div className="admin-stat-value">{loading ? '...' : stats.resolvedComplaints}</div>
            </div>
            <div className="admin-stat-card orange">
              <h3>Pending</h3>
              <div className="admin-stat-value">{loading ? '...' : stats.pendingComplaints}</div>
            </div>
          </section>
        )}

        {activeTab === 'users' && (
          <section className="admin-table-section">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Username</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td>{u.username}</td>
                    <td><span className={`role-badge ${u.role === 'ADMIN' ? 'admin' : 'user'}`}>{u.role}</span></td>
                    <td>
                      {u.role !== 'ADMIN' && (
                        <button className="admin-table-btn delete" onClick={() => handleDeleteUser(u.id)}>Delete</button>
                      )}
                    </td>
                  </tr>
                ))}
                {users.length === 0 && !loading && (
                  <tr><td colSpan="4" className="empty-row">No users found</td></tr>
                )}
              </tbody>
            </table>
          </section>
        )}

        {activeTab === 'complaints' && (
          <section className="admin-table-section">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c) => (
                  <tr key={c.id}>
                    <td>{c.id}</td>
                    <td>{c.title}</td>
                    <td className="desc-cell">{c.description || '-'}</td>
                    <td><span className={`status-badge-admin ${c.status === 'Resolved' ? 'resolved' : 'pending'}`}>{c.status}</span></td>
                    <td className="action-cell">
                      {c.status !== 'Resolved' && (
                        <button className="admin-table-btn resolve" onClick={() => handleResolveComplaint(c.id)}>Resolve</button>
                      )}
                      <button className="admin-table-btn delete" onClick={() => handleDeleteComplaint(c.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
                {complaints.length === 0 && !loading && (
                  <tr><td colSpan="5" className="empty-row">No complaints found</td></tr>
                )}
              </tbody>
            </table>
          </section>
        )}
      </main>
    </div>
  );
};

export default AdminPanel;
