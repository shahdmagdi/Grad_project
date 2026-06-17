import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import API from '../../services/api';
import logo from '../../assets/images/RSlogo2.png';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [pendingDoctors, setPendingDoctors] = useState([]);
  const [allDoctors,     setAllDoctors]     = useState([]);
  const [activeTab,      setActiveTab]      = useState('pending');
  const [notification,   setNotification]   = useState(null);
  const [loading,        setLoading]        = useState(true);

  useEffect(() => { fetchDoctors(); }, []);

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const [pendingRes, allRes] = await Promise.all([
        API.get('/admin/doctors/pending'),
        API.get('/admin/doctors'),
      ]);
      if (pendingRes.data.success) setPendingDoctors(pendingRes.data.doctors || []);
      if (allRes.data.success)     setAllDoctors(allRes.data.doctors || []);
    } catch (error) {
      console.error('Error fetching doctors:', error);
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleApprove = async (doctorId) => {
    try {
      const res = await API.put(`/admin/doctors/${doctorId}/approve`, {});
      if (res.data.success) { fetchDoctors(); showNotification('Doctor approved successfully!'); }
    } catch (error) {
      showNotification(error.response?.data?.message || 'Failed to approve doctor', 'error');
    }
  };

  const handleReject = async (doctorId) => {
    try {
      const res = await API.put(`/admin/doctors/${doctorId}/reject`, {});
      if (res.data.success) { fetchDoctors(); showNotification('Doctor has been rejected.'); }
    } catch (error) {
      showNotification(error.response?.data?.message || 'Failed to reject doctor', 'error');
    }
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  const initials = (name) =>
    (name || 'A').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  const statusBadge = (status) => {
    const map = {
      pending:  { bg: '#fef3c7', color: '#92400e', label: 'Pending' },
      verified: { bg: '#d1fae5', color: '#065f46', label: 'Verified' },
      rejected: { bg: '#fee2e2', color: '#991b1b', label: 'Rejected' },
    };
    const s = map[status] || map.pending;
    return (
      <span style={{
        padding: '4px 12px', borderRadius: 99, fontSize: 12, fontWeight: 700,
        backgroundColor: s.bg, color: s.color, letterSpacing: '0.04em',
        textTransform: 'uppercase',
      }}>
        {s.label}
      </span>
    );
  };

  const DoctorRow = ({ doctor, showActions }) => (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '18px 28px', borderBottom: '1px solid rgba(15,23,42,0.05)',
      transition: 'background 0.15s',
    }}
      onMouseEnter={e => e.currentTarget.style.background = '#f8faff'}
      onMouseLeave={e => e.currentTarget.style.background = 'white'}
    >
      {/* Avatar + Info */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{
          width: 44, height: 44, borderRadius: '50%', flexShrink: 0,
          background: 'linear-gradient(135deg,#2563eb,#1d4ed8)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'white', fontSize: 14, fontWeight: 700,
          boxShadow: '0 2px 8px rgba(37,99,235,0.3)',
        }}>
          {initials(doctor.full_name)}
        </div>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', marginBottom: 3 }}>
            {doctor.full_name}
          </div>
          <div style={{ fontSize: 13, color: '#475569', marginBottom: 2 }}>
            {doctor.email}
          </div>
          <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 4 }}>
            {doctor.phone_number}
          </div>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            fontSize: 12, fontWeight: 600, color: '#2563eb',
            background: '#eff6ff', padding: '3px 10px', borderRadius: 99,
          }}>
            🏥 {doctor.specialization} — {doctor.hospital}
          </div>
        </div>
      </div>

      {/* Actions or Badge */}
      {showActions ? (
        <div style={{ display: 'flex', gap: 10, flexShrink: 0 }}>
          <button
            onClick={() => handleApprove(doctor.doctor_id)}
            style={{
              padding: '9px 20px',
              background: 'linear-gradient(135deg,#10b981,#059669)',
              color: 'white', border: 'none', borderRadius: 10,
              fontSize: 13, fontWeight: 700, cursor: 'pointer',
              fontFamily: "'DM Sans', sans-serif",
              boxShadow: '0 2px 8px rgba(16,185,129,0.3)',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-1px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
          >
            ✓ Approve
          </button>
          <button
            onClick={() => handleReject(doctor.doctor_id)}
            style={{
              padding: '9px 20px',
              background: 'white',
              color: '#ef4444', border: '1.5px solid #fecaca', borderRadius: 10,
              fontSize: 13, fontWeight: 700, cursor: 'pointer',
              fontFamily: "'DM Sans', sans-serif",
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = '#fee2e2'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'white'; }}
          >
            ✕ Reject
          </button>
        </div>
      ) : (
        <div style={{ flexShrink: 0 }}>
          {statusBadge(doctor.verification_status)}
        </div>
      )}
    </div>
  );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=DM+Serif+Display:ital@0;1&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'DM Sans', sans-serif; background: #f8faff; }
      `}</style>

      {/* Notification toast */}
      {notification && (
        <div style={{
          position: 'fixed', top: 24, right: 24, zIndex: 9999,
          padding: '14px 22px', borderRadius: 12,
          background: notification.type === 'error'
            ? 'linear-gradient(135deg,#ef4444,#dc2626)'
            : 'linear-gradient(135deg,#10b981,#059669)',
          color: 'white', fontSize: 14, fontWeight: 600,
          boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
          animation: 'slideIn 0.25s ease',
        }}>
          {notification.type === 'error' ? '⚠️' : '✓'} {notification.message}
        </div>
      )}

      <div style={{ minHeight: '100vh', background: '#f8faff', fontFamily: "'DM Sans', sans-serif" }}>

        {/* ── Header ── */}
        <header style={{
          background: 'linear-gradient(160deg,#0a1628 0%,#0f2040 50%,#112240 100%)',
          padding: '0 40px', height: 68,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          boxShadow: '0 4px 24px rgba(6,13,31,0.18)',
          position: 'sticky', top: 0, zIndex: 100,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <img src={logo} alt="logo" style={{ width: 36, height: 36, objectFit: 'contain', borderRadius: 8 }} />
            <span style={{
              fontFamily: "'DM Serif Display', serif",
              fontSize: 18, color: 'white', letterSpacing: '0.01em',
            }}>
              Rossy Resilience
            </span>
            <span style={{
              marginLeft: 8, fontSize: 11, fontWeight: 700,
              background: 'rgba(37,99,235,0.3)', color: '#93c5fd',
              padding: '3px 10px', borderRadius: 99, letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}>
              Admin
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 36, height: 36, borderRadius: '50%',
                background: 'linear-gradient(135deg,#2563eb,#1d4ed8)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'white', fontSize: 13, fontWeight: 700,
                boxShadow: '0 2px 8px rgba(37,99,235,0.4)',
              }}>
                {initials(user?.full_name || 'Admin')}
              </div>
              <span style={{ color: 'rgba(255,255,255,0.75)', fontSize: 14, fontWeight: 500 }}>
                {user?.full_name || 'System Admin'}
              </span>
            </div>
            <button
              onClick={handleLogout}
              style={{
                padding: '8px 18px',
                background: 'rgba(239,68,68,0.15)',
                color: '#fca5a5', border: '1px solid rgba(239,68,68,0.3)',
                borderRadius: 10, fontSize: 13, fontWeight: 600,
                cursor: 'pointer', fontFamily: "'DM Sans', sans-serif",
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.25)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.15)'}
            >
              Sign out
            </button>
          </div>
        </header>

        {/* ── Main ── */}
        <main style={{ padding: '40px 44px', maxWidth: 1100, margin: '0 auto' }}>

          {/* Page title */}
          <div style={{ marginBottom: 32 }}>
            <h1 style={{
              fontFamily: "'DM Serif Display', serif",
              fontSize: 30, color: '#0f172a', marginBottom: 6,
            }}>
              Admin Dashboard
            </h1>
            <p style={{ fontSize: 14, color: '#64748b' }}>
              Manage doctor registrations and account approvals
            </p>
          </div>

          {/* Stats row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 20, marginBottom: 32 }}>
            {[
              { label: 'Total Doctors', value: allDoctors.length, icon: '👨‍⚕️', color: '#2563eb', bg: '#eff6ff' },
              { label: 'Pending Approval', value: pendingDoctors.length, icon: '⏳', color: '#f59e0b', bg: '#fffbeb' },
              { label: 'Verified Doctors', value: allDoctors.filter(d => d.verification_status === 'verified').length, icon: '✓', color: '#10b981', bg: '#ecfdf5' },
            ].map(s => (
              <div key={s.label} style={{
                background: 'white', borderRadius: 16, padding: '22px 24px',
                border: '1px solid rgba(15,23,42,0.06)',
                boxShadow: '0 1px 4px rgba(15,23,42,0.06)',
                display: 'flex', alignItems: 'center', gap: 16,
              }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 12,
                  background: s.bg, color: s.color,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 20, flexShrink: 0,
                }}>
                  {s.icon}
                </div>
                <div>
                  <div style={{
                    fontFamily: "'DM Serif Display', serif",
                    fontSize: 32, color: '#0f172a', lineHeight: 1, marginBottom: 4,
                  }}>
                    {loading ? '—' : s.value}
                  </div>
                  <div style={{ fontSize: 13, color: '#64748b', fontWeight: 500 }}>{s.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            {[
              { key: 'pending', label: 'Pending Doctors', count: pendingDoctors.length },
              { key: 'all',     label: 'All Doctors',     count: allDoctors.length },
            ].map(tab => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '10px 20px', borderRadius: 11, fontSize: 13, fontWeight: 700,
                    cursor: 'pointer', transition: 'all 0.2s',
                    border: active ? 'none' : '1.5px solid #e2e8f0',
                    background: active
                      ? 'linear-gradient(135deg,#0f172a,#1e293b)'
                      : 'white',
                    color: active ? 'white' : '#475569',
                    boxShadow: active ? '0 2px 10px rgba(15,23,42,0.2)' : 'none',
                    fontFamily: "'DM Sans', sans-serif",
                  }}
                >
                  {tab.label}
                  <span style={{
                    fontSize: 11, fontWeight: 700,
                    background: active ? 'rgba(255,255,255,0.2)' : '#f1f5f9',
                    color: active ? 'white' : '#64748b',
                    padding: '1px 8px', borderRadius: 99,
                  }}>
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Card */}
          <div style={{
            background: 'white', borderRadius: 16,
            border: '1px solid rgba(15,23,42,0.06)',
            boxShadow: '0 1px 4px rgba(15,23,42,0.06)',
            overflow: 'hidden',
          }}>
            {/* Card header */}
            <div style={{
              padding: '18px 28px',
              borderBottom: '1px solid rgba(15,23,42,0.06)',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              background: '#fafbff',
            }}>
              <h2 style={{
                fontFamily: "'DM Serif Display', serif",
                fontSize: 18, color: '#0f172a',
              }}>
                {activeTab === 'pending' ? 'Pending Doctor Approvals' : 'All Doctors'}
              </h2>
              <span style={{
                background: activeTab === 'pending' && pendingDoctors.length > 0
                  ? 'linear-gradient(135deg,#f59e0b,#d97706)'
                  : 'linear-gradient(135deg,#2563eb,#1d4ed8)',
                color: 'white', padding: '3px 12px', borderRadius: 99,
                fontSize: 13, fontWeight: 700,
                boxShadow: '0 2px 6px rgba(37,99,235,0.2)',
              }}>
                {activeTab === 'pending' ? pendingDoctors.length : allDoctors.length}
              </span>
            </div>

            {/* List */}
            {loading ? (
              <div style={{ padding: 48, textAlign: 'center', color: '#94a3b8', fontSize: 14 }}>
                Loading…
              </div>
            ) : (
              <>
                {activeTab === 'pending' && (
                  pendingDoctors.length > 0
                    ? pendingDoctors.map(d => <DoctorRow key={d.doctor_id} doctor={d} showActions={true} />)
                    : (
                      <div style={{ padding: '56px 20px', textAlign: 'center', color: '#94a3b8' }}>
                        <div style={{ fontSize: 44, marginBottom: 12 }}>✓</div>
                        <p style={{ fontSize: 15, fontWeight: 600, color: '#64748b', marginBottom: 6 }}>
                          No pending approvals
                        </p>
                        <p style={{ fontSize: 13 }}>All doctor registrations have been reviewed.</p>
                      </div>
                    )
                )}
                {activeTab === 'all' && (
                  allDoctors.length > 0
                    ? allDoctors.map(d => <DoctorRow key={d.doctor_id} doctor={d} showActions={false} />)
                    : (
                      <div style={{ padding: '56px 20px', textAlign: 'center', color: '#94a3b8' }}>
                        <div style={{ fontSize: 44, marginBottom: 12 }}>👨‍⚕️</div>
                        <p style={{ fontSize: 15, fontWeight: 600, color: '#64748b' }}>No doctors found</p>
                      </div>
                    )
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </>
  );
};

export default AdminDashboard;