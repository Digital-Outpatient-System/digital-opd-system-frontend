import { formatHospitalDate } from '../../../lib/api'

export function VaccinationTimeline({ records = [] }) {
  if (records.length === 0) {
    return <div className="empty-state">No immunization timeline events yet for this patient.</div>
  }

  const sorted = [...records].sort((a, b) => {
    const da = String(a.administered_date || '')
    const db = String(b.administered_date || '')
    if (da !== db) return db.localeCompare(da)
    return (b.dose_number || 0) - (a.dose_number || 0)
  })

  return (
    <ol
      aria-label="Vaccination timeline"
      style={{
        listStyle: 'none',
        margin: 0,
        padding: 0,
        display: 'grid',
        gap: 10,
      }}
    >
      {sorted.map((r) => {
        const accent = r.is_overdue ? 'var(--danger)' : r.next_dose_date ? 'var(--primary)' : 'var(--success)'
        return (
          <li
            key={r.vaccination_id}
            style={{
              display: 'grid',
              gridTemplateColumns: '112px 1fr',
              gap: 12,
              padding: 12,
              border: '1px solid var(--border)',
              borderLeft: `3px solid ${accent}`,
              borderRadius: 'var(--radius)',
              background: 'var(--bg-surface)',
            }}
          >
            <div>
              <div className="tabular" style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text)' }}>
                {formatHospitalDate(r.administered_date)}
              </div>
              <div className="tabular" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                Dose {r.dose_number}
              </div>
            </div>

            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <strong style={{ fontSize: 13.5 }}>{r.vaccine_name}</strong>
                {r.course_id && (
                  <span className="status-badge status-badge--triaged tabular">{r.course_id}</span>
                )}
                {r.is_overdue && (
                  <span className="status-badge status-badge--expired">Overdue follow-up</span>
                )}
                <span className="status-badge status-badge--completed">{r.status}</span>
              </div>

              <div style={{ marginTop: 4, fontSize: 12, color: 'var(--text-secondary)', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <span>By {r.administered_by_name}</span>
                {r.batch_number && <span className="tabular">Batch {r.batch_number}</span>}
                {r.next_dose_date && (
                  <span className="tabular">
                    Next due: <strong>{formatHospitalDate(r.next_dose_date)}</strong>
                  </span>
                )}
              </div>

              {r.notes && (
                <p style={{ margin: '6px 0 0', fontSize: 12, color: 'var(--text-secondary)' }}>
                  {r.notes}
                </p>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
