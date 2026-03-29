import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { Eye, Search, Filter, ShoppingBag, Truck, CheckCircle, Clock, XCircle, ChevronDown, ChevronUp } from 'lucide-react';
import './CategoryPage.css';

interface OrderItem {
    id: number;
    product_variant_id: number;
    quantity: number;
    unit_price: number;
    total: number;
    variant?: {
        sku: string;
        product?: { title: string }
    }
}

interface Order {
    id: number;
    order_number: string;
    total_amount: number;
    discount_amount: number;
    grand_total: number;
    order_status: string;
    payment_status: string;
    shipping_address: string;
    createdAt: string;
    User?: { name: string; email: string };
    items?: OrderItem[];
}

const OrderPage: React.FC = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [expandedOrder, setExpandedOrder] = useState<number | null>(null);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const response = await api.get('/orders');
            setOrders(response.data);
        } catch (error) {
            console.error('Failed to fetch orders', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const updateStatus = async (orderId: number, newStatus: string) => {
        try {
            await api.put(`/orders/${orderId}/status`, { status: newStatus });
            fetchOrders();
        } catch (error) {
            alert('Failed to update status');
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status.toLowerCase()) {
            case 'pending': return <Clock size={16} />;
            case 'processing': return <Truck size={16} />;
            case 'shipped': return <Truck size={16} />;
            case 'delivered': return <CheckCircle size={16} />;
            case 'cancelled': return <XCircle size={16} />;
            default: return <ShoppingBag size={16} />;
        }
    };

    return (
        <div className="admin-page category-page">
            <header className="page-header">
                <div>
                    <h1>Orders</h1>
                    <p className="subtitle">Track and manage customer orders and fulfillment.</p>
                </div>
            </header>

            <div className="list-container glass">
                <div className="list-toolbar">
                    <div className="search-input">
                        <Search size={18} />
                        <input type="text" placeholder="Search Order # or Customer..." />
                    </div>
                    <button className="filter-btn"><Filter size={18} /> <span>Filter</span></button>
                </div>

                <table className="admin-table">
                    <thead>
                        <tr>
                            <th style={{ width: '40px' }}></th>
                            <th>Order Number</th>
                            <th>Customer</th>
                            <th>Date</th>
                            <th>Total</th>
                            <th>Status</th>
                            <th>Payment</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan={8} className="loading-row">Loading orders...</td></tr>
                        ) : orders.length === 0 ? (
                            <tr><td colSpan={8} className="empty-row">No orders found.</td></tr>
                        ) : (
                            orders.map((order) => (
                                <React.Fragment key={order.id}>
                                    <tr onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)} style={{ cursor: 'pointer' }}>
                                        <td>{expandedOrder === order.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}</td>
                                        <td><span className="bold-text">#{order.order_number}</span></td>
                                        <td>
                                            <div style={{ fontSize: '0.85rem' }}>
                                                <div className="bold-text">{order.User?.name || 'Guest'}</div>
                                                <div style={{ color: 'var(--text-muted)' }}>{order.User?.email || 'N/A'}</div>
                                            </div>
                                        </td>
                                        <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                                        <td><span className="bold-text">${order.grand_total}</span></td>
                                        <td>
                                            <span className={`status-badge ${order.order_status}`}>
                                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                                                    {getStatusIcon(order.order_status)}
                                                    {order.order_status}
                                                </span>
                                            </span>
                                        </td>
                                        <td>
                                            <span className={`status-badge ${order.payment_status === 'paid' ? 'active' : 'inactive'}`}>
                                                {order.payment_status}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="action-btns" onClick={e => e.stopPropagation()}>
                                                <button className="icon-btn view" onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}><Eye size={16} /></button>
                                                <select
                                                    className="status-select"
                                                    value={order.order_status}
                                                    onChange={(e) => updateStatus(order.id, e.target.value)}
                                                    style={{ background: 'var(--bg-secondary)', color: 'white', border: '1px solid var(--border-color)', borderRadius: '4px', padding: '2px' }}
                                                >
                                                    <option value="pending">Pending</option>
                                                    <option value="processing">Processing</option>
                                                    <option value="shipped">Shipped</option>
                                                    <option value="delivered">Delivered</option>
                                                    <option value="cancelled">Cancelled</option>
                                                </select>
                                            </div>
                                        </td>
                                    </tr>
                                    {expandedOrder === order.id && (
                                        <tr className="expanded-row">
                                            <td colSpan={8} style={{ backgroundColor: 'rgba(56, 189, 248, 0.02)', padding: '1.5rem 3rem' }}>
                                                <div className="order-details-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                                                    <div>
                                                        <h4 style={{ marginBottom: '1rem' }}>Shipping Address</h4>
                                                        <p style={{ whiteSpace: 'pre-wrap', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{order.shipping_address || 'No address provided'}</p>
                                                    </div>
                                                    <div>
                                                        <h4 style={{ marginBottom: '1rem' }}>Order Items</h4>
                                                        <table style={{ width: '100%', fontSize: '0.85rem' }}>
                                                            <thead>
                                                                <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                                                                    <th style={{ textAlign: 'left', padding: '0.5rem' }}>Item</th>
                                                                    <th style={{ textAlign: 'center', padding: '0.5rem' }}>Qty</th>
                                                                    <th style={{ textAlign: 'right', padding: '0.5rem' }}>Price</th>
                                                                </tr>
                                                            </thead>
                                                            <tbody>
                                                                {order.items?.map((item, idx) => (
                                                                    <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                                                        <td style={{ padding: '0.5rem' }}>
                                                                            <div className="bold-text">{item.variant?.product?.title || 'Unknown Product'}</div>
                                                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>SKU: {item.variant?.sku}</div>
                                                                        </td>
                                                                        <td style={{ textAlign: 'center', padding: '0.5rem' }}>{item.quantity}</td>
                                                                        <td style={{ textAlign: 'right', padding: '0.5rem' }}>${item.unit_price}</td>
                                                                    </tr>
                                                                ))}
                                                            </tbody>
                                                            <tfoot>
                                                                <tr>
                                                                    <td colSpan={2} style={{ textAlign: 'right', padding: '0.5rem', fontWeight: 'bold' }}>Grand Total:</td>
                                                                    <td style={{ textAlign: 'right', padding: '0.5rem', fontWeight: 'bold' }}>${order.grand_total}</td>
                                                                </tr>
                                                            </tfoot>
                                                        </table>
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default OrderPage;

