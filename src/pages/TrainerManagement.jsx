import React, { useState, useEffect } from 'react';
import { UserIcon, MailIcon, PhoneIcon, StarIcon, EditIcon, TrashIcon, AlertIcon, GradCapIcon, WrenchIcon } from '../Components/Icons';

const TrainerManagement = () => {
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', specialization: '', experience: '', image: ''
  });

  const fetchTrainers = async () => {
    setLoading(true); setError('');
    try {
      const response = await fetch('/api/trainers');
      const data = await response.json();
      if (response.ok && Array.isArray(data)) { setTrainers(data); }
      else { setError(data.message || 'Failed to load trainers.'); setTrainers([]); }
    } catch { setError('Network error. Make sure the server is running.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchTrainers(); }, []);

  const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
  const resetForm = () => { setFormData({ name: '', email: '', phone: '', specialization: '', experience: '', image: '' }); setEditingId(null); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const user = JSON.parse(localStorage.getItem('user'));
    const method = editingId ? 'PUT' : 'POST';
    const url = editingId ? `/api/trainers/${editingId}` : '/api/trainers';
    try {
      const response = await fetch(url, { method, headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` }, body: JSON.stringify(formData) });
      if (response.ok) { setShowModal(false); resetForm(); fetchTrainers(); }
      else { const err = await response.json(); alert(err.message || 'Operation failed'); }
    } catch { alert('Error saving trainer'); }
  };

  const handleEdit = (trainer) => {
    setFormData({ name: trainer.name, email: trainer.email, phone: trainer.phone, specialization: trainer.specialization, experience: trainer.experience, image: trainer.image || '' });
    setEditingId(trainer._id); setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure?')) return;
    const user = JSON.parse(localStorage.getItem('user'));
    try {
      const response = await fetch(`/api/trainers/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${user.token}` } });
      if (response.ok) fetchTrainers();
    } catch { alert('Delete failed'); }
  };

  return (
    <div style={{ minHeight: '80vh', background: 'var(--bg-base)', padding: '2.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2.25rem', fontWeight: 900, color: 'var(--text-primary)', margin: '0 0 0.35rem', letterSpacing: '-0.02em' }}>Trainer Management</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>Add, edit, or remove elite trainers</p>
        </div>
        <button onClick={() => { resetForm(); setShowModal(true); }} className="btn-primary">
          + Add Trainer
        </button>
      </div>

      {loading && <div style={{ textAlign: 'center', padding: '5rem', color: 'var(--text-muted)' }}>Loading Trainers...</div>}
      {error && (
        <div style={{ textAlign: 'center', padding: '5rem', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
          <AlertIcon size={18} /> {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' }}>
        {trainers.map(trainer => (
          <div key={trainer._id} className="glass" style={{ borderRadius: '1.5rem', padding: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
              <div style={{ width: 60, height: 60, borderRadius: '1rem', background: 'var(--bg-elevated)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', overflow: 'hidden', flexShrink: 0 }}>
                {trainer.image ? <img src={trainer.image} alt={trainer.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <UserIcon size={28} />}
              </div>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 0.25rem' }}>{trainer.name}</h3>
                <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--amber)', margin: 0 }}>{trainer.specialization}</p>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', marginBottom: '1rem' }}>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.4rem' }}><MailIcon size={13} /> {trainer.email}</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.4rem' }}><PhoneIcon size={13} /> {trainer.phone}</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.4rem' }}><StarIcon size={13} /> {trainer.experience} Years Exp.</p>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button onClick={() => handleEdit(trainer)} style={{ flex: 1, padding: '0.6rem', borderRadius: '0.75rem', background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)', color: '#818cf8', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
                <EditIcon size={14} /> Edit
              </button>
              <button onClick={() => handleDelete(trainer._id)} style={{ flex: 1, padding: '0.6rem', borderRadius: '0.75rem', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
                <TrashIcon size={14} /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div className="glass" style={{ width: '100%', maxWidth: 640, borderRadius: '1.5rem', padding: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '1.25rem', marginBottom: '1.5rem' }}>
              <div style={{ width: 52, height: 52, borderRadius: '0.875rem', background: 'var(--amber-glow)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--amber)' }}>
                {editingId ? <WrenchIcon size={24} /> : <GradCapIcon size={24} />}
              </div>
              <div>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--text-primary)', margin: '0 0 0.2rem' }}>{editingId ? 'Edit Trainer' : 'Add New Trainer'}</h2>
                <p style={{ fontSize: '0.65rem', color: 'var(--text-subtle)', margin: 0, textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: 700 }}>Credential & Profile Management</p>
              </div>
            </div>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
                {[
                  { name: 'name', label: 'Full Name', placeholder: 'e.g. John Wick', type: 'text' },
                  { name: 'email', label: 'Email', placeholder: 'trainer@gym.com', type: 'email' },
                  { name: 'phone', label: 'Phone', placeholder: '+91 XXXXX XXXXX', type: 'text' },
                  { name: 'experience', label: 'Years of Experience', placeholder: 'e.g. 5', type: 'number' },
                ].map(f => (
                  <div key={f.name}>
                    <label style={{ display: 'block', fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>{f.label}</label>
                    <input name={f.name} type={f.type} value={formData[f.name]} placeholder={f.placeholder} onChange={handleInputChange} required className="form-input" />
                  </div>
                ))}
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>Specialization</label>
                  <input name="specialization" type="text" value={formData.specialization} placeholder="e.g. Yoga, HIIT, Bodybuilding" onChange={handleInputChange} required className="form-input" />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>Profile Image URL (Optional)</label>
                  <input name="image" type="text" value={formData.image} placeholder="https://..." onChange={handleInputChange} className="form-input" />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border)' }}>
                <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center', padding: '0.875rem' }}>{editingId ? 'Save Changes' : 'Add Trainer'}</button>
                <button type="button" onClick={() => setShowModal(false)} className="btn-outline" style={{ padding: '0.875rem 1.5rem' }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrainerManagement;
