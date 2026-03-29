import React from 'react';
import {
    Users,
    ShoppingBag,
    DollarSign,
    TrendingUp
} from 'lucide-react';
import './Dashboard.css';

const Dashboard: React.FC = () => {
    const stats = [
        { title: 'Total Revenue', value: '$12,450', icon: <DollarSign size={24} />, trend: '+12.5%', color: 'var(--success)' },
        { title: 'Active Orders', value: '45', icon: <ShoppingBag size={24} />, trend: '+8.2%', color: 'var(--info)' },
        { title: 'New Customers', value: '1,240', icon: <Users size={24} />, trend: '+5.1%', color: 'var(--accent-primary)' },
        { title: 'Avg. Order Value', value: '$245', icon: <TrendingUp size={24} />, trend: '-2.4%', color: 'var(--warning)' },
    ];

    return (
        <div className="dashboard-container">
            <header className="page-header">
                <div>
                    <h1>Dashboard</h1>
                    <p className="subtitle">Welcome back to your administration panel.</p>
                </div>
                <button className="primary-btn">Generate Report</button>
            </header>

            <div className="stats-grid">
                {stats.map((stat, idx) => (
                    <div key={idx} className="stat-card glass">
                        <div className="stat-icon" style={{ backgroundColor: `rgba(${stat.color}, 0.1)`, color: stat.color }}>
                            {stat.icon}
                        </div>
                        <div className="stat-info">
                            <span className="stat-title">{stat.title}</span>
                            <h2 className="stat-value">{stat.value}</h2>
                            <span className={`stat-trend ${stat.trend.startsWith('+') ? 'up' : 'down'}`}>
                                {stat.trend} <span>vs last month</span>
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            <div className="dashboard-sections">
                <div className="section-card glass recent-orders">
                    <h3>Recent Orders</h3>
                    <div className="placeholder-content">
                        <p>Order data visualization will go here.</p>
                    </div>
                </div>

                <div className="section-card glass revenue-chart">
                    <h3>Revenue Overview</h3>
                    <div className="placeholder-content">
                        <p>Chart visualization will go here.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
