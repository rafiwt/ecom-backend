import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Bell, Search, User } from 'lucide-react';
import './Header.css';

const Header: React.FC = () => {
    const { user } = useAuth();

    return (
        <header className="main-header glass">
            <div className="search-bar">
                <Search size={18} className="search-icon" />
                <input type="text" placeholder="Search for products, orders..." />
            </div>

            <div className="header-actions">
                <button className="action-btn">
                    <Bell size={20} />
                    <span className="notification-badge"></span>
                </button>

                <div className="user-profile">
                    <div className="user-info">
                        <span className="user-name">{user?.name || 'Admin User'}</span>
                        <span className="user-role">{user?.role || 'Super Admin'}</span>
                    </div>
                    <div className="avatar">
                        <User size={20} />
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
