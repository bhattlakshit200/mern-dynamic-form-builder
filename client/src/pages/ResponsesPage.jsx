import {
  ArrowLeft,
  BarChart3,
  Copy,
  Download,
  ExternalLink,
  Table2,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { formsApi } from '../api/formsApi.js';
import { useToast } from '../components/layout/ToastProvider.jsx';
import { ResponseAnalytics } from '../components/responses/ResponseAnalytics.jsx';
import { ResponsesTable } from '../components/responses/ResponsesTable.jsx';
import { buildPublicShareUrl, formatDateTime } from '../utils/formatters.js';

export function ResponsesPage() {
  const { id } = useParams();
  const { showToast } = useToast();

  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('table');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await formsApi.getResponses(id);
      setPayload(data);
    } catch (err) {
      setError(err.message || 'Unable to load responses');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCopyShareLink = async () => {
    if (!payload?.form?.shareId) return;
    try {
      await navigator.clipboard.writeText(buildPublicShareUrl(payload.form.shareId));
      showToast('Public URL copied to clipboard', 'success');
    } catch {
      showToast('Unable to copy link', 'error');
    }
  };

  if (loading) {
    return (
      <div className="card empty-state">
        <p style={{ margin: 0, color: 'var(--muted-foreground)' }}>Loading responses...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="banner-error" role="alert">
        <span>{error}</span>
        <button type="button" className="btn btn-secondary btn-sm" onClick={loadData}>
          Retry
        </button>
      </div>
    );
  }

  const { form, responses, analytics } = payload;

  return (
    <div>
      <div className="page-header">
        <div>
          <div style={{ marginBottom: 10 }}>
            <Link to="/" className="btn btn-secondary btn-sm">
              <ArrowLeft size={15} />
              Back to Workspace
            </Link>
          </div>
          <h1 className="page-title">{form.title}</h1>
          <p className="page-subtitle">
            Inspect collected submissions, view field analytics, or export to CSV.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleCopyShareLink}
          >
            <Copy size={14} />
            Copy Link
          </button>
          <Link
            to={`/f/${form.shareId}`}
            target="_blank"
            rel="noreferrer"
            className="btn btn-secondary btn-sm"
          >
            <ExternalLink size={14} />
            Open Public Form
          </Link>
          <a
            href={formsApi.getCsvDownloadUrl(form._id)}
            className="btn btn-primary btn-sm"
            download
          >
            <Download size={14} />
            Export CSV
          </a>
        </div>
      </div>

      <div className="stats-strip">
        <div className="card stat-card">
          <span className="stat-label">Total Responses</span>
          <span className="stat-value">{analytics.totalResponses}</span>
        </div>
        <div className="card stat-card">
          <span className="stat-label">Form Fields</span>
          <span className="stat-value">{form.fields?.length || 0}</span>
        </div>
        <div className="card stat-card">
          <span className="stat-label">Latest Submission</span>
          <span className="stat-value" style={{ fontSize: '1.1rem', paddingTop: 6 }}>
            {analytics.lastSubmittedAt ? formatDateTime(analytics.lastSubmittedAt) : '—'}
          </span>
        </div>
      </div>

      <div className="tabs" role="tablist" aria-label="Response views">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'table'}
          className={`tab-btn ${activeTab === 'table' ? 'active' : ''}`}
          onClick={() => setActiveTab('table')}
        >
          <Table2 size={15} />
          Responses Table ({responses.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'analytics'}
          className={`tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          <BarChart3 size={15} />
          Analytics Summary
        </button>
      </div>

      {activeTab === 'table' ? (
        <ResponsesTable fields={form.fields} responses={responses} />
      ) : (
        <ResponseAnalytics analytics={analytics} />
      )}
    </div>
  );
}
