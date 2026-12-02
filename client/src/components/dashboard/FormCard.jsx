import { BarChart2, Check, Copy, Edit3, ExternalLink, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { buildPublicShareUrl, formatDateTime } from '../../utils/formatters.js';

export function FormCard({ form, onCopyLink, onDeleteRequest }) {
  const [copied, setCopied] = useState(false);
  const publicUrl = buildPublicShareUrl(form.shareId);
  const fields = form.fields || [];
  const responseCount = form.responseCount || 0;
  const uniqueTypes = [...new Set(fields.map((f) => f.type))];

  const handleCopy = async () => {
    await onCopyLink(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <article className="card form-card">
      <div className="form-card-head">
        <div style={{ minWidth: 0 }}>
          <h3 className="form-card-title">{form.title}</h3>
          <p className="form-card-desc">
            {form.description || 'No description provided.'}
          </p>
        </div>
        <span className="badge badge-success">
          {responseCount} {responseCount === 1 ? 'response' : 'responses'}
        </span>
      </div>

      {uniqueTypes.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {uniqueTypes.slice(0, 4).map((t) => (
            <span key={t} className={`type-pill type-${t}`}>
              {t}
            </span>
          ))}
          {uniqueTypes.length > 4 && (
            <span className="badge">+{uniqueTypes.length - 4} more</span>
          )}
        </div>
      )}

      <div className="form-meta-row">
        <span className="badge badge-accent">
          {fields.length} {fields.length === 1 ? 'field' : 'fields'}
        </span>
        <span>Updated {formatDateTime(form.updatedAt)}</span>
      </div>

      <div className="share-pill" title={publicUrl}>
        <span className="share-pill-url">/f/{form.shareId}</span>
        <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
          <button
            type="button"
            className="icon-btn"
            style={{ width: 28, height: 28 }}
            onClick={handleCopy}
            aria-label={`Copy share link for ${form.title}`}
            title="Copy public URL"
          >
            {copied ? <Check size={13} color="var(--success)" /> : <Copy size={13} />}
          </button>
          <Link
            to={`/f/${form.shareId}`}
            target="_blank"
            rel="noreferrer"
            className="icon-btn"
            style={{ width: 28, height: 28 }}
            aria-label={`Open public form ${form.title}`}
            title="Open public form"
          >
            <ExternalLink size={13} />
          </Link>
        </div>
      </div>

      <div className="form-card-actions">
        <Link to={`/forms/${form._id}/edit`} className="btn btn-secondary btn-sm">
          <Edit3 size={14} />
          Edit Studio
        </Link>
        <Link to={`/forms/${form._id}/responses`} className="btn btn-secondary btn-sm">
          <BarChart2 size={14} />
          Responses
        </Link>
        <button
          type="button"
          className="btn btn-danger-outline btn-sm"
          style={{ marginLeft: 'auto' }}
          onClick={() => onDeleteRequest(form)}
        >
          <Trash2 size={14} />
          Delete
        </button>
      </div>
    </article>
  );
}
