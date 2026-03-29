import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { Plus, Edit2, Trash2, Eye, Search, Filter } from 'lucide-react';
import './CategoryPage.css';

interface Category {
    id: number;
    name: string;
    slug: string;
    image: string | null;
    status: string;
}

const CategoryPage: React.FC = () => {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);

    // Form states
    const [formData, setFormData] = useState({
        name: '',
        slug: '',
        status: 'active'
    });
    const [imageFile, setImageFile] = useState<File | null>(null);

    const fetchCategories = async () => {
        try {
            setLoading(true);
            const response = await api.get('/categories');
            setCategories(response.data);
        } catch (error) {
            console.error('Failed to fetch categories', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const handleEdit = (category: Category) => {
        setEditingCategory(category);
        setFormData({
            name: category.name,
            slug: category.slug,
            status: category.status
        });
        setShowForm(true);
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm('Are you sure you want to delete this category?')) return;
        try {
            await api.delete(`/categories/${id}`);
            fetchCategories();
        } catch (error) {
            alert('Failed to delete category');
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
            if (editingCategory) {
                await api.put(`/categories/${editingCategory.id}`, data);
            } else {
                await api.post('/categories', data);
            }
            setShowForm(false);
            setEditingCategory(null);
            setFormData({ name: '', slug: '', status: 'active' });
            setImageFile(null);
            fetchCategories();
        } catch (error) {
            alert('Failed to save category');
        }
    };

    return (
        <div className="admin-page category-page">
            <header className="page-header">
                <div>
                    <h1>Categories</h1>
                    <p className="subtitle">Manage your product categorization hierarchy.</p>
                </div>
                {!showForm && (
                    <button className="primary-btn" onClick={() => setShowForm(true)}>
                        <Plus size={18} />
                        <span>Add Category</span>
                    </button>
                )}
            </header>

            {showForm ? (
                <div className="form-card glass">
                    <h3>{editingCategory ? 'Edit Category' : 'Create New Category'}</h3>
                    <form onSubmit={handleSubmit} className="admin-form">
                        <div className="form-grid">
                            <div className="form-group">
                                <label>Category Name</label>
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
                                <label>Category Image</label>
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
                                setEditingCategory(null);
                            }}>Cancel</button>
                            <button type="submit" className="save-btn">Save Category</button>
                        </div>
                    </form>
                </div>
            ) : (
                <div className="list-container glass">
                    <div className="list-toolbar">
                        <div className="search-input">
                            <Search size={18} />
                            <input type="text" placeholder="Filter categories..." />
                        </div>
                        <button className="filter-btn"><Filter size={18} /> <span>Filter</span></button>
                    </div>

                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Image</th>
                                <th>Name</th>
                                <th>Slug</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={5} className="loading-row">Loading categories...</td></tr>
                            ) : categories.length === 0 ? (
                                <tr><td colSpan={5} className="empty-row">No categories found.</td></tr>
                            ) : (
                                categories.map((cat) => (
                                    <tr key={cat.id}>
                                        <td>
                                            <div className="table-img">
                                                {cat.image ? (
                                                    <img src={`http://localhost:3000${cat.image}`} alt={cat.name} />
                                                ) : <div className="no-img">No Img</div>}
                                            </div>
                                        </td>
                                        <td><span className="bold-text">{cat.name}</span></td>
                                        <td>{cat.slug}</td>
                                        <td>
                                            <span className={`status-badge ${cat.status}`}>
                                                {cat.status}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="action-btns">
                                                <button className="icon-btn view"><Eye size={16} /></button>
                                                <button className="icon-btn edit" onClick={() => handleEdit(cat)}><Edit2 size={16} /></button>
                                                <button className="icon-btn delete" onClick={() => handleDelete(cat.id)}><Trash2 size={16} /></button>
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

export default CategoryPage;
