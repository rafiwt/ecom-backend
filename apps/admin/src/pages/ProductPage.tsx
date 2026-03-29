import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { Plus, Trash2, Edit2, ChevronDown, ChevronUp, Image as ImageIcon, Search, Filter, X, Save } from 'lucide-react';
import './CategoryPage.css';

interface AttributeOption {
    id: number;
    value: string;
    attribute_id: number;
}

interface Attribute {
    id: number;
    name: string;
    options?: AttributeOption[];
}

interface ProductVariant {
    id?: number;
    sku: string;
    price: number | string;
    stock: number;
    options: any[]; // Can be IDs (in form) or full objects (from API)
}

interface Product {
    id: number;
    title: string;
    slug: string;
    sku: string;
    base_price: number;
    description?: string;
    status: string;
    main_image: string | null;
    category_id?: number;
    brand_id?: number;
    Category?: { name: string };
    Brand?: { name: string };
    variants?: ProductVariant[];
}

const ProductPage: React.FC = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [expandedProduct, setExpandedProduct] = useState<number | null>(null);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [categories, setCategories] = useState<any[]>([]);
    const [brands, setBrands] = useState<any[]>([]);
    const [attributes, setAttributes] = useState<Attribute[]>([]);

    // Form states
    const [formData, setFormData] = useState({
        title: '',
        slug: '',
        description: '',
        category_id: '',
        brand_id: '',
        base_price: '',
        sku: '',
        status: 'active'
    });
    const [mainImage, setMainImage] = useState<File | null>(null);
    const [variants, setVariants] = useState<ProductVariant[]>([]);
    const [selectedAttributes, setSelectedAttributes] = useState<number[]>([]);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const response = await api.get('/products');
            setProducts(response.data);
        } catch (error) {
            console.error('Failed to fetch products', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchDependencies = async () => {
        try {
            const [catRes, brandRes, attrRes] = await Promise.all([
                api.get('/categories'),
                api.get('/brands'),
                api.get('/attributes')
            ]);
            setCategories(catRes.data);
            setBrands(brandRes.data);
            setAttributes(attrRes.data);
        } catch (error) {
            console.error('Failed to fetch dependencies', error);
        }
    };

    useEffect(() => {
        fetchProducts();
        fetchDependencies();
    }, []);

    const generateVariants = () => {
        if (selectedAttributes.length === 0) return;

        // Take selected attributes and their options
        const activeAttrs = attributes.filter(a => selectedAttributes.includes(a.id));

        // Cartesian product of options
        let result: any[][] = [[]];
        activeAttrs.forEach(attr => {
            const temp: any[][] = [];
            result.forEach(row => {
                attr.options?.forEach(opt => {
                    temp.push([...row, opt.id]);
                });
            });
            result = temp;
        });

        const newVariants = result.map((combo, index) => ({
            sku: `${formData.sku || 'PROD'} -${index + 1} `,
            price: formData.base_price || 0,
            stock: 0,
            options: combo
        }));

        setVariants(newVariants);
    };

    const handleAddVariant = () => {
        setVariants([...variants, { sku: '', price: formData.base_price || 0, stock: 0, options: [] }]);
    };

    const removeVariant = (index: number) => {
        setVariants(variants.filter((_, i) => i !== index));
    };

    const updateVariant = (index: number, field: keyof ProductVariant, value: any) => {
        const updated = [...variants];
        updated[index] = { ...updated[index], [field]: value };
        setVariants(updated);
    };

    const handleVariantOptionChange = (variantIndex: number, attributeId: number, optionId: number) => {
        const updated = [...variants];
        const currentOptions = [...updated[variantIndex].options];

        const attr = attributes.find(a => a.id === attributeId);
        if (!attr) return;

        const attrOptionIds = attr.options?.map(o => o.id) || [];
        const filteredOptions = currentOptions.filter(id => !attrOptionIds.includes(id));

        const newOptions = [...filteredOptions, optionId];

        // Check for duplicates
        if (variants.some((v, i) => i !== variantIndex && v.options.length === newOptions.length && v.options.every(opt => newOptions.includes(opt)))) {
            alert('This variant combination already exists!');
            return;
        }

        updated[variantIndex].options = newOptions;
        setVariants(updated);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const data = new FormData();
        Object.entries(formData).forEach(([key, value]) => data.append(key, value));
        if (mainImage) data.append('main_image', mainImage);

        // Append variants as JSON string
        data.append('variants', JSON.stringify(variants));

        try {
            if (editingProduct) {
                await api.put(`/products/${editingProduct.id}`, data);
            } else {
                await api.post('/products', data);
            }
            setShowForm(false);
            setEditingProduct(null);
            fetchProducts();
            // Reset form
            setFormData({ title: '', slug: '', description: '', category_id: '', brand_id: '', base_price: '', sku: '', status: 'active' });
            setVariants([]);
            setMainImage(null);
        } catch (error) {
            alert('Failed to save product');
        }
    };

    const handleEdit = (product: Product) => {
        setEditingProduct(product);
        setFormData({
            title: product.title,
            slug: product.slug,
            description: product.description || '',
            category_id: product.category_id?.toString() || '',
            brand_id: product.brand_id?.toString() || '',
            base_price: product.base_price.toString(),
            sku: product.sku || '',
            status: product.status
        });

        // Map variants and their options
        const mappedVariants = product.variants?.map(v => ({
            id: v.id,
            sku: v.sku,
            price: v.price,
            stock: v.stock,
            options: v.options.map(opt => typeof opt === 'object' ? opt.id : opt)
        })) || [];

        setVariants(mappedVariants);
        setShowForm(true);
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm('Are you sure? This will delete all variants as well.')) return;
        try {
            await api.delete(`/products/${id}`);
            fetchProducts();
        } catch (error) {
            alert('Deletion failed');
        }
    };

    // Helper to get option label for summary
    const getOptionLabel = (optionId: number) => {
        for (const attr of attributes) {
            const opt = attr.options?.find(o => o.id === optionId);
            if (opt) return `${attr.name}: ${opt.value} `;
        }
        return `Option ${optionId} `;
    };

    return (
        <div className="admin-page category-page">
            <header className="page-header">
                <div>
                    <h1>Products</h1>
                    <p className="subtitle">Manage your catalog, inventory, and variants.</p>
                </div>
                {!showForm && (
                    <button className="primary-btn" onClick={() => setShowForm(true)}>
                        <Plus size={18} />
                        <span>Add Product</span>
                    </button>
                )}
            </header>

            {showForm ? (
                <div className="form-card glass">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                        <h3>{editingProduct ? 'Edit Product' : 'Create New Product'}</h3>
                        <button className="icon-btn delete" onClick={() => {
                            setShowForm(false);
                            setEditingProduct(null);
                            // Reset form
                            setFormData({ title: '', slug: '', description: '', category_id: '', brand_id: '', base_price: '', sku: '', status: 'active' });
                            setVariants([]);
                        }}><X size={20} /></button>
                    </div>

                    <form onSubmit={handleSubmit} className="admin-form">
                        <div className="form-grid">
                            <div className="form-group">
                                <label>Product Title</label>
                                <input type="text" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label>Slug</label>
                                <input type="text" value={formData.slug} onChange={e => setFormData({ ...formData, slug: e.target.value })} placeholder="auto-generated-if-empty" />
                            </div>
                            <div className="form-group">
                                <label>Category</label>
                                <select value={formData.category_id} onChange={e => setFormData({ ...formData, category_id: e.target.value })} required>
                                    <option value="">Select Category</option>
                                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Brand</label>
                                <select value={formData.brand_id} onChange={e => setFormData({ ...formData, brand_id: e.target.value })}>
                                    <option value="">Select Brand</option>
                                    {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Base Price</label>
                                <input type="number" step="0.01" value={formData.base_price} onChange={e => setFormData({ ...formData, base_price: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label>Main SKU</label>
                                <input type="text" value={formData.sku} onChange={e => setFormData({ ...formData, sku: e.target.value })} />
                            </div>
                            <div className="form-group" style={{ gridColumn: 'span 2' }}>
                                <label>Description</label>
                                <textarea rows={3} value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>Main Image</label>
                                <input type="file" onChange={e => setMainImage(e.target.files ? e.target.files[0] : null)} />
                            </div>
                            <div className="form-group">
                                <label>Status</label>
                                <select value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })}>
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                </select>
                            </div>
                        </div>

                        <div className="variants-section" style={{ marginTop: '2rem', paddingTop: '2rem', borderTop: '1px solid var(--border-color)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                <div>
                                    <h4>Product Variants</h4>
                                    <p className="subtitle">Add different sizes, colors, or versions of this product.</p>
                                </div>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <button type="button" className="secondary-btn" onClick={generateVariants} disabled={selectedAttributes.length === 0}>
                                        Auto-Generate
                                    </button>
                                    <button type="button" className="primary-btn" onClick={handleAddVariant}>
                                        <Plus size={16} /> Add Custom
                                    </button>
                                </div>
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ fontSize: '0.85rem', marginBottom: '0.5rem', display: 'block' }}>Select Attributes for Auto-Generation:</label>
                                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                                    {attributes.map(attr => (
                                        <label key={attr.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', background: 'var(--bg-primary)', padding: '0.5rem 1rem', borderRadius: '8px' }}>
                                            <input
                                                type="checkbox"
                                                checked={selectedAttributes.includes(attr.id)}
                                                onChange={e => {
                                                    if (e.target.checked) setSelectedAttributes([...selectedAttributes, attr.id]);
                                                    else setSelectedAttributes(selectedAttributes.filter(id => id !== attr.id));
                                                }}
                                            />
                                            {attr.name}
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className="variant-list">
                                {variants.length > 0 ? (
                                    <table className="admin-table">
                                        <thead>
                                            <tr>
                                                <th>SKU</th>
                                                <th>Price</th>
                                                <th>Stock</th>
                                                <th>Options</th>
                                                <th></th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {variants.map((v, i) => (
                                                <tr key={i}>
                                                    <td>
                                                        <input
                                                            className="table-input"
                                                            type="text"
                                                            value={v.sku}
                                                            onChange={e => updateVariant(i, 'sku', e.target.value)}
                                                        />
                                                    </td>
                                                    <td>
                                                        <input
                                                            className="table-input"
                                                            type="number"
                                                            value={v.price}
                                                            onChange={e => updateVariant(i, 'price', e.target.value)}
                                                        />
                                                    </td>
                                                    <td>
                                                        <input
                                                            className="table-input"
                                                            type="number"
                                                            value={v.stock}
                                                            onChange={e => updateVariant(i, 'stock', parseInt(e.target.value) || 0)}
                                                        />
                                                    </td>
                                                    <td>
                                                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                                            {selectedAttributes.length > 0 ? (
                                                                selectedAttributes.map(attrId => {
                                                                    const attr = attributes.find(a => a.id === attrId);
                                                                    const selectedOptionId = v.options.find(optId => {
                                                                        const id = typeof optId === 'object' ? optId.id : optId;
                                                                        return attr?.options?.some(o => o.id === id);
                                                                    });
                                                                    const currentId = typeof selectedOptionId === 'object' ? selectedOptionId.id : selectedOptionId;
                                                                    return (
                                                                        <div key={attrId} style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                                                                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{attr?.name}</span>
                                                                            <select
                                                                                className="table-input"
                                                                                value={currentId || ''}
                                                                                onChange={e => handleVariantOptionChange(i, attrId, parseInt(e.target.value))}
                                                                                style={{ minWidth: '80px', padding: '2px' }}
                                                                            >
                                                                                <option value="">Select</option>
                                                                                {attr?.options?.map(opt => (
                                                                                    <option key={opt.id} value={opt.id}>{opt.value}</option>
                                                                                ))}
                                                                            </select>
                                                                        </div>
                                                                    );
                                                                })
                                                            ) : (
                                                                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Select attributes above first</span>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <button type="button" className="icon-btn delete" onClick={() => removeVariant(i)}><Trash2 size={14} /></button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                ) : (
                                    <div className="empty-row" style={{ padding: '2rem', border: '1px dashed var(--border-color)', borderRadius: '12px' }}>
                                        No variants added yet. Use auto-generate or add custom variants.
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="form-actions" style={{ marginTop: '3rem' }}>
                            <button type="button" className="cancel-btn" onClick={() => setShowForm(false)}>Cancel</button>
                            <button type="submit" className="save-btn"><Save size={18} /> Save Product & Variants</button>
                        </div>
                    </form>
                </div>
            ) : (
                <div className="list-container glass">
                    <div className="list-toolbar">
                        <div className="search-input">
                            <Search size={18} />
                            <input type="text" placeholder="Search SKU or Title..." />
                        </div>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <select className="filter-select" style={{ padding: '0.5rem', borderRadius: '8px', background: 'var(--bg-primary)', color: 'white', border: '1px solid var(--border-color)' }}>
                                <option>All Categories</option>
                                {categories.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                            <select className="filter-select" style={{ padding: '0.5rem', borderRadius: '8px', background: 'var(--bg-primary)', color: 'white', border: '1px solid var(--border-color)' }}>
                                <option>All Brands</option>
                                {brands.map((b: any) => <option key={b.id} value={b.id}>{b.name}</option>)}
                            </select>
                            <button className="filter-btn"><Filter size={18} /> <span>Filter</span></button>
                        </div>
                    </div>

                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th style={{ width: '40px' }}></th>
                                <th>Product</th>
                                <th>SKU</th>
                                <th>Category/Brand</th>
                                <th>Price</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={7} className="loading-row">Loading products...</td></tr>
                            ) : products.length === 0 ? (
                                <tr><td colSpan={7} className="empty-row">No products found.</td></tr>
                            ) : (
                                products.map((prod) => (
                                    <React.Fragment key={prod.id}>
                                        <tr onClick={() => setExpandedProduct(expandedProduct === prod.id ? null : prod.id)} style={{ cursor: 'pointer' }}>
                                            <td>{expandedProduct === prod.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}</td>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                                    <div className="table-img">
                                                        {prod.main_image ? (
                                                            <img src={`http://localhost:3000${prod.main_image}`} alt={prod.title} />
                                                        ) : <ImageIcon size={20} className="no-img" />}
                                                    </div >
                                                    <span className="bold-text">{prod.title}</span>
                                                </div >
                                            </td >
                                            <td><code style={{ background: 'var(--bg-secondary)', padding: '2px 6px', borderRadius: '4px' }}>{prod.sku}</code></td>
                                            <td>
                                                <div style={{ fontSize: '0.85rem' }}>
                                                    <div>{prod.Category?.name || 'Uncategorized'}</div>
                                                    <div style={{ color: 'var(--text-muted)' }}>{prod.Brand?.name || 'No Brand'}</div>
                                                </div>
                                            </td>
                                            <td>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                                                    <span>$ {prod.base_price}</span>
                                                    <span className={`status-badge ${prod.status === 'active' ? 'active' : 'inactive'}`} style={{ fontSize: '0.7rem' }}>{prod.status}</span>
                                                </div>
                                            </td>
                                            <td onClick={e => e.stopPropagation()}>
                                                <div className="action-btns">
                                                    <button className="icon-btn edit" title="Edit Product" onClick={() => handleEdit(prod)}><Edit2 size={16} /></button>
                                                    <button className="icon-btn delete" title="Delete Product" onClick={() => handleDelete(prod.id)}><Trash2 size={16} /></button>
                                                </div>
                                            </td>
                                        </tr >
                                        {expandedProduct === prod.id && (
                                            <tr className="expanded-row">
                                                <td colSpan={7} style={{ backgroundColor: 'rgba(56, 189, 248, 0.02)', padding: '1.5rem 3rem' }}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                                        <div style={{ flex: 1 }}>
                                                            <h4 style={{ marginBottom: '1rem' }}>Product Variants</h4>
                                                            {prod.variants && prod.variants.length > 0 ? (
                                                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
                                                                    {prod.variants.map((v, idx) => (
                                                                        <div key={idx} className="glass" style={{ padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                                                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>SKU: {v.sku}</div>
                                                                            <div style={{ fontWeight: 'bold', margin: '0.2rem 0' }}>Price: ${v.price}</div>
                                                                            <div style={{ fontSize: '0.8rem', marginBottom: '0.5rem' }}>Stock: {v.stock}</div>
                                                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                                                                                {Array.isArray(v.options) && v.options.map((opt: any, oIdx: number) => {
                                                                                    const attrName = opt.attribute?.name || (typeof opt === 'number' ? getOptionLabel(opt).split(':')[0] : '');
                                                                                    const optValue = opt.value || (typeof opt === 'number' ? getOptionLabel(opt).split(':')[1] : '');
                                                                                    return (
                                                                                        <span key={oIdx} className="status-badge active" style={{ fontSize: '0.65rem', padding: '1px 6px' }}>
                                                                                            {attrName}:{optValue}
                                                                                        </span>
                                                                                    );
                                                                                })}
                                                                            </div>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            ) : (
                                                                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>No variants defined for this product.</p>
                                                            )}
                                                        </div>
                                                        <button className="primary-btn" style={{ padding: '0.4rem 1rem', fontSize: '0.8rem' }}>Manage Variants</button>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </React.Fragment >
                                ))
                            )}
                        </tbody >
                    </table >
                </div >
            )}
        </div >
    );
};

export default ProductPage;

