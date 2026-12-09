import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { logout } from '../../api/auth.js';
import { getUnreadCount } from '../../api/chat.js';
import './Layout.css';

const NAV_SECTIONS = [
  {
    title: 'WA Cloud API',
    bg: '#008768',
    color: '#ffffff',
    items: [
      { path: '/dashboard', icon: '📊', label: 'Dashboard', color: '#4f46e5', bg: '#eef2ff' },
      { path: '/campaigns', icon: '📣', label: 'Campaigns', color: '#059669', bg: '#ecfdf5' },
      { path: '/templates', icon: '📑', label: 'Templates', color: '#10b981', bg: '#ecfdf5' },
      { path: '/contacts', icon: '👥', label: 'Contacts', color: '#2563eb', bg: '#eff6ff' },
      { path: '/chat', icon: '💬', label: 'Live Chat', color: '#00a884', bg: '#e6f7f3', badge: true },
      { path: '/media', icon: '📁', label: 'Documents', color: '#7c3aed', bg: '#f5f3ff' },
      { path: '/reports', icon: '📈', label: 'Reports', color: '#d97706', bg: '#fffbeb' },
      { path: '/waba', icon: '📱', label: 'WA Numbers', color: '#0d9488', bg: '#f0fdfa' },
    ],
  },
  {
    title: 'FB Ads',
    bg: '#1877f2',
    color: '#ffffff',
    items: [
      { path: '/ads', icon: '🎯', label: 'Facebook Ads', color: '#1877f2', bg: '#e7f3ff', tag: 'Soon' },
    ],
  },
  {
    title: 'Schedule',
    bg: '#d92662',
    color: '#ffffff',
    items: [
      { path: '/schedule', icon: '🗓️', label: 'Schedule', color: '#e1306c', bg: '#fdf2f8', tag: 'Soon' },
    ],
  },
];

export default function Sidebar({ user, isOpen, onClose }) {
  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    // Fetch unread count once on mount — no continuous polling
    getUnreadCount()
      .then(d => setUnread(d.unread || 0))
      .catch(() => { });
  }, []);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <aside className={`sidebar${isOpen ? ' sidebar--open' : ''}`}>
      <div className="sidebar__logo">
        <span className="sidebar__logo-icon">🟢</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="sidebar__logo-brand">CKR Technologies</div>
          <div className="sidebar__logo-sub">Meta Marketing</div>
        </div>
        {onClose && (
          <button className="sidebar-close-btn" onClick={onClose} aria-label="Close menu">✕</button>
        )}
      </div>

      <nav className="sidebar__nav">
        {NAV_SECTIONS.map(section => (
          <div key={section.title} className="sidebar__section">
            <div
              className="sidebar__section-header"
              style={{ background: section.bg, color: section.color }}
            >
              <span className="sidebar__section-title">{section.title}</span>
            </div>
            <div className="sidebar__section-items">
              {section.items.map(item => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => onClose && onClose()}
                  className={({ isActive }) => `sidebar__nav-item${isActive ? ' sidebar__nav-item--active' : ''}`}
                >
                  <span
                    className="sidebar-icon-tile"
                    style={{ background: item.bg, color: item.color }}
                  >
                    {item.icon}
                  </span>
                  <span className="sidebar__nav-label">{item.label}</span>
                  {item.badge && unread > 0 && (
                    <span className="sidebar__nav-badge">{unread > 99 ? '99+' : unread}</span>
                  )}
                  {item.tag && (
                    <span className="sidebar__nav-badge--soon">{item.tag}</span>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="sidebar__footer">
        {user && (
          <div className="sidebar__user">
            <div className="sidebar__user-avatar">{user.name?.[0]?.toUpperCase() || 'A'}</div>
            <div className="sidebar__user-meta">
              <div className="sidebar__user-name" title={user.name}>{user.name || 'Admin'}</div>
              <div className="sidebar__user-role">
                <span className="sidebar__user-role-dot"></span>
                <span>{user.role ? (user.role.charAt(0).toUpperCase() + user.role.slice(1)) : 'Owner'}</span>
              </div>
            </div>
          </div>
        )}
        <button onClick={handleLogout} className="sidebar__logout" title="Sign out">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
