import React, { useState, useEffect } from 'react';
import { BarChartIcon, UsersIcon, TimerIcon, TrendingUpIcon, NewIcon } from '../Components/Icons';
import RevenueChatBot from '../Components/RevenueChatBot';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalMembers: 0, totalTrainers: 0, totalRevenue: '₹0',
    gymRevenue: '₹0', trainerRevenue: '₹0',
    expiringSoon: 0, recentMembers: [], popularPlans: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      const userString = localStorage.getItem('user');
      // If no user is logged in, stop loading and show nothing
      if (!userString || userString === "undefined") {
        setLoading(false);
        return;
      }
      try {
        const parsedUser = JSON.parse(userString);
        setUser(parsedUser);
        const response = await fetch('/api/stats/dashboard', {
          headers: { 'Authorization': `Bearer ${parsedUser.token}` }
        });
        const data = await response.json();
        if (response.ok) { setStats(data); }
        else { setError(data.message || 'Failed to load dashboard stats.'); }
      } catch (error) {
        setError('Network error. Make sure the server is running.');
      } finally { setLoading(false); }
    };
    fetchStats();
  }, []);

  if (loading) return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)' }}>
      <div style={{ color: 'var(--amber)', fontSize: '1.25rem', fontWeight: 900, letterSpacing: '0.15em' }}>
        CALCULATING ANALYTICS...
      </div>
    </div>
  );

  if (error) return (
    <div style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)', gap: '1rem', padding: '2rem' }}>
      <div style={{ width: 64, height: 64, borderRadius: '1rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444' }}>
        <BarChartIcon size={28} />
      </div>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--text-primary)', margin: 0 }}>Dashboard Unavailable</h2>
      <p style={{ color: 'var(--text-muted)', margin: 0, textAlign: 'center', maxWidth: 400 }}>{error}</p>
      <p style={{ color: 'var(--text-subtle)', fontSize: '0.8rem', margin: 0 }}>If you are a trainer, make sure your trainer profile is set up by an owner or admin.</p>
    </div>
  );

  return (
    <div style={{ minHeight: '80vh', background: 'var(--bg-base)', padding: '2.5rem' }}>
      <header style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 900, margin: '0 0 0.35rem', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
          GYM <span style={{ color: 'var(--amber)' }}>ANALYTICS</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', margin: 0 }}>Total overview of your fitness empire's performance.</p>
      </header>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
        <StatCard icon={<UsersIcon size={24} />} label={user?.role === 'trainer' ? "My Customers" : "Total Members"} value={stats.totalMembers} trend="+12%" />
        <StatCard icon={<BarChartIcon size={24} />} label={user?.role === 'trainer' ? "Profile Status" : "Staff Trainers"} value={user?.role === 'trainer' ? "ACTIVE" : stats.totalTrainers} trend="Stable" />
        <StatCard icon={<TrendingUpIcon size={24} />} label={user?.role === 'trainer' ? "Personal Revenue" : "Total Revenue"} value={stats.totalRevenue} trend="+8.2%" />
        <StatCard icon={<TimerIcon size={24} />} label="Expiring Soon" value={stats.expiringSoon} trend="Requires Action" color="red" />
      </div>

      {(user?.role === 'admin' || user?.role === 'owner') && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '2.5rem' }}>
          <div className="glass" style={{ padding: '1.5rem', borderRadius: '1.25rem', borderLeft: '4px solid var(--amber)' }}>
            <p style={{ fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.2em', color: 'var(--text-subtle)', margin: '0 0 0.25rem' }}>Gym Fee Revenue</p>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--text-primary)', margin: 0 }}>{stats.gymRevenue}</h3>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', margin: '0.25rem 0 0' }}>Base Membership Fees</p>
          </div>
          <div className="glass" style={{ padding: '1.5rem', borderRadius: '1.25rem', borderLeft: '4px solid #10b981' }}>
            <p style={{ fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.2em', color: 'var(--text-subtle)', margin: '0 0 0.25rem' }}>Trainer Plan Revenue</p>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--text-primary)', margin: 0 }}>{stats.trainerRevenue}</h3>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', margin: '0.25rem 0 0' }}>Extra Training Services</p>
          </div>
        </div>
      )}

      {/* Charts section */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {/* Recent signups */}
        <section className="glass" style={{ borderRadius: '1.5rem', padding: '1.75rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 1.25rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <NewIcon size={18} style={{ color: 'var(--amber)' }} />
            {user?.role === 'trainer' ? "Recent Bookings" : "Recent Signups"}
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {stats.recentMembers.length > 0 ? stats.recentMembers.map((member) => (
              <div key={member._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.875rem 1rem', borderRadius: '1rem', background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ width: 40, height: 40, borderRadius: '0.75rem', background: 'var(--amber-glow)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: 'var(--amber)' }}>
                    {member.name[0]}
                  </div>
                  <div>
                    <p style={{ fontWeight: 700, color: 'var(--text-primary)', margin: 0, fontSize: '0.875rem' }}>{member.name}</p>
                    <p style={{ fontSize: '0.65rem', color: 'var(--text-subtle)', margin: 0, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                      {new Date(member.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <span className="badge badge-green">Verified</span>
              </div>
            )) : <p style={{ color: 'var(--text-subtle)', textAlign: 'center', padding: '2rem 0', fontStyle: 'italic' }}>No recent members found.</p>}
          </div>
        </section>

        {/* Popular plans */}
        <section className="glass" style={{ borderRadius: '1.5rem', padding: '1.75rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 1.25rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <TrendingUpIcon size={18} style={{ color: 'var(--amber)' }} /> Popular Programs
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '0.5rem' }}>
            {stats.popularPlans.length > 0 ? stats.popularPlans.map((plan, idx) => (
              <div key={idx}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--text-primary)' }}>{plan.name}</span>
                  <span style={{ color: 'var(--text-muted)' }}>{plan.percentage}%</span>
                </div>
                <div style={{ width: '100%', height: 8, background: 'var(--bg-elevated)', borderRadius: 999, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${plan.percentage}%`, background: 'linear-gradient(90deg, var(--amber-dark), var(--amber))', borderRadius: 999, transition: 'width 1s ease' }} />
                </div>
              </div>
            )) : <p style={{ color: 'var(--text-subtle)', textAlign: 'center', padding: '2rem 0', fontStyle: 'italic' }}>No subscription data yet.</p>}
          </div>
        </section>
      </div>

      {/* Revenue AI Assistant — owner/admin/trainer only */}
      {(user?.role === 'admin' || user?.role === 'owner' || user?.role === 'trainer') && <RevenueChatBot />}
    </div>
  );
};

const StatCard = ({ icon, label, value, trend, color = 'green' }) => (
  <div className="stat-card">
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
      <div style={{ width: 52, height: 52, borderRadius: '0.875rem', background: 'var(--bg-elevated)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--amber)' }}>
        {icon}
      </div>
      <span className={`badge ${color === 'red' ? 'badge-red' : 'badge-green'}`}>{trend}</span>
    </div>
    <p style={{ fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.2em', color: 'var(--text-subtle)', margin: '0 0 0.35rem' }}>{label}</p>
    <h3 style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--text-primary)', margin: 0 }}>{value}</h3>
  </div>
);

export default Dashboard;
