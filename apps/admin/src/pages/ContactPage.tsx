import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { Trash2, CheckCircle } from 'lucide-react';
import './CategoryPage.css';

interface Message {
    id: number;
    name: string;
    email: string;
    subject: string;
    message: string;
    status: string;
    createdAt: string;
}

const ContactPage: React.FC = () => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);

    const fetchMessages = async () => {
        try {
            setLoading(true);
            const response = await api.get('/contact-messages');
            setMessages(response.data);
        } catch (error) {
            console.error('Failed to fetch messages', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchMessages(); }, []);

    const markAsRead = async (id: number) => {
        try {
            await api.put(`/contact-messages/${id}/read`);
            fetchMessages();
        } catch (error) { alert('Update failed'); }
    };

    return (
        <div className="admin-page category-page">
            <header className="page-header">
                <div>
                    <h1>Contact Messages</h1>
                    <p className="subtitle">Inquiries and feedback from customers.</p>
                </div>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: selectedMessage ? '1fr 1fr' : '1fr', gap: '2rem' }}>
                <div className="list-container glass">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>From</th>
                                <th>Subject</th>
                                <th>Date</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={5} className="loading-row">Loading...</td></tr>
                            ) : messages.map(msg => (
                                <tr key={msg.id} className={selectedMessage?.id === msg.id ? 'active-row' : ''} onClick={() => setSelectedMessage(msg)} style={{ cursor: 'pointer' }}>
                                    <td>
                                        <div className="bold-text">{msg.name}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{msg.email}</div>
                                    </td>
                                    <td>{msg.subject}</td>
                                    <td>{new Date(msg.createdAt).toLocaleDateString()}</td>
                                    <td>
                                        <span className={`status-badge ${msg.status === 'read' ? 'active' : 'inactive'}`}>
                                            {msg.status}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="action-btns">
                                            {msg.status === 'unread' && (
                                                <button className="icon-btn edit" onClick={(e) => { e.stopPropagation(); markAsRead(msg.id); }}><CheckCircle size={16} /></button>
                                            )}
                                            <button className="icon-btn delete" onClick={(e) => { e.stopPropagation(); if (window.confirm('Delete?')) { api.delete(`/contact-messages/${msg.id}`); fetchMessages(); } }}><Trash2 size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {selectedMessage && (
                    <div className="section-card glass" style={{ padding: '2rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', alignItems: 'center' }}>
                            <h3>Message Details</h3>
                            <button className="cancel-btn" onClick={() => setSelectedMessage(null)}>Close</button>
                        </div>
                        <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                            <label>From</label>
                            <p className="bold-text">{selectedMessage.name} &lt;{selectedMessage.email}&gt;</p>
                        </div>
                        <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                            <label>Subject</label>
                            <p className="bold-text">{selectedMessage.subject}</p>
                        </div>
                        <div className="form-group">
                            <label>Message</label>
                            <div style={{ padding: '1rem', background: 'var(--bg-primary)', borderRadius: '8px', border: '1px solid var(--border-color)', minHeight: '150px', whiteSpace: 'pre-wrap' }}>
                                {selectedMessage.message}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ContactPage;
