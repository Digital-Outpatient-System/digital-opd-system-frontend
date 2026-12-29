import { formatHospitalDate } from '../../../lib/api'

export function VaccinationHistory({ records = [] }) {
  if (records.length === 0) {
    return <div className="empty-state">No vaccination records on file for this patient.</div>
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Vaccine</th>
            <th>Course</th>
            <th>Dose</th>
            <th>Administered</th>
            <th>Next due</th>
            <th>Batch</th>
            <th>By</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {records.map((r) => (
            <tr key={r.vaccination_id}>
              <td><strong>{r.vaccine_name}</strong></td>
              <td className="tabular">{r.course_id || '—'}</td>
              <td className="tabular">Dose {r.dose_number}</td>
              <td className="tabular">{formatHospitalDate(r.administered_date)}</td>
              <td className="tabular">
                {r.next_dose_date ? formatHospitalDate(r.next_dose_date) : '—'}
                {r.is_overdue && (
                  <span className="status-badge status-badge--expired" style={{ marginLeft: 6 }}>
                    Overdue
                  </span>
                )}
              </td>
              <td className="tabular">{r.batch_number || '—'}</td>
              <td>{r.administered_by_name}</td>
              <td><span className="status-badge status-badge--completed">{r.status}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
