import { formatAnswerValue, formatDateTime } from '../../utils/formatters.js';

export function ResponsesTable({ fields = [], responses = [] }) {
  if (responses.length === 0) {
    return (
      <div className="card empty-state">
        <h3 style={{ margin: 0 }}>No responses yet</h3>
        <p style={{ margin: 0, color: 'var(--muted-foreground)', maxWidth: 420 }}>
          Share the public form link to start collecting submissions. Every validated
          response will appear here automatically.
        </p>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Submitted At</th>
            {fields.map((field) => (
              <th key={field.fieldId}>{field.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {responses.map((response, idx) => (
            <tr key={response._id}>
              <td
                style={{
                  color: 'var(--muted-foreground)',
                  fontVariantNumeric: 'tabular-nums',
                  fontWeight: 600,
                }}
              >
                {responses.length - idx}
              </td>
              <td style={{ whiteSpace: 'nowrap', fontSize: '0.84rem' }}>
                {formatDateTime(response.submittedAt)}
              </td>
              {fields.map((field) => {
                const raw = response.answers?.[field.fieldId];
                if (Array.isArray(raw) && raw.length > 0) {
                  return (
                    <td key={field.fieldId}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                        {raw.map((item) => (
                          <span key={item} className="badge badge-accent">
                            {item}
                          </span>
                        ))}
                      </div>
                    </td>
                  );
                }
                return <td key={field.fieldId}>{formatAnswerValue(raw)}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
