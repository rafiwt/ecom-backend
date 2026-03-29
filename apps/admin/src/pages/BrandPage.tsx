import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { Plus, Edit2, Trash2, Eye, Search, Filter } from 'lucide-react';
import './CategoryPage.css'; // Reusing Category styles

interface Brand {
    id: number;
    name: string;
    slug: string;
    image: string | null;
    status: string;
}

const BrandPage: React.FC = () => {
    const [brands, setBrands] = useState<Brand[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingBrand, setEditingBrand] = useState<Brand | null>(null);

    const [formData, setFormData] = useState({
        name: '',
        slug: '',
        status: 'active'
    });
    const [imageFile, setImageFile] = useState<File | null>(null);

    const fetchBrands = async () => {
        try {
            setLoading(true);
            const response = await api.get('/brands');
            setBrands(response.data);
        } catch (error) {
            console.error('Failed to fetch brands', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBrands();
    }, []);

    const handleEdit = (brand: Brand) => {
        setEditingBrand(brand);
        setFormData({
            name: brand.name,
            slug: brand.slug,
            status: brand.status
        });
        setShowForm(true);
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm('Are you sure you want to delete this brand?')) return;
        try {
            await api.delete(`/brands/${id}`);
            fetchBrands();
        } catch (error) {
            alert('Failed to delete brand');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const data = new FormData();
        data.append('name', formData.name);
        data.append('slug', formData.slug);
        data.append('status', formData.status);
        if (imageFile) data.append('image', imageFile);

        try {
            if (editingBrand) {
                await api.put(`/brands/${editingBrand.id}`, data);
            } else {
                await api.post('/brands', data);
            }
            setShowForm(false);
            setEditingBrand(null);
            setFormData({ name: '', slug: '', status: 'active' });
            setImageFile(null);
            fetchBrands();
        } catch (error) {
            alert('Failed to save brand');
        }
    };

    return (
        <div className="admin-page category-page">
            <header className="page-header">
                <div>
                    <h1>Brands</h1>
                    <p className="subtitle">Manage product manufacturing brands.</p>
                </div>
                {!showForm && (
                    <button className="primary-btn" onClick={() => setShowForm(true)}>
                        <Plus size={18} />
                        <span>Add Brand</span>
                    </button>
                )}
            </header>

            {showForm ? (
                <div className="form-card glass">
                    <h3>{editingBrand ? 'Edit Brand' : 'Create New Brand'}</h3>
                    <form onSubmit={handleSubmit} className="admin-form">
                        <div className="form-grid">
                            <div className="form-group">
                                <label>Brand Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Slug</label>
                                <input
                                    type="text"
                                    value={formData.slug}
                                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Status</label>
                                <select
                                    value={formData.status}
                                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                >
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Brand Logo</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => setImageFile(e.target.files ? e.target.files[0] : null)}
                                />
                            </div>
                        </div>
                        <div className="form-actions">
                            <button type="button" className="cancel-btn" onClick={() => {
                                setShowForm(false);
                                setEditingBrand(null);
                            }}>Cancel</button>
                            <button type="submit" className="save-btn">Save Brand</button>
                        </div>
                    </form>
                </div>
            ) : (
                <div className="list-container glass">
                    <div className="list-toolbar">
                        <div className="search-input">
                            <Search size={18} />
                            <input type="text" placeholder="Filter brands..." />
                        </div>
                        <button className="filter-btn"><Filter size={18} /> <span>Filter</span></button>
                    </div>

                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Logo</th>
                                <th>Name</th>
                                <th>Slug</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={5} className="loading-row">Loading brands...</td></tr>
                            ) : brands.length === 0 ? (
                                <tr><td colSpan={5} className="empty-row">No brands found.</td></tr>
                            ) : (
                                brands.map((brand) => (
                                    <tr key={brand.id}>
                                        <td>
                                            <div className="table-img">
                                                {brand.image ? (
                                                    <img src={`http://localhost:3000${brand.image}`} alt={brand.name} />
                                                ) : <div className="no-img">No Logo</div>}
                                            </div>
                                        </td>
                                        <td><span className="bold-text">{brand.name}</span></td>
                                        <td>{brand.slug}</td>
                                        <td>
                                            <span className={`status-badge ${brand.status}`}>
                                                {brand.status}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="action-btns">
                                                <button className="icon-btn view"><Eye size={16} /></button>
                                                <button className="icon-btn edit" onClick={() => handleEdit(brand)}><Edit2 size={16} /></button>
                                                <button className="icon-btn delete" onClick={() => handleDelete(brand.id)}><Trash2 size={16} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default BrandPage;
