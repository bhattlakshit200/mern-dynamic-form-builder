export function ResponseAnalytics({ analytics }) {
  const fieldStats = analytics?.fields || [];

  if (!analytics || analytics.totalResponses === 0) {
    return (
      <div className="card empty-state">
        <h3 style={{ margin: 0 }}>Analytics available after first submission</h3>
        <p style={{ margin: 0, color: 'var(--muted-foreground)' }}>
          Once responses arrive, option distributions and numeric summaries will render here.
        </p>
      </div>
    );
  }

  return (
    <div className="analytics-grid">
      {fieldStats.map((stat) => (
        <section key={stat.fieldId} className="card analytics-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '1rem' }}>{stat.label}</h3>
              <span style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)' }}>
                {stat.answeredCount} answered ({stat.completionRate}% completion)
              </span>
            </div>
            <span className={`type-pill type-${stat.type}`}>{stat.type}</span>
          </div>

          {stat.optionBreakdown && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {stat.optionBreakdown.map((item) => (
                <div key={item.option} className="bar-row">
                  <div className="bar-label-row">
                    <span>{item.option}</span>
                    <span style={{ color: 'var(--muted-foreground)', fontWeight: 600 }}>
                      {item.count} ({item.percentage}%)
                    </span>
                  </div>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{ width: `${Math.min(item.percentage, 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {stat.numericSummary && (
            <div className="numeric-kpis">
              <div className="numeric-kpi">
                <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>Min</div>
                <div style={{ fontWeight: 700, fontSize: '1.15rem' }}>
                  {stat.numericSummary.min}
                </div>
              </div>
              <div className="numeric-kpi">
                <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>Average</div>
                <div style={{ fontWeight: 700, fontSize: '1.15rem', color: 'var(--primary)' }}>
                  {stat.numericSummary.avg}
                </div>
              </div>
              <div className="numeric-kpi">
                <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>Max</div>
                <div style={{ fontWeight: 700, fontSize: '1.15rem' }}>
                  {stat.numericSummary.max}
                </div>
              </div>
            </div>
          )}

          {!stat.optionBreakdown && !stat.numericSummary && (
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--muted-foreground)' }}>
              {stat.answeredCount} text/date entries recorded. Switch to the Table tab or
              export CSV to inspect individual entries.
            </p>
          )}
        </section>
      ))}
    </div>
  );
}
