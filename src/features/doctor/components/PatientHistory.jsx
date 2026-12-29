import { useCallback, useEffect, useRef, useState } from 'react'
import { api, formatHospitalDate } from '../../../lib/api'
import { Icon } from '../../../components/Icon'

export function PatientHistory({ patient, onClose }) {
  const closeButton = useRef(null)
  const [timeline, setTimeline] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [allergen, setAllergen] = useState('')
  const [severity, setSeverity] = useState('MODERATE')
  const [reaction, setReaction] = useState('')

  const patientId = patient?.patient_id

  const loadTimeline = useCallback(async () => {
    if (!patientId) return
    setLoading(true)
    setError('')
    try {
      const res = await api.get(`/patients/${patientId}/timeline`)
      setTimeline(res.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [patientId])

  useEffect(() => {
    closeButton.current?.focus()
    if (!patientId) return undefined
    let active = true
    api.get(`/patients/${patientId}/timeline`)
      .then((res) => { if (active) { setTimeline(res.data); setError('') } })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [patientId])

  async function addAllergy(event) {
    event.preventDefault()
    if (!allergen.trim()) return
    try {
      await api.post(`/patients/${patient.patient_id}/allergies`, {
        allergen: allergen.trim(),
        severity,
        reaction: reaction.trim() || null,
      })
      setAllergen('')
      setReaction('')
      await loadTimeline()
    } catch (err) {
      setError(err.message)
    }
  }

  async function removeAllergy(allergyId) {
    try {
      await api.delete(`/patients/${patient.patient_id}/allergies/${allergyId}`)
      await loadTimeline()
    } catch (err) {
      setError(err.message)
    }
  }

  if (!patient) return null

  const allergies = timeline?.patient?.allergy_records || []
  const consultations = timeline?.consultations || []
  const vaccinations = timeline?.vaccinations || []

  return (
    <aside
      className="panel history-drawer"
      aria-label="Patient history"
      onKeyDown={(event) => { if (event.key === 'Escape') onClose() }}
    >
      <div className="panel__header" style={{ alignItems: 'flex-start' }}>
        <div>
          <h3>Patient history</h3>
          <p className="tabular">{patient.patient_code} · {patient.age ?? '—'} yrs · {patient.gender}</p>
        </div>
        <button ref={closeButton} type="button" className="btn btn--sm" aria-label="Close patient history" onClick={onClose} style={{ width: 28, padding: 0 }}>
          <Icon name="close" size={14} />
        </button>
      </div>

      {error && <div className="notice notice--error">{error}</div>}
      {loading && <div className="empty-state">Loading history…</div>}

      {!loading && timeline && (
        <div style={{ display: 'grid', gap: 16 }}>
          <section>
            <h4 style={{ margin: '0 0 8px', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-muted)' }}>Allergies</h4>
            {allergies.length > 0 ? (
              <div style={{ display: 'grid', gap: 6, marginBottom: 8 }}>
                {allergies.map((a) => (
                  <div key={a.allergy_id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 8px', borderRadius: 'var(--radius-sm)', background: 'var(--danger-soft)', border: '1px solid var(--danger-border)' }}>
                    <div>
                      <strong style={{ fontSize: 12, color: 'var(--danger)' }}>{a.allergen} ({a.severity})</strong>
                      {a.reaction && <div style={{ fontSize: 11, color: '#7f1d1d' }}>{a.reaction}</div>}
                    </div>
                    <button type="button" className="btn btn--sm" style={{ height: 24, padding: '0 6px' }} aria-label={`Remove ${a.allergen}`} onClick={() => removeAllergy(a.allergy_id)}>
                      <Icon name="close" size={12} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ margin: '0 0 8px', fontSize: 12, color: 'var(--text-muted)' }}>None recorded.</p>
            )}
            <form onSubmit={addAllergy} style={{ display: 'grid', gap: 6 }}>
              <input className="input input--compact" aria-label="Allergen" placeholder="Add allergen (e.g. Penicillin)" value={allergen} onChange={(e) => setAllergen(e.target.value)} />
              <div className="grid-2" style={{ gap: 6 }}>
                <select className="select input--compact" aria-label="Allergy severity" value={severity} onChange={(e) => setSeverity(e.target.value)}>
                  <option value="MILD">Mild</option>
                  <option value="MODERATE">Moderate</option>
                  <option value="SEVERE">Severe</option>
                </select>
                <input className="input input--compact" aria-label="Allergy reaction" placeholder="Reaction" value={reaction} onChange={(e) => setReaction(e.target.value)} />
              </div>
              <button type="submit" className="btn btn--sm btn--primary">Add allergy</button>
            </form>
          </section>

          <section style={{ paddingTop: 12, borderTop: '1px solid var(--border)' }}>
            <h4 style={{ margin: '0 0 8px', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-muted)' }}>
              Consultations ({consultations.length})
            </h4>
            {consultations.length > 0 ? (
              <div style={{ display: 'grid', gap: 8 }}>
                {consultations.map((visit) => (
                  <article key={visit.consultation_id} style={{ padding: 9, border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', background: 'var(--bg-subtle)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
                      <span className="tabular">{formatHospitalDate(visit.consultation_date)}</span>
                      {visit.status === 'AMENDED' && <span className="status-badge status-badge--priority">Amended</span>}
                    </div>
                    <strong style={{ fontSize: 12.5, display: 'block' }}>{visit.diagnosis}</strong>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{visit.doctor_name}</span>
                  </article>
                ))}
              </div>
            ) : (
              <p style={{ margin: 0, fontSize: 12, color: 'var(--text-muted)' }}>No previous consultations.</p>
            )}
          </section>

          <section style={{ paddingTop: 12, borderTop: '1px solid var(--border)' }}>
            <h4 style={{ margin: '0 0 8px', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-muted)' }}>
              Immunizations ({vaccinations.length})
            </h4>
            {vaccinations.length > 0 ? (
              <div style={{ display: 'grid', gap: 8 }}>
                {vaccinations.map((v) => (
                  <article key={v.vaccination_id} style={{ padding: 9, border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', background: 'var(--bg-subtle)' }}>
                    <strong style={{ fontSize: 12.5, display: 'block' }}>{v.vaccine_name} — Dose {v.dose_number}</strong>
                    <span className="tabular" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      {formatHospitalDate(v.administered_date)}
                      {v.next_dose_date ? ` · Next ${formatHospitalDate(v.next_dose_date)}` : ''}
                    </span>
                  </article>
                ))}
              </div>
            ) : (
              <p style={{ margin: 0, fontSize: 12, color: 'var(--text-muted)' }}>No vaccination records.</p>
            )}
          </section>
        </div>
      )}
    </aside>
  )
}
