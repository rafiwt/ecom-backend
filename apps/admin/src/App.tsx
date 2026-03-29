import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import MainLayout from './layouts/MainLayout';
import Dashboard from './pages/Dashboard';
import LoginPage from './pages/LoginPage';
import CategoryPage from './pages/CategoryPage';
import BrandPage from './pages/BrandPage';
import AttributePage from './pages/AttributePage';
import ProductPage from './pages/ProductPage';
import OrderPage from './pages/OrderPage';
import SliderPage from './pages/SliderPage';
import PageManager from './pages/PageManager';
import ContactPage from './pages/ContactPage';
import SettingsPage from './pages/SettingsPage';
import './styles/variables.css';

// Protected Route Wrapper
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--bg-primary)',
        color: 'var(--text-primary)'
      }}>
        Loading Admin Panel...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Auth routes */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protected Main Layout */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />

            {/* Placeholder routes for other modules */}
            <Route path="categories" element={<CategoryPage />} />
            <Route path="brands" element={<BrandPage />} />
            <Route path="attributes" element={<AttributePage />} />
            <Route path="products" element={<ProductPage />} />
            <Route path="orders" element={<OrderPage />} />
            <Route path="sliders" element={<SliderPage />} />
            <Route path="pages" element={<PageManager />} />
            <Route path="messages" element={<ContactPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="users" element={<div>User management module coming soon.</div>} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
