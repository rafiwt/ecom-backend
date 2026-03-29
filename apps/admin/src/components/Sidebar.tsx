import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard,
    Package,
    Layers,
    Tag,
    ShoppingCart,
    Settings,
    Settings2,
    Users,
    Image as ImageIcon,
    FileText,
    Mail,
    LogOut
} from 'lucide-react';
import './Sidebar.css';

const Sidebar: React.FC = () => {
    const { logout } = useAuth();

    const menuItems = [
        { title: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/' },
        { title: 'Categories', icon: <Layers size={20} />, path: '/categories' },
        { title: 'Brands', icon: <Tag size={20} />, path: '/brands' },
        { title: 'Attributes', icon: <Settings2 size={20} />, path: '/attributes' },
        { title: 'Products', icon: <Package size={20} />, path: '/products' },
        { title: 'Orders', icon: <ShoppingCart size={20} />, path: '/orders' },
        { title: 'Sliders', icon: <ImageIcon size={20} />, path: '/sliders' },
        { title: 'Pages', icon: <FileText size={20} />, path: '/pages' },
        { title: 'Contact Messages', icon: <Mail size={20} />, path: '/messages' },
        { title: 'Global Settings', icon: <Settings size={20} />, path: '/settings' },
        { title: 'User Management', icon: <Users size={20} />, path: '/users' },
    ];

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <h1 className="logo-text">ECOM<span>ADMIN</span></h1>
            </div>

            <nav className="sidebar-nav">
                <ul>
                    {menuItems.map((item) => (
                        <li key={item.path}>
                            <NavLink
                                to={item.path}
                                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link') as string}
                            >
                                <span className="nav-icon">{item.icon}</span>
                                <span className="nav-text">{item.title}</span>
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </nav>

            <div className="sidebar-footer">
                <button className="logout-btn" onClick={logout}>
                    <LogOut size={20} />
                    <span>Logout</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
