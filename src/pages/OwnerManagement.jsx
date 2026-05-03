import React, { useState, useEffect } from 'react';
import { CrownIcon, TrashIcon, AlertIcon } from '../Components/Icons';

const OwnerManagement = () => {
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', password: '', role: 'owner' });
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    setCurrentUser(user);
    if (user && user.role === 'admin') { fetchOwners(user); }
    else { window.location.href = "/"; /* Kick out non-admins */ }
  }, []);

  const fetchOwners = async (user) => {
    try {
      const response = await fetch('/api/users/owners', { headers: { 'Authorization': `Bearer ${user.token}` } });
      const data = await response.json();
      if (Array.isArray(data)) { setOwners(data); }
    } catch (error) { console.error("Fetch error", error); }
    finally { setLoading(false); }
  };

  const handleInputChange = (e) => setFormData({...formData, [e.target.name]: e.target.value});

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/users/admin/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${currentUser.token}` },
        body: JSON.stringify(formData)
      });
      if (response.ok) {
        setShowModal(false);
        setFormData({ name: '', email: '', phone: '', password: '', role: 'owner' });
        fetchOwners(currentUser);
      } else { const error = await response.json(); alert(error.message); }
    } catch (error) { alert("Error adding owner"); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this Owner account? Everything associated will be lost.")) return;
    try {
      const response = await fetch(`/api/users/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${currentUser.token}` } });
      if (response.ok) fetchOwners(currentUser);
    } catch (error) { alert("Delete failed"); }
  };

  if (loading) return <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)' }}><p style={{ color: 'var(--text-muted)', fontWeight: 700 }}>Loading Owners...</p></div>;

  return (
    <div style={{ minHeight: '80vh', background: 'var(--bg-base)', padding: '2.5rem' }}>
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 style={{ fontSize: '2.25rem', fontWeight: 900, color: 'var(--text-primary)', margin: '0 0 0.35rem', letterSpacing: '-0.02em' }}>Owner Management</h1>
          <p style={{ fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.2em', color: '#ef4444', margin: 0 }}>Admin Security Clearance Required</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary" style={{ background: 'linear-gradient(135deg,#ef4444,#b91c1c)', boxShadow: '0 4px 20px rgba(239,68,68,0.25)' }}>
          + Authorize Owner
        </button>
      </div>

      <div className="glass" style={{ borderRadius: '1.5rem', overflow: 'hidden' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Owner Name</th>
              <th>Contact Detail</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {owners.length === 0 ? (
              <tr><td colSpan="4" style={{ textAlign: 'center', padding: '5rem', color: 'var(--text-subtle)', fontStyle: 'italic' }}>No owners found.</td></tr>
            ) : owners.map(owner => (
              <tr key={owner._id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: 38, height: 38, borderRadius: '0.75rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, color: '#ef4444', fontSize: '0.875rem', flexShrink: 0 }}>
                      {owner.name[0]}
                    </div>
                    <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{owner.name}</span>
                  </div>
                </td>
                <td>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{owner.email}</div>
                  <div style={{ color: 'var(--text-subtle)', fontSize: '0.7rem' }}>{owner.phone}</div>
                </td>
                <td><span className="badge badge-purple">{owner.role}</span></td>
                <td style={{ textAlign: 'right' }}>
                  <button onClick={() => handleDelete(owner._id)} style={{ padding: '0.4rem 0.875rem', borderRadius: '0.6rem', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444', fontWeight: 700, fontSize: '0.75rem', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <TrashIcon size={13} /> Revoke
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div className="glass" style={{ width: '100%', maxWidth: 520, borderRadius: '1.5rem', padding: '2rem', borderColor: 'rgba(239,68,68,0.25)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '1.25rem', marginBottom: '1.5rem' }}>
              <div style={{ width: 52, height: 52, borderRadius: '0.875rem', background: 'rgba(239,68,68,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444' }}>
                <CrownIcon size={26} />
              </div>
              <div>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--text-primary)', margin: '0 0 0.2rem' }}>Authorize Owner</h2>
                <p style={{ fontSize: '0.65rem', color: '#ef4444', margin: 0, textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: 700 }}>Grants high-level platform access</p>
              </div>
            </div>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {[{n:'name',l:'Full Name',t:'text'},{n:'email',l:'Email',t:'email'},{n:'phone',l:'Phone',t:'text'},{n:'password',l:'Temp Password',t:'password'}].map(f => (
                <div key={f.n}>
                  <label style={{ display: 'block', fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>{f.l}</label>
                  <input type={f.t} name={f.n} value={formData[f.n]} onChange={handleInputChange} required className="form-input" />
                </div>
              ))}
              <div style={{ display: 'flex', gap: '0.75rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
                <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center', padding: '0.875rem', background: 'linear-gradient(135deg,#ef4444,#b91c1c)', boxShadow: '0 4px 20px rgba(239,68,68,0.25)' }}>Authorize</button>
                <button type="button" onClick={() => setShowModal(false)} className="btn-outline" style={{ padding: '0.875rem 1.5rem' }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OwnerManagement;
