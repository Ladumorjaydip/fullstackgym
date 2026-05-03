import React, { useState, useEffect } from 'react';
import { BellIcon, XIcon } from './Icons';

const NotificationCenter = ({ userId }) => {
    const [notifications, setNotifications] = useState([]);
    const [showDropdown, setShowDropdown] = useState(false);

    useEffect(() => {
        if (userId) {
            fetchNotifications();
            // Optional: Poll every 30 seconds
            const interval = setInterval(fetchNotifications, 30000);
            return () => clearInterval(interval);
        }
    }, [userId]);

    const fetchNotifications = async () => {
        try {
            const userData = localStorage.getItem('user');
            if (!userData || userData === 'undefined') return;
            const user = JSON.parse(userData);
            const response = await fetch(`/api/notifications/${userId}`, {
                headers: { 'Authorization': `Bearer ${user.token}` }
            });
            const data = await response.json();
            if (Array.isArray(data)) {
                setNotifications(data);
            }
        } catch (error) {
            console.error("Error fetching notifications:", error);
        }
    };

    const markAsRead = async (id) => {
        try {
            const userData = localStorage.getItem('user');
            if (!userData || userData === 'undefined') return;
            const user = JSON.parse(userData);
            await fetch(`/api/notifications/read/${id}`, {
                method: 'PATCH',
                headers: { 'Authorization': `Bearer ${user.token}` }
            });
            setNotifications(notifications.map(n => n._id === id ? { ...n, isRead: true } : n));
        } catch (error) {
            console.error("Error marking notification as read:", error);
        }
    };

    const unreadCount = notifications.filter(n => !n.isRead).length;

    return (
        <div className="relative" style={{ position: 'relative' }}>
            <button
                onClick={() => setShowDropdown(!showDropdown)}
                style={{ position: 'relative', padding: '0.45rem', color: 'var(--text-muted)', background: 'transparent', border: 'none', cursor: 'pointer', borderRadius: '0.6rem', transition: 'all 0.18s', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                onMouseEnter={e => { e.currentTarget.style.color = 'var(--text-primary)'; e.currentTarget.style.background = 'var(--bg-elevated)'; }}
                onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'transparent'; }}
            >
                <BellIcon size={18} />
                {unreadCount > 0 && (
                    <span style={{ position: 'absolute', top: 0, right: 0, height: 18, width: 18, background: '#ef4444', color: '#fff', fontSize: 9, fontWeight: 700, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid var(--bg-surface)' }}>
                        {unreadCount}
                    </span>
                )}
            </button>

            {showDropdown && (
                <div style={{ position: 'absolute', right: 0, top: 'calc(100% + 8px)', width: 288, background: 'var(--bg-surface)', border: '1px solid var(--border-strong)', borderRadius: '1rem', boxShadow: '0 16px 48px rgba(0,0,0,0.3)', zIndex: 70, overflow: 'hidden', animation: 'slideDown 0.18s ease-out' }}>
                    <div style={{ padding: '1rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3 style={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: '0.875rem', margin: 0 }}>Notifications</h3>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{ fontSize: 9, color: 'var(--text-subtle)', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.15em' }}>{unreadCount} New</span>
                            <button onClick={() => setShowDropdown(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', padding: 0 }}>
                                <XIcon size={14} />
                            </button>
                        </div>
                    </div>

                    <div style={{ maxHeight: 320, overflowY: 'auto' }}>
                        {notifications.length === 0 ? (
                            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-subtle)', fontSize: '0.75rem' }}>
                                No notifications yet
                            </div>
                        ) : (
                            notifications.map((notification) => (
                                <div
                                    key={notification._id}
                                    onClick={() => markAsRead(notification._id)}
                                    style={{ padding: '0.875rem 1rem', borderBottom: '1px solid var(--border)', cursor: 'pointer', background: !notification.isRead ? 'var(--amber-glow-sm)' : 'transparent', transition: 'background 0.15s' }}
                                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-elevated)'}
                                    onMouseLeave={e => e.currentTarget.style.background = !notification.isRead ? 'var(--amber-glow-sm)' : 'transparent'}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.25rem' }}>
                                        <p style={{ color: 'var(--text-primary)', fontSize: '0.75rem', fontWeight: 700, margin: 0 }}>{notification.senderName}</p>
                                        <span style={{ fontSize: 9, color: 'var(--text-subtle)' }}>{new Date(notification.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                    <p style={{ color: 'var(--text-muted)', fontSize: '0.7rem', lineHeight: 1.5, margin: 0 }}>{notification.message}</p>
                                    {!notification.isRead && (
                                        <div style={{ marginTop: '0.35rem', height: 4, width: 4, background: 'var(--amber)', borderRadius: '50%' }} />
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationCenter;
