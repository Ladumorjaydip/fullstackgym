import React, { useState, useEffect } from 'react';
import { FileTextIcon, CheckIcon, EditIcon, TrashIcon } from '../Components/Icons';

const TrainerPlans = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: '', durationDays: 30, price: '', description: '', features: '' });

  useEffect(() => { fetchPlans(); }, []);

  const fetchPlans = async () => {
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      const response = await fetch('/api/trainer-plans/my', { headers: { 'Authorization': `Bearer ${user.token}` } });
      const data = await response.json();
      setPlans(Array.isArray(data) ? data : []);
    } catch (error) { console.error("Failed to fetch plans", error); }
    finally { setLoading(false); }
  };

  const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
  const resetForm = () => { setFormData({ name: '', durationDays: 30, price: '', description: '', features: '' }); setEditingId(null); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const user = JSON.parse(localStorage.getItem('user'));
    const url = editingId ? `/api/trainer-plans/${editingId}` : '/api/trainer-plans';
    const method = editingId ? 'PUT' : 'POST';
    // Convert features from string to array
    const featuresArray = formData.features.split(',').map(f => f.trim()).filter(f => f);
    try {
      const response = await fetch(url, {
        method, headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` },
        body: JSON.stringify({ ...formData, features: featuresArray })
      });
      if (response.ok) { setShowModal(false); fetchPlans(); }
      else { const errorData = await response.json(); alert(errorData.message || "Failed to save plan"); }
    } catch (error) { alert("Error saving plan"); }
  };

  const handleEdit = (plan) => {
    setFormData({ name: plan.name, durationDays: plan.durationDays, price: plan.price, description: plan.description || '', features: plan.features.join(', ') });
    setEditingId(plan._id); setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this plan?")) return;
    const user = JSON.parse(localStorage.getItem('user'));
    try {
      const response = await fetch(`/api/trainer-plans/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${user.token}` } });
      if (response.ok) fetchPlans();
    } catch (error) { alert("Failed to delete plan"); }
  };

  return (
    <div style={{ minHeight: '80vh', background: 'var(--bg-base)', padding: '2.5rem' }}>
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 style={{ fontSize: '2.25rem', fontWeight: 900, color: 'var(--text-primary)', margin: '0 0 0.35rem', letterSpacing: '-0.02em' }}>My Training Plans</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>Create subscription packages for your clients</p>
        </div>
        <button onClick={() => { resetForm(); setShowModal(true); }} className="btn-primary">
          + Create New Plan
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '5rem', color: 'var(--text-subtle)' }}>Loading Plans...</div>
      ) : plans.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '5rem', color: 'var(--text-subtle)', fontStyle: 'italic' }}>You haven't created any plans yet.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plans.map(plan => (
            <div key={plan._id} className="glass" style={{ borderRadius: '1.5rem', padding: '1.5rem', display: 'flex', flexDirection: 'column', position: 'relative' }}>
              <div style={{ marginBottom: '0.75rem' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 0.5rem' }}>{plan.name}</h3>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <p style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--amber)', margin: 0, lineHeight: 1 }}>₹{plan.price}</p>
                  <span style={{ padding: '0.3rem 0.75rem', background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 700, borderRadius: '0.5rem', textTransform: 'uppercase' }}>
                    {plan.durationDays} Days
                  </span>
                </div>
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1rem', flexGrow: 1 }}>{plan.description}</p>
              <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginBottom: '1.25rem', padding: 0, listStyle: 'none' }}>
                {plan.features.map((feature, idx) => (
                  <li key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                    <CheckIcon size={14} style={{ color: 'var(--amber)', flexShrink: 0 }} /> {feature}
                  </li>
                ))}
              </ul>
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: 'auto' }}>
                <button onClick={() => handleEdit(plan)} style={{ flex: 1, padding: '0.65rem', borderRadius: '0.75rem', background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)', color: '#818cf8', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
                  <EditIcon size={14} /> Edit
                </button>
                <button onClick={() => handleDelete(plan._id)} style={{ flex: 1, padding: '0.65rem', borderRadius: '0.75rem', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
                  <TrashIcon size={14} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div className="glass" style={{ width: '100%', maxWidth: 560, borderRadius: '1.5rem', padding: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '1.25rem', marginBottom: '1.5rem' }}>
              <div style={{ width: 52, height: 52, borderRadius: '0.875rem', background: 'var(--amber-glow)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--amber)' }}>
                <FileTextIcon size={24} />
              </div>
              <div>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--text-primary)', margin: '0 0 0.2rem' }}>{editingId ? 'Edit Plan' : 'Create New Plan'}</h2>
                <p style={{ fontSize: '0.65rem', color: 'var(--text-subtle)', margin: 0, textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: 700 }}>Package Details</p>
              </div>
            </div>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>Plan Name</label>
                <input type="text" name="name" value={formData.name} onChange={handleInputChange} required placeholder="e.g. 1 Month Yoga Mastery" className="form-input" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>Duration (Days)</label>
                  <select name="durationDays" value={formData.durationDays} onChange={handleInputChange} className="form-input">
                    <option value="30">30 Days (1 Month)</option>
                    <option value="90">90 Days (3 Months)</option>
                    <option value="180">180 Days (6 Months)</option>
                    <option value="365">365 Days (1 Year)</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>Price (₹)</label>
                  <input type="number" name="price" value={formData.price} onChange={handleInputChange} required placeholder="e.g. 2500" className="form-input" />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>Description</label>
                <textarea name="description" value={formData.description} onChange={handleInputChange} rows="2" placeholder="Brief plan overview..." className="form-input" style={{ resize: 'vertical' }}></textarea>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>Features (Comma-separated)</label>
                <input type="text" name="features" value={formData.features} onChange={handleInputChange} placeholder="Diet plan, 2 sessions/week, Support" className="form-input" />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
                <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center', padding: '0.875rem' }}>{editingId ? 'Save Changes' : 'Create Plan'}</button>
                <button type="button" onClick={() => setShowModal(false)} className="btn-outline" style={{ padding: '0.875rem 1.5rem' }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrainerPlans;
