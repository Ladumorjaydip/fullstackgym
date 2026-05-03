import React, { useState, useEffect } from 'react';
import { EditIcon, TrashIcon, AlertIcon, UserIcon, SettingsIcon } from '../Components/Icons';

const MemberManagement = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', role: 'member', password: '' });
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    setCurrentUser(user);
    if (user) fetchMembers(user);
  }, []);

  const fetchMembers = async (user) => {
    setLoading(true); setError('');
    try {
      const response = await fetch('/api/users', { headers: { 'Authorization': `Bearer ${user.token}` } });
      const data = await response.json();
      if (response.ok && Array.isArray(data)) { setMembers(data); }
      else { setError(data.message || 'Failed to load members. Please try logging out and back in.'); setMembers([]); }
    } catch (err) { setError('Network error. Make sure the server is running.'); }
    finally { setLoading(false); }
  };

  const handleEdit = (member) => {
    setFormData({ name: member.name, email: member.email, phone: member.phone, role: member.role, password: '' });
    setEditingId(member._id); setShowModal(true);
  };

  const resetForm = () => { setFormData({ name: '', email: '', phone: '', role: 'member', password: '' }); setEditingId(null); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const user = JSON.parse(localStorage.getItem('user'));
    const method = editingId ? 'PUT' : 'POST';
    const url = editingId ? `/api/users/${editingId}` : '/api/users/admin/add';
    try {
      const response = await fetch(url, { method, headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` }, body: JSON.stringify(formData) });
      if (response.ok) { setShowModal(false); resetForm(); fetchMembers(user); }
      else { const err = await response.json(); alert(err.message || 'Operation failed'); }
    } catch (error) { alert('Error processing user'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user? This cannot be undone.')) return;
    const user = JSON.parse(localStorage.getItem('user'));
    try {
      const response = await fetch(`/api/users/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${user.token}` } });
      if (response.ok) fetchMembers(user);
      else { const err = await response.json(); alert(err.message); }
    } catch { alert('Delete failed'); }
  };

  const renderBody = () => {
    if (loading) return <tr><td colSpan="4" className="px-8 py-20 text-center text-slate-400 animate-pulse">Synchronizing Data...</td></tr>;
    if (error) return (
      <tr><td colSpan="4" className="px-8 py-20 text-center text-red-400">
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}><AlertIcon size={16} /> {error}</span>
      </td></tr>
    );
    const filteredMembers = members.filter(m => filterRole === 'all' || m.role === filterRole);
    if (filteredMembers.length === 0) return <tr><td colSpan="4" className="px-8 py-20 text-center text-slate-500 italic">No matching users found.</td></tr>;
    return filteredMembers.map(member => (
      <tr key={member._id} className="hover:bg-white/5 transition-colors group">
        <td className="px-8 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center font-bold text-white uppercase">
              {member.name ? member.name[0] : '?'}
            </div>
            <span className="font-bold text-white">{member.name}</span>
          </div>
        </td>
        <td className="px-8 py-4 text-slate-400">
          <div>{member.email}</div>
          <div className="text-[10px]">{member.phone}</div>
        </td>
        <td className="px-8 py-4">
          <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${
            member.role === 'admin' ? 'bg-red-500/10 text-red-500' :
            member.role === 'owner' ? 'bg-purple-500/10 text-purple-500' :
            member.role === 'trainer' ? 'bg-blue-500/10 text-blue-500' :
            'bg-green-500/10 text-green-500'
          }`}>
            {member.role}
          </span>
        </td>
        <td className="px-8 py-4 text-right space-x-2">
          <button onClick={() => handleEdit(member)} className="p-2 rounded-lg bg-blue-500/10 text-blue-500 hover:bg-blue-500 hover:text-white transition-all">
            <EditIcon size={14} />
          </button>
          <button onClick={() => handleDelete(member._id)} className="p-2 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all">
            <TrashIcon size={14} />
          </button>
        </td>
      </tr>
    ));
  };

  return (
    <div style={{ minHeight: '80vh', background: 'var(--bg-base)', padding: '2.5rem' }}>
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-4xl font-black text-white tracking-tight">Member Directory</h1>
          <p className="text-slate-400">Manage access and account roles for all gym users</p>
        </div>
        <button onClick={() => { resetForm(); setShowModal(true); }} className="btn-primary">
          + Add New User
        </button>
      </div>

      <div className="flex gap-4 mb-8">
        {['all','member','trainer'].map(role => (
          <button key={role} onClick={() => setFilterRole(role)} className={`px-6 py-2 rounded-xl font-bold transition-all text-xs uppercase tracking-widest ${filterRole === role ? 'bg-primary-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>
            {role === 'all' ? 'All Users' : role === 'member' ? 'Members Only' : 'Trainers'}
          </button>
        ))}
        {currentUser?.role === 'admin' && (
          <button onClick={() => setFilterRole('owner')} className={`px-6 py-2 rounded-xl font-bold transition-all text-xs uppercase tracking-widest ${filterRole === 'owner' ? 'bg-red-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>
            Owners
          </button>
        )}
      </div>

      <div className="glass rounded-[2rem] overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-white/5 text-slate-500 text-xs uppercase tracking-widest font-bold">
            <tr>
              <th className="px-8 py-4">User</th>
              <th className="px-8 py-4">Contact</th>
              <th className="px-8 py-4">Role</th>
              <th className="px-8 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">{renderBody()}</tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="glass w-full max-w-2xl rounded-[2.5rem] p-10 space-y-8">
            <div className="flex items-center gap-4 border-b border-white/10 pb-6">
              <div className="w-14 h-14 rounded-2xl bg-primary-600/20 flex items-center justify-center text-primary-500" style={{ color: 'var(--amber)' }}>
                {editingId ? <SettingsIcon size={28} /> : <UserIcon size={28} />}
              </div>
              <div>
                <h2 className="text-3xl font-black text-white tracking-tight">
                  {editingId ? 'Member Configuration' : 'Onboard New User'}
                </h2>
                <p className="text-xs text-slate-400 uppercase tracking-widest font-bold">Security & Access Management</p>
              </div>
            </div>
            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  { name: 'name', label: 'Full Name', type: 'text', placeholder: 'e.g. John Doe' },
                  { name: 'email', label: 'Email Address', type: 'email', placeholder: 'john@example.com' },
                  { name: 'phone', label: 'Phone Number', type: 'text', placeholder: '+91 XXXXX XXXXX' },
                ].map(f => (
                  <div key={f.name} className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{f.label}</label>
                    <input type={f.type} value={formData[f.name]} placeholder={f.placeholder} onChange={(e) => setFormData({...formData, [f.name]: e.target.value})} required className="w-full rounded-2xl bg-slate-900/80 border-slate-800 border py-4 px-5 text-white placeholder:text-slate-600 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all outline-none" />
                  </div>
                ))}
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">System Role</label>
                  <select value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})} className="w-full rounded-2xl bg-slate-900/80 border-slate-800 border py-4 px-5 text-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all outline-none appearance-none">
                    <option value="member">Member</option>
                    <option value="trainer">Trainer</option>
                    {currentUser?.role === 'admin' && (<><option value="owner">Owner</option><option value="admin">Admin</option></>)}
                  </select>
                </div>
                {!editingId && (
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Temporary Password</label>
                    <input type="password" value={formData.password} placeholder="••••••••" onChange={(e) => setFormData({...formData, password: e.target.value})} required className="w-full rounded-2xl bg-slate-900/80 border-slate-800 border py-4 px-5 text-white placeholder:text-slate-600 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all outline-none" />
                  </div>
                )}
              </div>
              <div className="flex gap-4 pt-6 border-t border-white/10">
                <button type="submit" className="flex-1 bg-primary-600 hover:bg-primary-500 text-white font-black py-4 px-8 rounded-2xl transition-all active:scale-95 uppercase tracking-widest text-xs">
                  {editingId ? 'Save Configuration' : 'Confirm Registration'}
                </button>
                <button type="button" onClick={() => setShowModal(false)} className="px-8 py-4 rounded-2xl border border-slate-800 text-slate-500 hover:text-white hover:border-slate-600 transition-all font-bold uppercase tracking-widest text-xs">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MemberManagement;
