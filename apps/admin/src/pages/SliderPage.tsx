import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { Plus, Edit2, Trash2, ExternalLink } from 'lucide-react';
import './CategoryPage.css';

interface Slider {
    id: number;
    title: string;
    subtitle: string;
    image: string;
    link: string;
    status: string;
}

const SliderPage: React.FC = () => {
    const [sliders, setSliders] = useState<Slider[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingSlider, setEditingSlider] = useState<Slider | null>(null);

    const [formData, setFormData] = useState({
        title: '',
        subtitle: '',
        link: '',
        status: 'active'
    });
    const [imageFile, setImageFile] = useState<File | null>(null);

    const fetchSliders = async () => {
        try {
            setLoading(true);
            const response = await api.get('/sliders');
            setSliders(response.data);
        } catch (error) {
            console.error('Failed to fetch sliders', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchSliders(); }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingSlider && !imageFile) {
            alert('Please select a slider image.');
            return;
        }
        const data = new FormData();
        Object.entries(formData).forEach(([key, val]) => data.append(key, val));
        if (imageFile) data.append('image', imageFile);

        try {
            if (editingSlider) {
                await api.put(`/sliders/${editingSlider.id}`, data);
            } else {
                await api.post('/sliders', data);
            }
            setShowForm(false);
            setEditingSlider(null);
            setFormData({ title: '', subtitle: '', link: '', status: 'active' });
            setImageFile(null);
            fetchSliders();
        } catch (error) {
            alert('Failed to save slider');
        }
    };

    return (
        <div className="admin-page category-page">
            <header className="page-header">
                <div>
                    <h1>Homepage Sliders</h1>
                    <p className="subtitle">Manage the promotional banners on your home page.</p>
                </div>
                {!showForm && (
                    <button className="primary-btn" onClick={() => setShowForm(true)}>
                        <Plus size={18} />
                        <span>Add Slider</span>
                    </button>
                )}
            </header>

            {showForm ? (
                <div className="form-card glass">
                    <h3>{editingSlider ? 'Edit Slider' : 'New Slider'}</h3>
                    <form onSubmit={handleSubmit} className="admin-form">
                        <div className="form-grid">
                            <div className="form-group">
                                <label>Title</label>
                                <input type="text" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label>Subtitle</label>
                                <input type="text" value={formData.subtitle} onChange={e => setFormData({ ...formData, subtitle: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>Target Link</label>
                                <input type="text" value={formData.link} onChange={e => setFormData({ ...formData, link: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>Status</label>
                                <select value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })}>
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Slider Image</label>
                                <input type="file" accept="image/*" onChange={e => setImageFile(e.target.files ? e.target.files[0] : null)} />
                            </div>
                        </div>
                        <div className="form-actions">
                            <button type="button" className="cancel-btn" onClick={() => { setShowForm(false); setEditingSlider(null); }}>Cancel</button>
                            <button type="submit" className="save-btn">Save Slider</button>
                        </div>
                    </form>
                </div>
            ) : (
                <div className="list-container glass">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Image</th>
                                <th>Title & Subtitle</th>
                                <th>Link</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={5} className="loading-row">Loading sliders...</td></tr>
                            ) : sliders.map(slider => (
                                <tr key={slider.id}>
                                    <td>
                                        <div className="table-img" style={{ width: '120px', height: '60px' }}>
                                            <img src={`http://localhost:3000${slider.image}`} alt={slider.title} />
                                        </div>
                                    </td>
                                    <td>
                                        <div className="bold-text">{slider.title}</div>
                                        <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{slider.subtitle}</div>
                                    </td>
                                    <td><a href={slider.link} target="_blank" className="info" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>{slider.link} <ExternalLink size={14} /></a></td>
                                    <td><span className={`status-badge ${slider.status}`}>{slider.status}</span></td>
                                    <td>
                                        <div className="action-btns">
                                            <button className="icon-btn edit" onClick={() => { setEditingSlider(slider); setFormData({ title: slider.title, subtitle: slider.subtitle, link: slider.link, status: slider.status }); setShowForm(true); }}><Edit2 size={16} /></button>
                                            <button className="icon-btn delete" onClick={async () => { if (window.confirm('Delete?')) { await api.delete(`/sliders/${slider.id}`); fetchSliders(); } }}><Trash2 size={16} /></button>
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

export default SliderPage;
