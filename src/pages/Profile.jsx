import React, { useState, useEffect } from 'react';
import { UserIcon, LockIcon } from '../Components/Icons';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) { navigate('/login'); }
    else { setFormData(prev => ({ ...prev, name: user.name || '', email: user.email || '', phone: user.phone || '' })); }
  }, [navigate]);

  const onChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setMessage('');
    if (formData.password !== formData.confirmPassword) { alert("Passwords do not match"); setLoading(false); return; }
    const user = JSON.parse(localStorage.getItem('user'));
    try {
      const response = await fetch('/api/users/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` },
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      if (response.ok) { localStorage.setItem('user', JSON.stringify(data)); setMessage('Profile updated successfully!'); }
      else { alert(data.message || 'Failed to update profile'); }
    } catch { alert('Something went wrong!'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '80vh', background: 'var(--bg-base)', padding: '2.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="glass" style={{ width: '100%', maxWidth: 640, borderRadius: '1.5rem', padding: '2.5rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ width: 72, height: 72, borderRadius: '1.25rem', margin: '0 auto 1rem', background: 'var(--amber-glow)', border: '1px solid rgba(245,158,11,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--amber)' }}>
            <UserIcon size={36} />
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--text-primary)', margin: '0 0 0.3rem', letterSpacing: '-0.02em' }}>Account Settings</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.875rem' }}>Manage your professional gym profile</p>
        </div>

        {message && (
          <div style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)', color: '#22c55e', padding: '0.875rem', borderRadius: '0.875rem', textAlign: 'center', fontWeight: 700, marginBottom: '1.5rem', fontSize: '0.875rem' }}>
            {message}
          </div>
        )}

        <form onSubmit={onSubmit}>
          {/* Personal Info Section */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.2em', color: 'var(--amber)', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1.25rem' }}>
            <UserIcon size={13} /> Personal Info
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
            <Field label="Full Name" name="name" value={formData.name} onChange={onChange} />
            <Field label="Email Address" name="email" type="email" value={formData.email} onChange={onChange} />
            <Field label="Phone Number" name="phone" value={formData.phone} onChange={onChange} style={{ gridColumn: '1 / -1' }} />
          </div>

          {/* Security Section */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.2em', color: 'var(--amber)', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1.25rem' }}>
            <LockIcon size={13} /> Security
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
            <Field label="New Password" name="password" type="password" placeholder="••••••••" value={formData.password} onChange={onChange} />
            <Field label="Confirm Password" name="confirmPassword" type="password" placeholder="••••••••" value={formData.confirmPassword} onChange={onChange} />
          </div>

          <button disabled={loading} type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.9rem', fontSize: '0.9rem' }}>
            {loading ? 'Saving...' : 'Save Profile Details'}
          </button>
        </form>
      </div>
    </div>
  );
};

const Field = ({ label, name, value, type = 'text', placeholder, onChange, style = {} }) => (
  <div style={style}>
    <label style={{ display: 'block', fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>{label}</label>
    <input type={type} name={name} value={value} onChange={onChange} placeholder={placeholder} className="form-input" />
  </div>
);

export default Profile;
