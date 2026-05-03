import React, { useState, useEffect } from 'react';
import { CheckIcon, XIcon, PrinterIcon, DumbbellIcon } from './Icons';

const BillComponent = ({ booking, onClose }) => {
    if (!booking) return null;
    const { customer, trainer, amount, status, paymentId, createdAt } = booking;

    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
            <div style={{ background: '#fff', color: '#0f172a', width: '100%', maxWidth: 680, borderRadius: '1.5rem', overflow: 'hidden', boxShadow: '0 40px 80px rgba(0,0,0,0.5)' }}>
                {/* Header */}
                <div style={{ background: '#0f172a', padding: '2rem', color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <DumbbellIcon size={22} style={{ color: '#F59E0B' }} />
                        <div>
                            <h1 style={{ fontSize: '1.5rem', fontWeight: 900, margin: 0, letterSpacing: '-0.02em' }}>FITN<span style={{ color: '#F59E0B' }}>FINE</span></h1>
                            <p style={{ fontSize: 9, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.2em', fontWeight: 700, margin: 0 }}>Official Payment Receipt</p>
                        </div>
                    </div>
                    <button onClick={onClose} style={{ color: '#64748b', background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}>
                        <XIcon size={20} />
                    </button>
                </div>

                <div style={{ padding: '2.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '3rem' }}>
                        <div>
                            <p style={{ fontSize: 9, color: '#94a3b8', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.15em', marginBottom: '0.25rem' }}>Invoice ID</p>
                            <p style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '1.1rem', margin: 0 }}>{paymentId}</p>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <p style={{ fontSize: 9, color: '#94a3b8', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.15em', marginBottom: '0.25rem' }}>Date Issued</p>
                            <p style={{ fontWeight: 700, margin: 0 }}>{new Date(createdAt).toLocaleDateString()}</p>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', marginBottom: '3rem' }}>
                        <div>
                            <p style={{ fontSize: 9, color: '#94a3b8', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.15em', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.25rem', marginBottom: '0.5rem' }}>Billed To</p>
                            <p style={{ fontWeight: 900, fontSize: '1.25rem', margin: 0 }}>{customer?.name || 'Customer'}</p>
                            <p style={{ color: '#64748b', fontSize: '0.875rem', margin: 0 }}>{customer?.email}</p>
                        </div>
                        <div>
                            <p style={{ fontSize: 9, color: '#94a3b8', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.15em', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.25rem', marginBottom: '0.5rem' }}>Trainer</p>
                            <p style={{ fontWeight: 900, fontSize: '1.25rem', margin: 0 }}>{trainer?.name || 'Expert Trainer'}</p>
                            <p style={{ color: '#64748b', fontSize: '0.875rem', margin: 0 }}>{trainer?.specialization || 'Professional Fitness Coach'}</p>
                        </div>
                    </div>

                    <div style={{ background: '#f8fafc', borderRadius: '1rem', padding: '1.5rem', marginBottom: '3rem' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ fontSize: 9, color: '#94a3b8', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.15em', borderBottom: '1px solid #e2e8f0' }}>
                                    <th style={{ textAlign: 'left', paddingBottom: '0.5rem' }}>Description</th>
                                    <th style={{ textAlign: 'right', paddingBottom: '0.5rem' }}>Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td style={{ padding: '1rem 0', fontWeight: 600, color: '#334155' }}>One-on-One Personalized Training Session</td>
                                    <td style={{ padding: '1rem 0', textAlign: 'right', fontWeight: 900, fontSize: '1.1rem' }}>₹{amount.toLocaleString()}</td>
                                </tr>
                                <tr style={{ borderTop: '1px solid #e2e8f0' }}>
                                    <td style={{ padding: '1rem 0', fontWeight: 600, color: '#334155' }}>Platform Convenience Fee</td>
                                    <td style={{ padding: '1rem 0', textAlign: 'right', fontWeight: 700 }}>₹0.00</td>
                                </tr>
                            </tbody>
                            <tfoot>
                                <tr style={{ borderTop: '2px solid #0f172a' }}>
                                    <td style={{ padding: '1.25rem 0', fontWeight: 900, fontSize: '1.1rem', textTransform: 'uppercase', fontStyle: 'italic' }}>Total Paid</td>
                                    <td style={{ padding: '1.25rem 0', textAlign: 'right', fontWeight: 900, fontSize: '1.75rem', color: '#D97706' }}>₹{amount.toLocaleString()}</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{ width: 10, height: 10, borderRadius: '50%', background: status === 'ACCEPTED' ? '#22c55e' : '#F59E0B' }} />
                            <p style={{ fontSize: '0.875rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#334155', margin: 0 }}>Status: {status}</p>
                        </div>
                        <button onClick={() => window.print()} style={{ background: '#0f172a', color: '#fff', padding: '0.75rem 1.5rem', borderRadius: '0.75rem', fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer', border: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem', transition: 'background 0.2s' }}>
                            <PrinterIcon size={15} /> Print Invoice
                        </button>
                    </div>
                </div>

                <div style={{ background: '#f8fafc', padding: '1.25rem', textAlign: 'center', borderTop: '1px solid #e2e8f0' }}>
                    <p style={{ fontSize: 9, color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.2em', margin: 0 }}>Thank you for choosing FITNFINE Gym. Stay Healthy, Stay Strong.</p>
                </div>
            </div>
        </div>
    );
};

export default BillComponent;
