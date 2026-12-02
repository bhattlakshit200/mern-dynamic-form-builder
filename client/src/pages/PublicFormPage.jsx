import { CheckCircle2, FileSpreadsheet } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { publicApi } from '../api/publicApi.js';
import { DynamicFormRenderer } from '../components/renderer/DynamicFormRenderer.jsx';

export function PublicFormPage() {
  const { shareId } = useParams();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [serverFieldErrors, setServerFieldErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setLoadError('');
      try {
        const data = await publicApi.getForm(shareId);
        if (active) setForm(data);
      } catch (err) {
        if (active) setLoadError(err.message || 'Form could not be loaded');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [shareId]);

  const handleSubmit = async (answers) => {
    setSubmitting(true);
    setSubmitError('');
    setServerFieldErrors({});
    try {
      await publicApi.submitResponse(shareId, answers);
      setSubmitted(true);
    } catch (err) {
      if (err.details && typeof err.details === 'object') {
        setServerFieldErrors(err.details);
      }
      setSubmitError(err.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="public-shell">
      <div style={{ width: '100%', maxWidth: 680, marginBottom: 16 }}>
        <Link to="/" className="brand" style={{ fontSize: '0.95rem' }}>
          <span className="brand-mark" style={{ width: 28, height: 28 }} aria-hidden="true">
            <FileSpreadsheet size={15} />
          </span>
          <span>FormCraft</span>
        </Link>
      </div>

      {loading ? (
        <div className="public-paper" style={{ textAlign: 'center' }}>
          <p style={{ margin: 0, color: 'var(--muted-foreground)' }}>Loading form...</p>
        </div>
      ) : loadError ? (
        <div className="public-paper" style={{ textAlign: 'center' }}>
          <h1 style={{ margin: '0 0 8px', fontSize: '1.35rem' }}>Form Unavailable</h1>
          <p style={{ margin: '0 0 18px', color: 'var(--muted-foreground)' }}>{loadError}</p>
          <Link to="/" className="btn btn-secondary btn-sm">
            Go to Workspace
          </Link>
        </div>
      ) : submitted ? (
        <div className="public-paper" style={{ textAlign: 'center', padding: '42px 28px' }}>
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: '50%',
              background: 'var(--success-soft)',
              color: 'var(--success)',
              display: 'grid',
              placeItems: 'center',
              margin: '0 auto 14px',
            }}
          >
            <CheckCircle2 size={28} />
          </div>
          <h1 style={{ margin: '0 0 8px', fontSize: '1.5rem' }}>Response Recorded</h1>
          <p style={{ margin: '0 0 22px', color: 'var(--muted-foreground)' }}>
            Thank you for completing <strong>{form.title}</strong>. Your submission has
            been saved.
          </p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setSubmitted(false)}
          >
            Submit Another Response
          </button>
        </div>
      ) : (
        <div className="public-paper">
          {submitError && (
            <div className="banner-error" role="alert">
              <span>{submitError}</span>
            </div>
          )}

          <DynamicFormRenderer
            title={form.title}
            description={form.description}
            fields={form.fields}
            onSubmit={handleSubmit}
            submitting={submitting}
            externalErrors={serverFieldErrors}
          />
        </div>
      )}
    </div>
  );
}
