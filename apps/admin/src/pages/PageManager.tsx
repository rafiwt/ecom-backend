import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { Plus, Edit2, Trash2, Eye, FileText } from 'lucide-react';
import './CategoryPage.css';

interface Page {
    id: number;
    title: string;
    slug: string;
    status: string;
}

const PageManager: React.FC = () => {
    const [pages, setPages] = useState<Page[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingPage, setEditingPage] = useState<Page | null>(null);

    const [formData, setFormData] = useState({
        title: '',
        slug: '',
        content: '',
        status: 'active'
    });

    const fetchPages = async () => {
        try {
            setLoading(true);
            const response = await api.get('/pages');
            setPages(response.data);
        } catch (error) {
            console.error('Failed to fetch pages', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchPages(); }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingPage) {
                await api.put(`/pages/${editingPage.id}`, formData);
            } else {
                await api.post('/pages', formData);
            }
            setShowForm(false);
            setEditingPage(null);
            fetchPages();
        } catch (error) { alert('Save failed'); }
    };

    return (
        <div className="admin-page category-page">
            <header className="page-header">
                <div>
                    <h1>Static Pages</h1>
                    <p className="subtitle">Manage About Us, Terms, Privacy Policy, etc.</p>
                </div>
                {!showForm && (
                    <button className="primary-btn" onClick={() => setShowForm(true)}>
                        <Plus size={18} />
                        <span>Create Page</span>
                    </button>
                )}
            </header>

            {showForm ? (
                <div className="form-card glass">
                    <h3>{editingPage ? 'Edit Page' : 'New Page'}</h3>
                    <form onSubmit={handleSubmit} className="admin-form">
                        <div className="form-grid" style={{ gridTemplateColumns: '1fr' }}>
                            <div className="form-group">
                                <label>Page Title</label>
                                <input type="text" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label>Slug</label>
                                <input type="text" value={formData.slug} onChange={e => setFormData({ ...formData, slug: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label>Content (HTML/Markdown)</label>
                                <textarea rows={10} value={formData.content} onChange={e => setFormData({ ...formData, content: e.target.value })} style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'white', padding: '1rem', borderRadius: '8px' }} />
                            </div>
                            <div className="form-group">
                                <label>Status</label>
                                <select value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })}>
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                </select>
                            </div>
                        </div>
                        <div className="form-actions">
                            <button type="button" className="cancel-btn" onClick={() => setShowForm(false)}>Cancel</button>
                            <button type="submit" className="save-btn">Save Page</button>
                        </div>
                    </form>
                </div>
            ) : (
                <div className="list-container glass">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Title</th>
                                <th>Slug</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={4} className="loading-row">Loading pages...</td></tr>
                            ) : pages.map(page => (
                                <tr key={page.id}>
                                    <td><div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><FileText size={18} className="info" /> <span className="bold-text">{page.title}</span></div></td>
                                    <td><code>/{page.slug}</code></td>
                                    <td><span className={`status-badge ${page.status}`}>{page.status}</span></td>
                                    <td>
                                        <div className="action-btns">
                                            <button className="icon-btn view"><Eye size={16} /></button>
                                            <button className="icon-btn edit" onClick={() => { setEditingPage(page); setFormData({ title: page.title, slug: page.slug, content: '', status: page.status }); setShowForm(true); }}><Edit2 size={16} /></button>
                                            <button className="icon-btn delete" onClick={async () => { if (window.confirm('Delete?')) { await api.delete(`/pages/${page.id}`); fetchPages(); } }}><Trash2 size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default PageManager;
