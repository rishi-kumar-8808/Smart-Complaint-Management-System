import { useState, useEffect, useCallback } from 'react';
import './Dashboard.css';

const Dashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState({ total: 0, resolved: 0, pending: 0 });
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);

  const API_BASE = '/api/complaints';

  const fetchComplaints = useCallback(async () => {
    try {
      const res = await fetch(API_BASE);
      if (res.ok) {
        const data = await res.json();
        setComplaints(data);
      }
    } catch (err) {
      console.error('Failed to fetch complaints:', err);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/stats`);
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  }, []);

  const loadData = useCallback(async () => {
    await Promise.all([fetchComplaints(), fetchStats()]);
  }, [fetchComplaints, fetchStats]);

  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      await loadData();
      if (!cancelled) setLoading(false);
    };
    init();
    return () => { cancelled = true; };
  }, [loadData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description })
      });
      if (res.ok) {
        setTitle('');
        setDescription('');
        setShowForm(false);
        loadData();
      }
    } catch (err) {
      console.error('Failed to create complaint:', err);
    }
  };

  const handleResolve = async (id) => {
    try {
      const complaint = complaints.find(c => c.id === id);
      const res = await fetch(`${API_BASE}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...complaint, status: 'Resolved' })
      });
      if (res.ok) loadData();
    } catch (err) {
      console.error('Failed to resolve complaint:', err);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
      if (res.ok) loadData();
    } catch (err) {
      console.error('Failed to delete complaint:', err);
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="logo">Smart Complaint System</div>
        <nav className="nav-links">
          <a href="#">Home</a>
          <a href="#">My Complaints</a>
          <a href="#">Profile</a>
          <button className="btn-logout">Logout</button>
        </nav>
      </header>

      <main className="dashboard-main">
        <section className="welcome-section">
          <h1>Welcome to the Dashboard</h1>
          <p>Easily track, manage, and resolve your issues in real-time.</p>
          <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ Log a New Complaint'}
          </button>
        </section>

        {showForm && (
          <section className="form-section">
            <form onSubmit={handleSubmit} className="complaint-form">
              <h2>New Complaint</h2>
              <div className="form-group">
                <label htmlFor="complaint-title">Title</label>
                <input
                  id="complaint-title"
                  type="text"
                  placeholder="Brief summary of your issue..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="complaint-desc">Description</label>
                <textarea
                  id="complaint-desc"
                  placeholder="Provide details about the issue..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows="4"
                />
              </div>
              <button type="submit" className="btn-submit">Submit Complaint</button>
            </form>
          </section>
        )}

        <section className="stats-section">
          <div className="stat-card">
            <h3>Total Complaints</h3>
            <div className="stat-value">{loading ? '...' : stats.total}</div>
          </div>
          <div className="stat-card">
            <h3>Resolved</h3>
            <div className="stat-value text-green">{loading ? '...' : stats.resolved}</div>
          </div>
          <div className="stat-card">
            <h3>Pending</h3>
            <div className="stat-value text-orange">{loading ? '...' : stats.pending}</div>
          </div>
        </section>

        <section className="complaints-list">
          <h2>All Complaints</h2>
          {loading ? (
            <p className="loading-text">Loading complaints...</p>
          ) : complaints.length === 0 ? (
            <p className="empty-text">No complaints yet. Click "Log a New Complaint" to get started!</p>
          ) : (
            complaints.map((complaint) => (
              <div key={complaint.id} className="complaint-item">
                <div className="complaint-info">
                  <span className={`status-badge ${complaint.status === 'Resolved' ? 'resolved' : 'pending'}`}>
                    {complaint.status === 'Resolved' ? '✓' : '⏳'}
                  </span>
                  <div className="complaint-details">
                    <h4>{complaint.title}</h4>
                    {complaint.description && <p>{complaint.description}</p>}
                    <span className="complaint-meta">
                      {complaint.status} • {complaint.createdAt ? new Date(complaint.createdAt).toLocaleString() : 'Just now'}
                    </span>
                  </div>
                </div>
                <div className="complaint-actions">
                  {complaint.status !== 'Resolved' && (
                    <button className="btn-resolve" onClick={() => handleResolve(complaint.id)}>
                      Resolve
                    </button>
                  )}
                  <button className="btn-delete" onClick={() => handleDelete(complaint.id)}>
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      </main>
    </div>
  );
};

export default Dashboard;
