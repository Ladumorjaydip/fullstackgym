import React, { useState, useEffect } from 'react';
import { CheckIcon, XIcon, FileTextIcon, PrinterIcon } from '../Components/Icons';
import BillComponent from '../Components/BillComponent';

const BookingHistory = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      fetchBookings(parsedUser);
    }
  }, []);

  const fetchBookings = async (currentUser) => {
    try {
      const url = currentUser.role === 'trainer' ? `/api/bookings/my-bookings` : `/api/bookings/user/${currentUser._id}`;
      const response = await fetch(url, { headers: { 'Authorization': `Bearer ${currentUser.token}` } });
      const data = await response.json();
      setBookings(Array.isArray(data) ? data : []);
    } catch { } finally { setLoading(false); }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      const response = await fetch(`/api/bookings/status/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      if (response.ok) fetchBookings(user);
    } catch { }
  };

  if (loading) return (
    <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)' }}>
      <p style={{ color: 'var(--text-muted)', fontWeight: 700 }}>Loading History...</p>
    </div>
  );

  return (
    <div style={{ minHeight: '80vh', background: 'var(--bg-base)', padding: '2.5rem' }}>
      <h1 style={{ fontSize: '2.25rem', fontWeight: 900, color: 'var(--text-primary)', margin: '0 0 2rem', letterSpacing: '-0.02em' }}>
        Payment & <span style={{ color: 'var(--amber)' }}>Booking History</span>
      </h1>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {bookings.length === 0 ? (
          <div className="glass" style={{ textAlign: 'center', padding: '5rem', borderRadius: '1.5rem' }}>
            <p style={{ color: 'var(--text-subtle)', fontStyle: 'italic' }}>No transactions found.</p>
          </div>
        ) : (
          bookings.map((booking) => {
            const statusColor =
              booking.status === 'ACCEPTED' ? { bg: 'rgba(34,197,94,0.08)', border: 'rgba(34,197,94,0.2)', text: '#22c55e' }
              : booking.status === 'REJECTED' ? { bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.2)', text: '#ef4444' }
              : { bg: 'var(--amber-glow-sm)', border: 'rgba(245,158,11,0.2)', text: 'var(--amber)' };

            const StatusIcon = booking.status === 'ACCEPTED' ? CheckIcon : booking.status === 'REJECTED' ? XIcon : null;

            return (
              <div key={booking._id} className="glass" style={{ borderRadius: '1.25rem', padding: '1.25rem 1.5rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ width: 48, height: 48, borderRadius: '0.875rem', background: 'var(--amber-glow)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--amber)', flexShrink: 0 }}>
                    {StatusIcon ? <StatusIcon size={20} /> : <span style={{ fontWeight: 900, fontSize: '1rem' }}>?</span>}
                  </div>
                  <div>
                    <p style={{ fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 0.2rem', fontSize: '0.95rem' }}>
                      {user?.role === 'trainer' ? booking.customer?.name : booking.trainer?.name}
                    </p>
                    <p style={{ fontSize: '0.65rem', color: 'var(--text-subtle)', margin: 0, fontFamily: 'monospace', textTransform: 'uppercase' }}>{booking.paymentId}</p>
                  </div>
                </div>

                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--amber)', margin: 0, lineHeight: 1 }}>₹{booking.amount}</p>
                  <p style={{ fontSize: '0.65rem', color: 'var(--text-subtle)', margin: 0, textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 700 }}>{new Date(booking.createdAt).toLocaleDateString()}</p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span style={{ padding: '0.3rem 0.75rem', borderRadius: 999, fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', background: statusColor.bg, border: `1px solid ${statusColor.border}`, color: statusColor.text }}>
                    {booking.status}
                  </span>
                  {user?.role === 'trainer' && booking.status === 'PENDING' && (
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button onClick={() => handleStatusUpdate(booking._id, 'ACCEPTED')} style={{ padding: '0.4rem 0.875rem', borderRadius: '0.6rem', background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.25)', color: '#22c55e', fontWeight: 700, fontSize: '0.75rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <CheckIcon size={13} /> Accept
                      </button>
                      <button onClick={() => handleStatusUpdate(booking._id, 'REJECTED')} style={{ padding: '0.4rem 0.875rem', borderRadius: '0.6rem', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444', fontWeight: 700, fontSize: '0.75rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <XIcon size={13} /> Reject
                      </button>
                    </div>
                  )}
                  {booking.status === 'ACCEPTED' && (
                    <button onClick={() => setSelectedBooking(booking)} style={{ padding: '0.4rem 0.875rem', borderRadius: '0.6rem', background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-primary)', fontWeight: 700, fontSize: '0.75rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <FileTextIcon size={13} /> View Bill
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {selectedBooking && <BillComponent booking={selectedBooking} onClose={() => setSelectedBooking(null)} />}
    </div>
  );
};

export default BookingHistory;
