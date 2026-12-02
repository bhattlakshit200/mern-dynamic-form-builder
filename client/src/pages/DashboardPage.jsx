import { ArrowUpRight, FilePlus2, Search, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { formsApi } from '../api/formsApi.js';
import { ConfirmDeleteModal } from '../components/dashboard/ConfirmDeleteModal.jsx';
import { FormCard } from '../components/dashboard/FormCard.jsx';
import { useToast } from '../components/layout/ToastProvider.jsx';

function MiniSparkline({ values }) {
  const safeValues = values.length >= 2 ? values : [2, 4, 3, 6, 5, 8];
  const w = 88;
  const h = 34;
  const min = Math.min(...safeValues);
  const max = Math.max(...safeValues);
  const points = safeValues.map((v, i) => [
    (i / (safeValues.length - 1)) * (w - 6) + 3,
    h - 4 - ((v - min) / (max - min || 1)) * (h - 8),
  ]);
  const path = points
    .map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(' ');
  const last = points[points.length - 1];

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <path
        d={`${path} L ${last[0]} ${h} L ${points[0][0]} ${h} Z`}
        fill="rgba(124, 58, 237, 0.14)"
      />
      <path
        d={path}
        fill="none"
        stroke="var(--primary)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={last[0]} cy={last[1]} r="3" fill="var(--primary)" />
    </svg>
  );
}

export function DashboardPage() {
  const { showToast } = useToast();
  const [forms, setForms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadForms = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await formsApi.list();
      setForms(data);
    } catch (err) {
      setError(err.message || 'Unable to load forms');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadForms();
  }, [loadForms]);

  const filteredForms = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return forms;
    return forms.filter(
      (f) =>
        f.title.toLowerCase().includes(query) ||
        (f.description || '').toLowerCase().includes(query)
    );
  }, [forms, search]);

  const totalResponses = useMemo(
    () => forms.reduce((acc, f) => acc + (f.responseCount || 0), 0),
    [forms]
  );

  const totalFields = useMemo(
    () => forms.reduce((acc, f) => acc + (f.fields?.length || 0), 0),
    [forms]
  );

  const sparkValues = useMemo(() => {
    const counts = forms.map((f) => f.responseCount || 0);
    return counts.length >= 2 ? counts : [1, 3, 2, 5, Math.max(totalResponses, 4)];
  }, [forms, totalResponses]);

  const handleCopyLink = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      showToast('Public form URL copied to clipboard', 'success');
    } catch {
      showToast('Copy failed — please copy the link manually', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await formsApi.remove(deleteTarget._id);
      setForms((prev) => prev.filter((f) => f._id !== deleteTarget._id));
      showToast(`Deleted "${deleteTarget.title}"`, 'success');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message || 'Failed to delete form', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Form Workspace</h1>
          <p className="page-subtitle">
            Build custom forms without code, share public links, and analyze responses.
          </p>
        </div>

        <Link to="/forms/new" className="btn btn-primary">
          <FilePlus2 size={17} />
          Create New Form
        </Link>
      </div>

      {/* 21st.dev Bento Stats Strip */}
      <section className="bento-stats" aria-label="Workspace metrics">
        <div className="bento-hero">
          <div className="bento-hero-pattern" aria-hidden="true" />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <span className="bento-pill">
              <Sparkles size={12} />
              Active Workspace
            </span>
            <div style={{ marginTop: 14, display: 'flex', alignItems: 'baseline', gap: 12 }}>
              <span style={{ fontSize: '2.6rem', fontWeight: 700, lineHeight: 1, letterSpacing: '-0.04em' }}>
                {forms.length}
              </span>
              <span style={{ opacity: 0.85, fontSize: '0.95rem', fontWeight: 500 }}>
                Published {forms.length === 1 ? 'Form' : 'Forms'}
              </span>
            </div>
          </div>
          <div
            style={{
              position: 'relative',
              zIndex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              fontSize: '0.84rem',
              opacity: 0.9,
            }}
          >
            <span>Ready to collect validated submissions via unique URLs</span>
            <Link
              to="/forms/new"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontWeight: 700,
                whiteSpace: 'nowrap',
              }}
            >
              Build <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>

        <div className="bento-kpi-card">
          <span className="stat-label">Total Responses</span>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12 }}>
            <div>
              <div className="stat-value">{totalResponses}</div>
              <span style={{ fontSize: '0.82rem', color: 'var(--muted-foreground)' }}>
                Validated submissions
              </span>
            </div>
            <MiniSparkline values={sparkValues} />
          </div>
        </div>

        <div className="bento-kpi-card">
          <span className="stat-label">Configured Fields</span>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12 }}>
            <div>
              <div className="stat-value">{totalFields}</div>
              <span style={{ fontSize: '0.82rem', color: 'var(--muted-foreground)' }}>
                Across 6 input types
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 34 }} aria-hidden="true">
              {[35, 65, 48, 85, 60, 100].map((pct, i) => (
                <span
                  key={i}
                  style={{
                    width: 6,
                    height: `${pct}%`,
                    borderRadius: 999,
                    background: i === 5 ? 'var(--primary)' : 'var(--secondary)',
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {error && (
        <div className="banner-error" role="alert">
          <span>{error}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={loadForms}>
            Retry
          </button>
        </div>
      )}

      <div className="toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            type="search"
            className="search-input"
            placeholder="Search forms by title or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search forms"
          />
        </div>
        <span style={{ fontSize: '0.84rem', color: 'var(--muted-foreground)', fontWeight: 500 }}>
          Showing {filteredForms.length} of {forms.length}
        </span>
      </div>

      {loading ? (
        <div className="card empty-state">
          <p style={{ margin: 0, color: 'var(--muted-foreground)' }}>Loading forms...</p>
        </div>
      ) : forms.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-icon">
            <FilePlus2 size={24} />
          </div>
          <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Create your first form</h2>
          <p style={{ margin: 0, color: 'var(--muted-foreground)', maxWidth: 420 }}>
            Start from scratch with text, number, dropdown, radio, checkbox, and date
            fields, then share it with a public URL.
          </p>
          <Link to="/forms/new" className="btn btn-primary" style={{ marginTop: 8 }}>
            <FilePlus2 size={16} />
            New Form
          </Link>
        </div>
      ) : filteredForms.length === 0 ? (
        <div className="card empty-state">
          <h3 style={{ margin: 0 }}>No matching forms</h3>
          <p style={{ margin: 0, color: 'var(--muted-foreground)' }}>
            No forms matched &ldquo;{search}&rdquo;.
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setSearch('')}
          >
            Clear Search
          </button>
        </div>
      ) : (
        <div className="forms-grid">
          {filteredForms.map((form) => (
            <FormCard
              key={form._id}
              form={form}
              onCopyLink={handleCopyLink}
              onDeleteRequest={setDeleteTarget}
            />
          ))}
        </div>
      )}

      <ConfirmDeleteModal
        form={deleteTarget}
        deleting={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
