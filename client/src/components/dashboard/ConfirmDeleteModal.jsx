export function ConfirmDeleteModal({ form, deleting, onCancel, onConfirm }) {
  if (!form) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      <div className="modal-card">
        <h3 id="delete-modal-title" style={{ margin: '0 0 8px', fontSize: '1.15rem' }}>
          Delete &ldquo;{form.title}&rdquo;?
        </h3>
        <p style={{ margin: '0 0 20px', color: 'var(--muted-foreground)', fontSize: '0.92rem' }}>
          This permanently removes the form definition and all{' '}
          <strong>{form.responseCount || 0}</strong> collected responses. This action
          cannot be undone.
        </p>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={deleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={deleting}
          >
            {deleting ? 'Deleting...' : 'Delete Form'}
          </button>
        </div>
      </div>
    </div>
  );
}
