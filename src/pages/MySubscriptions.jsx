import React, { useState, useEffect } from 'react';
import { ArrowRightIcon } from '../Components/Icons';

const MySubscriptions = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user'));
    setUser(userData);
    if (!userData) {
        setLoading(false);
        return;
    }
    
    const url = userData.role === 'trainer' ? '/api/subscriptions/my-members' : 
                userData.role === 'member' ? '/api/subscriptions/my' : 
                '/api/subscriptions/all';
                
    fetchData(url, userData);
  }, []);

  const fetchData = async (url, u) => {
    try {
      const r = await fetch(url, { 
        headers: { 'Authorization': `Bearer ${u.token}` } 
      });
      const data = await r.json();
      if (r.ok) {
        setSubscriptions(Array.isArray(data) ? data : []);
      } else {
        setError(data.message || "Failed to load subscriptions");
      }
    } catch (err) {
      setError("Network error. Make sure the backend is running on port 5000.");
    } finally { 
      setLoading(false); 
    }
  };

  const getDaysLeft = (end) => Math.max(0, Math.ceil((new Date(end) - new Date()) / 86400000));

  const handleAction = async (method, subId) => {
    if (!window.confirm(`Are you sure you want to ${method === 'DELETE' ? 'delete' : method === 'ACCEPT' ? 'accept' : 'reject'} this record?`)) return;
    try {
      let url = "";
      let fetchMethod = "";
      
      if (method === 'DELETE') {
        url = `/api/subscriptions/${subId}`;
        fetchMethod = 'DELETE';
      } else if (method === 'ACCEPT') {
        url = `/api/subscriptions/accept/${subId}`;
        fetchMethod = 'PUT';
      } else {
        url = `/api/subscriptions/reject/${subId}`;
        fetchMethod = 'PUT';
      }
      
      const r = await fetch(url, { 
        method: fetchMethod,
        headers: { 'Authorization': `Bearer ${user.token}` } 
      });
      if (r.ok) {
        window.location.reload();
      } else {
        const data = await r.json();
        alert(data.message || "Action failed");
      }
    } catch (err) {
      alert("Network error");
    }
  };

  if (loading) return (
    <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)' }}>
      <p style={{ color: 'var(--text-muted)', fontWeight: 700 }}>Loading...</p>
    </div>
  );

  if (error) return (
    <div style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)', gap: '1rem' }}>
      <p style={{ color: '#ef4444', fontWeight: 700 }}>{error}</p>
      <button onClick={() => window.location.reload()} className="btn-outline">Retry</button>
    </div>
  );

  return (
    <div style={{ minHeight: '80vh', background: 'var(--bg-base)', padding: '2.5rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 900, color: 'var(--text-primary)', margin: '0 0 0.35rem', letterSpacing: '-0.02em' }}>
          Active <span style={{ color: 'var(--amber)' }}>Subscriptions</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', margin: 0 }}>
          {user?.role === 'trainer' ? "Members subscribed to your plans" : user?.role === 'member' ? "Your active fitness plans" : "Platform-wide subscription monitor"}
        </p>
      </div>

      {subscriptions.length === 0 ? (
        <div className="glass" style={{ textAlign: 'center', padding: '5rem', borderRadius: '1.5rem' }}>
          <p style={{ color: 'var(--text-subtle)', fontStyle: 'italic' }}>No subscriptions found.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' }}>
          {subscriptions.map(sub => {
            const daysLeft = getDaysLeft(sub.endDate);
            const isActive = sub.status === 'active' && daysLeft > 0;
            const totalDays = sub.trainerPlan?.durationDays || 30;
            const progress = Math.min(100, Math.max(0, ((totalDays - daysLeft) / totalDays) * 100));
            
            return (
              <div key={sub._id} className="glass" style={{ borderRadius: '1.5rem', padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <span className={`badge ${sub.status === 'rejected' ? 'badge-red' : sub.status === 'pending' ? 'badge-amber' : isActive ? 'badge-green' : 'badge-red'}`} style={sub.status === 'rejected' ? { background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)' } : sub.status === 'pending' ? { background: 'rgba(245,158,11,0.1)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.2)' } : {}}>
                    <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: 'currentColor', marginRight: 5 }} />
                    {sub.status === 'rejected' ? 'Rejected' : sub.status === 'pending' ? 'Pending' : isActive ? 'Active' : 'Expired'}
                  </span>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: '2rem', fontWeight: 900, color: isActive ? 'var(--amber)' : 'var(--text-subtle)', margin: 0, lineHeight: 1 }}>{daysLeft}</p>
                    <p style={{ fontSize: '0.6rem', color: 'var(--text-subtle)', margin: 0, textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 700 }}>Days Left</p>
                  </div>
                </div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 0.3rem' }}>
                  {sub.trainerPlan ? sub.trainerPlan.name : sub.plan?.name || "Custom Plan"}
                </h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '0 0 1rem' }}>
                  {user?.role === 'trainer' ? `Subscriber: ${sub.user?.name}` : `Trainer: ${sub.trainer?.name || "Global Gym"}`}
                </p>
                <div style={{ width: '100%', height: 6, background: 'var(--bg-elevated)', borderRadius: 999, overflow: 'hidden', marginBottom: '0.5rem' }}>
                  <div style={{ height: '100%', width: `${progress}%`, background: isActive ? 'linear-gradient(90deg, var(--amber-dark), var(--amber))' : 'var(--border-strong)', borderRadius: 999, transition: 'width 1s ease' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: 'var(--text-subtle)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '1rem' }}>
                  <span>{new Date(sub.startDate).toLocaleDateString()}</span>
                  <span>{new Date(sub.endDate).toLocaleDateString()}</span>
                </div>
                
                <div style={{ marginTop: 'auto', paddingTop: '0.75rem', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-subtle)', fontFamily: 'monospace' }}>
                    ID: {(sub.paymentId || sub._id.toString()).substring(0, 8)}
                  </span>
                  
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {/* Accept Action for Owner Only */}
                    {user?.role === 'owner' && sub.status === 'pending' && (
                      <button 
                        onClick={() => handleAction('ACCEPT', sub._id)}
                        style={{ fontSize: '0.65rem', color: '#10b981', background: 'rgba(16,185,129,0.1)', border: 'none', padding: '0.35rem 0.75rem', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: 800 }}
                      >
                        ACCEPT
                      </button>
                    )}

                    {/* Reject Action for Owner/Trainer */}
                    {(user?.role === 'owner' || user?.role === 'admin' || (user?.role === 'trainer' && sub.trainerPlan)) && (sub.status === 'pending' || sub.status === 'active') && (
                      <button 
                        onClick={() => handleAction('REJECT', sub._id)}
                        style={{ fontSize: '0.65rem', color: '#ef4444', background: 'rgba(239,68,68,0.1)', border: 'none', padding: '0.35rem 0.75rem', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: 800 }}
                      >
                        REJECT
                      </button>
                    )}

                    {/* Manual Delete for Owner/Admin */}
                    {(user?.role === 'owner' || user?.role === 'admin') && (
                      <button 
                        onClick={() => handleAction('DELETE', sub._id)}
                        style={{ fontSize: '0.65rem', color: 'var(--text-subtle)', background: 'var(--bg-elevated)', border: 'none', padding: '0.35rem 0.75rem', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: 800 }}
                      >
                        DELETE
                      </button>
                    )}

                    {user?.role === 'member' && !isActive && sub.status !== 'rejected' && (
                      <button
                        onClick={() => window.location.href = '/plans'}
                        style={{ fontSize: '0.75rem', color: 'var(--amber)', fontWeight: 700, background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
                      >
                        Renew <ArrowRightIcon size={13} />
                      </button>
                    )}

                    {/* Download Bill Action */}
                    {(sub.status === 'active' || sub.status === 'pending') && (
                      <button 
                        onClick={() => generateBill(sub)}
                        style={{ fontSize: '0.65rem', color: '#818cf8', background: 'rgba(129,140,248,0.1)', border: 'none', padding: '0.35rem 0.75rem', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: 800 }}
                      >
                        BILL
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const generateBill = (sub) => {
  const win = window.open('', '_blank');
  const planName = sub.trainerPlan ? sub.trainerPlan.name : sub.plan?.name || "5-Day Free Trial";
  const price = sub.trainerPlan ? sub.trainerPlan.price : sub.plan?.price || 0;
  
  win.document.write(`
    <html>
      <head>
        <title>Receipt - ${sub.paymentId}</title>
        <style>
          body { font-family: 'Inter', sans-serif; padding: 40px; color: #1e293b; line-height: 1.5; }
          .header { border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: center; }
          .logo { font-size: 24px; font-weight: 900; color: #f59e0b; }
          .bill-to { margin-bottom: 30px; }
          .details { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
          .details th { text-align: left; background: #f8fafc; padding: 12px; border: 1px solid #e2e8f0; font-size: 12px; text-transform: uppercase; }
          .details td { padding: 12px; border: 1px solid #e2e8f0; }
          .footer { text-align: center; font-size: 12px; color: #64748b; margin-top: 50px; }
          @media print { .no-print { display: none; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo">FULLSTACK GYM</div>
          <div style="text-align: right">
            <h2 style="margin: 0">INVOICE</h2>
            <p style="margin: 0; color: #64748b; font-size: 14px">#${sub.paymentId}</p>
          </div>
        </div>
        
        <div class="bill-to">
          <p style="margin: 0; font-size: 12px; color: #64748b; font-weight: 800; text-transform: uppercase">Billed To:</p>
          <h3 style="margin: 5px 0">${sub.user?.name || 'Valued Member'}</h3>
          <p style="margin: 0; font-size: 14px">${sub.user?.email || ''}</p>
        </div>

        <table class="details">
          <thead>
            <tr>
              <th>Description</th>
              <th>Period</th>
              <th style="text-align: right">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <strong>${planName}</strong><br/>
                <span style="font-size: 12px; color: #64748b">${sub.status === 'pending' ? '(Awaiting Approval)' : 'Active Membership'}</span>
              </td>
              <td>${new Date(sub.startDate).toLocaleDateString()} - ${new Date(sub.endDate).toLocaleDateString()}</td>
              <td style="text-align: right">₹${price}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr style="background: #f8fafc; font-weight: 900">
              <td colspan="2" style="text-align: right">TOTAL</td>
              <td style="text-align: right">₹${price}</td>
            </tr>
          </tfoot>
        </table>

        <div style="background: #fef3c7; padding: 15px; border-radius: 8px; font-size: 13px; color: #92400e; border: 1px solid #fde68a">
          <strong>Payment Status:</strong> ${sub.status === 'pending' ? 'PENDING APPROVAL' : 'PAID & VERIFIED'}
        </div>

        <div class="footer">
          <p>Thank you for choosing FullStack Gym! Keep pushing your limits.</p>
          <button class="no-print" onclick="window.print()" style="margin-top: 20px; padding: 10px 25px; background: #f59e0b; color: white; border: none; border-radius: 6px; font-weight: 800; cursor: pointer">Print Receipt</button>
        </div>
      </body>
    </html>
  `);
  win.document.close();
};

export default MySubscriptions;
