import {
  FileSpreadsheet,
  LayoutGrid,
  Menu,
  Moon,
  Plus,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useBuilderContext } from '../../context/BuilderContext.jsx';
import { FieldPalette } from '../builder/FieldPalette.jsx';

export function AppShell({ children }) {
  const location = useLocation();
  const builderCtx = useBuilderContext();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem('formcraft_theme') === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem('formcraft_theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage failures
    }
  }, [darkMode]);

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  const isDashboard = location.pathname === '/';
  const isNewForm = location.pathname === '/forms/new';
  const isEditForm = location.pathname.endsWith('/edit');
  const isResponses = location.pathname.endsWith('/responses');

  const currentCrumb = isNewForm
    ? 'Create Form'
    : isEditForm
      ? 'Form Studio'
      : isResponses
        ? 'Responses & Analytics'
        : 'My Forms';

  return (
    <div className="studio-layout">
      {drawerOpen && (
        <div
          className="drawer-backdrop"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`sidebar ${drawerOpen ? 'drawer-open' : ''}`}
        aria-label="Primary Sidebar"
      >
        <div className="sidebar-brand">
          <Link to="/" className="brand">
            <span className="brand-mark" aria-hidden="true">
              <FileSpreadsheet size={18} />
            </span>
            <span>FormCraft</span>
          </Link>

          {drawerOpen && (
            <button
              type="button"
              className="icon-btn"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close navigation"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <nav className="sidebar-nav" aria-label="Workspace navigation">
          <span className="sidebar-section-label">Workspace</span>
          <Link to="/" className={`nav-item ${isDashboard ? 'active' : ''}`}>
            <LayoutGrid size={17} />
            <span>My Forms</span>
          </Link>
          <Link
            to="/forms/new"
            className={`nav-item ${isNewForm ? 'active' : ''}`}
          >
            <Plus size={17} />
            <span>Create Form</span>
          </Link>

          {builderCtx?.isBuilderActive ? (
            <FieldPalette
              variant="sidebar"
              onAddField={builderCtx.addFieldFromPalette}
              onDragTypeStart={builderCtx.startPaletteDrag}
              onDragTypeEnd={builderCtx.endPaletteDrag}
            />
          ) : (
            <div
              style={{
                marginTop: 18,
                padding: 14,
                borderRadius: 'var(--radius-md)',
                background: 'var(--accent)',
                border: '1px solid rgba(124, 58, 237, 0.16)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  color: 'var(--accent-foreground)',
                  marginBottom: 4,
                }}
              >
                <Sparkles size={14} />
                No-Code Studio
              </div>
              <p
                style={{
                  margin: 0,
                  fontSize: '0.78rem',
                  color: 'var(--muted-foreground)',
                  lineHeight: 1.45,
                }}
              >
                Drag fields to reorder, test validation live, and export responses to CSV.
              </p>
            </div>
          )}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="theme-toggle-btn"
            onClick={() => setDarkMode((prev) => !prev)}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              {darkMode ? <Sun size={15} /> : <Moon size={15} />}
              {darkMode ? 'Light Mode' : 'Dark Mode'}
            </span>
            <span className="badge">{darkMode ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </aside>

      <div className="studio-main">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={18} />
            </button>

            <nav className="breadcrumb" aria-label="Breadcrumb">
              <span>FormCraft</span>
              <span aria-hidden="true">/</span>
              <span className="breadcrumb-current">{currentCrumb}</span>
            </nav>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {!isNewForm && !isEditForm && (
              <Link to="/forms/new" className="btn btn-primary btn-sm">
                <Plus size={15} />
                New Form
              </Link>
            )}
          </div>
        </header>

        <main className="main-container">{children}</main>
      </div>
    </div>
  );
}
