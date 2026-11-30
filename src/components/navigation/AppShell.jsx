import React, { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  Home,
  Camera,
  Sparkles,
  Palette,
  Sliders,
  Images,
  Settings,
  Download
} from 'lucide-react';
import { useGalleryStore } from '../../stores/galleryStore';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/camera', label: 'Camera', icon: Camera },
  { to: '/ar-studio', label: 'AR Studio', icon: Sparkles },
  { to: '/filters', label: 'Filters', icon: Palette },
  { to: '/editor', label: 'Editor', icon: Sliders },
  { to: '/gallery', label: 'Gallery', icon: Images },
  { to: '/settings', label: 'Settings', icon: Settings }
];

export default function AppShell() {
  const loadAll = useGalleryStore((s) => s.loadAll);
  const photoCount = useGalleryStore((s) => s.photos.length);
  const [installPrompt, setInstallPrompt] = useState(null);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallPWA = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  return (
    <div className="app-shell">
      {/* Desktop Left Sidebar */}
      <aside className="desktop-sidebar" aria-label="Main Navigation">
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon" aria-hidden="true">S</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1rem', letterSpacing: '-0.02em' }}>SnapStudio</div>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>PRO CAMERA SUITE</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} aria-hidden="true" />
              <span style={{ flex: 1 }}>{label}</span>
              {label === 'Gallery' && photoCount > 0 && (
                <span className="badge-pill">{photoCount}</span>
              )}
            </NavLink>
          ))}
        </nav>

        {installPrompt && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleInstallPWA}
            style={{ width: '100%', fontSize: '0.82rem' }}
          >
            <Download size={16} aria-hidden="true" />
            Install App
          </button>
        )}
      </aside>

      {/* Center Workspace */}
      <div className="main-workspace">
        <Outlet />

        {/* Mobile Bottom Navigation */}
        <nav className="mobile-bottom-nav" aria-label="Mobile Navigation">
          {NAV_ITEMS.filter((n) => ['/', '/camera', '/ar-studio', '/editor', '/gallery', '/settings'].includes(n.to)).map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={20} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}
