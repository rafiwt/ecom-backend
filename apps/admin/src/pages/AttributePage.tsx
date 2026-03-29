import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import './CategoryPage.css';

interface AttributeOption {
    id: number;
    value: string;
}

interface Attribute {
    id: number;
    name: string;
    options?: AttributeOption[];
}

const AttributePage: React.FC = () => {
    const [attributes, setAttributes] = useState<Attribute[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingAttribute, setEditingAttribute] = useState<Attribute | null>(null);

    const [formData, setFormData] = useState({ name: '' });

    const fetchAttributes = async () => {
        try {
            setLoading(true);
            const response = await api.get('/attributes');
            setAttributes(response.data);
        } catch (error) {
            console.error('Failed to fetch attributes', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAttributes();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingAttribute) {
                await api.put(`/attributes/${editingAttribute.id}`, formData);
            } else {
                await api.post('/attributes', formData);
            }
            setShowForm(false);
            setEditingAttribute(null);
            setFormData({ name: '' });
            fetchAttributes();
        } catch (error) {
            alert('Failed to save attribute');
        }
    };

    const addOption = async (attrId: number, value: string) => {
        if (!value.trim()) return;
        try {
            await api.post(`/attributes/${attrId}/options`, { value });
            fetchAttributes();
        } catch (error) {
            alert('Failed to add option');
        }
    };

    const deleteOption = async (attrId: number, optionId: number) => {
        if (!window.confirm('Delete this option?')) return;
        try {
            await api.delete(`/attributes/${attrId}/options/${optionId}`);
            fetchAttributes();
        } catch (error) {
            alert('Failed to delete option');
        }
    };

    return (
        <div className="admin-page category-page">
            <header className="page-header">
                <div>
                    <h1>Attributes & Options</h1>
                    <p className="subtitle">Define product variants like Color, Size, and Material.</p>
                </div>
                {!showForm && (
                    <button className="primary-btn" onClick={() => setShowForm(true)}>
                        <Plus size={18} />
                        <span>Add Attribute</span>
                    </button>
                )}
            </header>

            {showForm ? (
                <div className="form-card glass">
                    <h3>{editingAttribute ? 'Edit Attribute' : 'Create New Attribute'}</h3>
                    <form onSubmit={handleSubmit} className="admin-form">
                        <div className="form-group" style={{ maxWidth: '400px' }}>
                            <label>Attribute Name (e.g., Color)</label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ name: e.target.value })}
                                required
                            />
                        </div>
                        <div className="form-actions">
                            <button type="button" className="cancel-btn" onClick={() => {
                                setShowForm(false);
                                setEditingAttribute(null);
                            }}>Cancel</button>
                            <button type="submit" className="save-btn">Save</button>
                        </div>
                    </form>
                </div>
            ) : (
                <div className="list-container transparent" style={{ background: 'none', border: 'none' }}>
                    <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))' }}>
                        {loading ? (
                            <div className="loading-row">Loading attributes...</div>
                        ) : attributes.map((attr) => (
                            <div key={attr.id} className="section-card glass" style={{ minHeight: 'auto' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                    <h3 style={{ margin: 0 }}>{attr.name}</h3>
                                    <div className="action-btns">
                                        <button className="icon-btn edit" onClick={() => {
                                            setEditingAttribute(attr);
                                            setFormData({ name: attr.name });
                                            setShowForm(true);
                                        }}><Edit2 size={16} /></button>
                                        <button className="icon-btn delete" onClick={async () => {
                                            if (window.confirm('Delete this attribute?')) {
                                                await api.delete(`/attributes/${attr.id}`);
                                                fetchAttributes();
                                            }
                                        }}><Trash2 size={16} /></button>
                                    </div>
                                </div>

                                <div className="options-list" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
                                    {attr.options?.map((opt) => (
                                        <span key={opt.id} className="status-badge active" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.8rem' }}>
                                            {opt.value}
                                            <button style={{ color: 'inherit', display: 'flex' }} onClick={() => deleteOption(attr.id, opt.id)}>
                                                <Plus size={12} style={{ transform: 'rotate(45deg)' }} />
                                            </button>
                                        </span>
                                    ))}
                                    {(attr.options?.length === 0 || !attr.options) && <span className="no-img">No options defined</span>}
                                </div>

                                <div className="add-option" style={{ display: 'flex', gap: '0.5rem' }}>
                                    <input
                                        type="text"
                                        placeholder="New option..."
                                        style={{ padding: '0.5rem 1rem', flex: 1, borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-primary)', color: 'white' }}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                const val = (e.target as HTMLInputElement).value;
                                                if (val.trim()) {
                                                    addOption(attr.id, val.trim());
                                                    (e.target as HTMLInputElement).value = '';
                                                }
                                            }
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default AttributePage;
