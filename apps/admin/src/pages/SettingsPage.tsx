import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { Save, Globe, Mail, Phone, MapPin, Share2 } from 'lucide-react';
import './CategoryPage.css';

const SettingsPage: React.FC = () => {
    const [settings, setSettings] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const fetchSettings = async () => {
        try {
            setLoading(true);
            const response = await api.get('/settings');
            setSettings(response.data);
        } catch (error) {
            console.error('Failed to fetch settings', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchSettings(); }, []);

    const handleChange = (key: string, value: string) => {
        setSettings(prev => prev.map(s => s.key === key ? { ...s, value } : s));
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            // Save each setting sequentially or via a bulk update if the API supports it
            // Our previous API design has individual updates. 
            for (const setting of settings) {
                await api.put(`/settings/${setting.key}`, { value: setting.value });
            }
            alert('Settings saved successfully!');
        } catch (error) {
            alert('Failed to save settings');
        } finally {
            setSaving(false);
        }
    };

    const renderSettingInput = (setting: any) => {
        const icon = () => {
            if (setting.key.includes('email')) return <Mail size={18} />;
            if (setting.key.includes('phone')) return <Phone size={18} />;
            if (setting.key.includes('address')) return <MapPin size={18} />;
            if (setting.key.includes('social') || setting.key.includes('link')) return <Share2 size={18} />;
            return <Globe size={18} />;
        };

        return (
            <div key={setting.key} className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label style={{ textTransform: 'capitalize' }}>{setting.key.replace(/_/g, ' ')}</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '0 1rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>{icon()}</span>
                    <input
                        type="text"
                        value={setting.value}
                        onChange={e => handleChange(setting.key, e.target.value)}
                        style={{ border: 'none', background: 'none', padding: '0.75rem 0' }}
                    />
                </div>
            </div>
        );
    };

    const groupedSettings = settings.reduce((acc: any, curr: any) => {
        if (!acc[curr.group]) acc[curr.group] = [];
        acc[curr.group].push(curr);
        return acc;
    }, {});

    return (
        <div className="admin-page category-page">
            <header className="page-header">
                <div>
                    <h1>Global Settings</h1>
                    <p className="subtitle">Configure site-wide metadata, contact info, and integrations.</p>
                </div>
                <button className="primary-btn" onClick={handleSave} disabled={saving}>
                    <Save size={18} />
                    <span>{saving ? 'Saving...' : 'Save All Changes'}</span>
                </button>
            </header>

            {loading ? (
                <div className="loading-row glass" style={{ padding: '4rem' }}>Loading settings...</div>
            ) : (
                <form onSubmit={handleSave} className="settings-form" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '2rem' }}>
                    {Object.entries(groupedSettings).map(([group, items]: [string, any]) => (
                        <div key={group} className="section-card glass" style={{ padding: '2rem' }}>
                            <h3 style={{ textTransform: 'capitalize', marginBottom: '2rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
                                {group} Settings
                            </h3>
                            {items.map((item: any) => renderSettingInput(item))}
                        </div>
                    ))}
                </form>
            )}
        </div>
    );
};

export default SettingsPage;
