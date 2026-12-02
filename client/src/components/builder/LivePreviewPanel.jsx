import { Monitor, Smartphone } from 'lucide-react';
import { useState } from 'react';
import { DynamicFormRenderer } from '../renderer/DynamicFormRenderer.jsx';

export function LivePreviewPanel({ title, description, fields }) {
  const [device, setDevice] = useState('desktop');

  return (
    <div className="preview-sticky">
      <div className="preview-header">
        <span
          style={{
            fontSize: '0.78rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            color: 'var(--muted-foreground)',
          }}
        >
          Live Interactive Preview
        </span>

        <div className="preview-device-toggle" role="group" aria-label="Preview viewport size">
          <button
            type="button"
            className={`preview-device-btn ${device === 'desktop' ? 'active' : ''}`}
            onClick={() => setDevice('desktop')}
          >
            <Monitor size={14} />
            Desktop
          </button>
          <button
            type="button"
            className={`preview-device-btn ${device === 'mobile' ? 'active' : ''}`}
            onClick={() => setDevice('mobile')}
          >
            <Smartphone size={14} />
            Mobile
          </button>
        </div>
      </div>

      <div className="preview-frame">
        <div className={`preview-paper ${device === 'mobile' ? 'mobile' : ''}`}>
          <div className="preview-chrome" aria-hidden="true">
            <span className="chrome-dot" style={{ background: '#f87171' }} />
            <span className="chrome-dot" style={{ background: '#fbbf24' }} />
            <span className="chrome-dot" style={{ background: '#34d399' }} />
            <span
              style={{
                marginLeft: 8,
                fontSize: '0.73rem',
                fontFamily: 'var(--font-mono)',
                color: 'var(--muted-foreground)',
              }}
            >
              formcraft.app/f/live-preview
            </span>
          </div>
          <div style={{ padding: 24, borderTop: '4px solid var(--primary)' }}>
            <DynamicFormRenderer
              title={title}
              description={description}
              fields={fields}
              previewMode
              submitLabel="Test Validation"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
