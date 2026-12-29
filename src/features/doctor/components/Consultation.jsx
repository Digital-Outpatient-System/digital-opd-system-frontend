import { useEffect, useRef, useState } from 'react'
import { api, formatHospitalDate, formatHospitalTime, newIdempotencyKey } from '../../../lib/api'
import { Icon } from '../../../components/Icon'

const DIAGNOSIS_CATEGORIES = [
  'Respiratory',
  'Cardiovascular',
  'Gastrointestinal',
  'Infectious Disease',
  'Musculoskeletal',
  'Neurological',
  'Dermatological',
  'Endocrine / Metabolic',
  'Injury / Trauma',
  'Preventive / Immunization',
  'Other',
]

function emptyMedicine() {
  return { medication_id: '', dosage: '', frequency: '', duration_days: '', quantity: '', instructions: '' }
}

export function Consultation({
  queueRow,
  medications = [],
  onSubmitted,
  onHistory,
  next,
  onNext,
}) {
  const [patient, setPatient] = useState(null)
  const [triage, setTriage] = useState([])
  const [existingConsult, setExistingConsult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [diagnosis, setDiagnosis] = useState('')
  const [diagnosisCategory, setDiagnosisCategory] = useState('')
  const [symptoms, setSymptoms] = useState('')
  const [notes, setNotes] = useState('')
  const [medicines, setMedicines] = useState([])
  const [dirty, setDirty] = useState(false)
  const pendingSubmit = useRef(null)

  const [showAmend, setShowAmend] = useState(false)
  const [amendForm, setAmendForm] = useState({ diagnosis: '', diagnosis_category: '', symptoms: '', clinical_notes: '', correction_reason: '' })

  useEffect(() => {
    let active = true
    Promise.all([
      api.get(`/patients/${queueRow.patient_id}`),
      api.get(`/triage/token/${queueRow.token_id}`),
      queueRow.consultation_id ? api.get(`/consultations/${queueRow.consultation_id}`) : Promise.resolve({ data: null }),
    ])
      .then(([pRes, tRes, cRes]) => {
        if (!active) return
        setPatient(pRes.data)
        setTriage(tRes.data || [])
        const c = cRes.data
        setExistingConsult(c)
        if (!c) {
          setDiagnosis('')
          setDiagnosisCategory('')
          setSymptoms(tRes.data?.[0]?.symptoms || '')
          setNotes('')
          setMedicines([])
        }
        setError('')
        setSuccess('')
        setShowAmend(false)
        setDirty(false)
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [queueRow.token_id, queueRow.patient_id, queueRow.consultation_id])

  useEffect(() => {
    if (!dirty || existingConsult) return undefined
    const handler = (event) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [dirty, existingConsult])

  function addMedicine() {
    setMedicines((prev) => [...prev, emptyMedicine()])
    setDirty(true)
  }

  function updateMedicine(index, field, value) {
    setMedicines((prev) => prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)))
    setDirty(true)
  }

  function removeMedicine(index) {
    setMedicines((prev) => prev.filter((_, i) => i !== index))
    setDirty(true)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (existingConsult || submitting) return
    setError('')
    setSuccess('')

    if (!diagnosis.trim()) {
      setError('Diagnosis is required before completing the consultation.')
      return
    }

    const preparedMeds = []
    for (let i = 0; i < medicines.length; i += 1) {
      const m = medicines[i]
      if (!m.medication_id) {
        setError(`Select a medication for row ${i + 1}, or remove it.`)
        return
      }
      preparedMeds.push({
        medication_id: Number(m.medication_id),
        dosage: m.dosage.trim(),
        frequency: m.frequency.trim(),
        duration_days: Number(m.duration_days),
        quantity: Number(m.quantity),
        instructions: m.instructions.trim() || null,
      })
    }

    const payload = {
      patient_id: queueRow.patient_id,
      token_id: queueRow.token_id,
      diagnosis: diagnosis.trim(),
      diagnosis_category: diagnosisCategory || null,
      symptoms: symptoms.trim() || null,
      clinical_notes: notes.trim() || null,
      medicines: preparedMeds,
    }
    const signature = JSON.stringify(payload)
    if (pendingSubmit.current && pendingSubmit.current.signature !== signature) {
      setError('A previous submission has an uncertain result. Retry the original details before changing them.')
      return
    }
    const idempotencyKey = pendingSubmit.current?.key || newIdempotencyKey('consult')
    pendingSubmit.current = { signature, key: idempotencyKey }

    setSubmitting(true)
    try {
      const res = await api.post('/consultations', { ...payload, idempotency_key: idempotencyKey })
      pendingSubmit.current = null
      setExistingConsult({ ...res.data.consultation, prescription: res.data.prescription })
      setDirty(false)
      setSuccess(res.message || 'Consultation saved.')
      if (typeof onSubmitted === 'function') onSubmitted()
    } catch (err) {
      if (err.status >= 400 && err.status < 500 && err.code !== 'IDEMPOTENCY_CONFLICT') {
        pendingSubmit.current = null
      }
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleAmend(event) {
    event.preventDefault()
    if (!existingConsult) return
    setSubmitting(true)
    setError('')
    try {
      const res = await api.post(`/consultations/${existingConsult.consultation_id}/amend`, {
        diagnosis: amendForm.diagnosis.trim(),
        diagnosis_category: amendForm.diagnosis_category || null,
        symptoms: amendForm.symptoms.trim() || null,
        clinical_notes: amendForm.clinical_notes.trim() || null,
        correction_reason: amendForm.correction_reason.trim(),
        expected_version: existingConsult.version,
      })
      setExistingConsult((prev) => ({
        ...prev,
        ...res.data,
        prescription: prev?.prescription || null,
      }))
      setSuccess(`Amendment recorded (v${res.data.version}). Original record remains preserved.`)
      setShowAmend(false)
      if (typeof onSubmitted === 'function') onSubmitted()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <div className="empty-state">Loading patient record and observations…</div>
  }

  const latestTriage = triage[0] || null
  const allergies = patient?.allergy_records || []
  const hasAllergies = allergies.length > 0 || Boolean(patient?.allergies)

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div style={{ paddingBottom: 14, borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <span
            className="tabular"
            style={{
              width: 40, height: 40, display: 'grid', placeItems: 'center',
              borderRadius: 'var(--radius)', background: 'var(--primary-soft)',
              border: '1px solid var(--primary-border)', color: 'var(--primary)',
              fontSize: 16, fontWeight: 700, flex: 'none',
            }}
          >
            {queueRow.token_number}
          </span>
          <div style={{ minWidth: 0, flex: 1 }}>
            <h3 style={{ margin: 0, fontSize: 17, fontWeight: 600, color: 'var(--text)' }}>
              {patient?.full_name || queueRow.full_name}
            </h3>
            <p className="tabular" style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--text-muted)' }}>
              {patient?.patient_code || queueRow.patient_code}
              {' · '}NIC {patient?.nic || 'Not provided'}
              {' · '}{patient?.gender || queueRow.gender}
              {' · '}{patient?.age ?? queueRow.age ?? '—'} yrs
              {' · '}DOB {formatHospitalDate(patient?.date_of_birth || queueRow.date_of_birth)}
            </p>
          </div>
          <span className={`status-badge ${existingConsult ? 'status-badge--completed' : 'status-badge--waiting'}`}>
            {existingConsult ? 'Completed' : dirty ? 'Unsaved draft' : 'Open'}
          </span>
        </div>

        {hasAllergies && (
          <div className="allergy-alert" role="alert">
            <Icon name="alertTriangle" size={15} />
            <strong>Allergy warning:</strong>
            {patient?.allergies && <span>{patient.allergies}</span>}
            {allergies.map((a) => (
              <span key={a.allergy_id} className="allergy-tag">
                {a.allergen} ({a.severity}){a.reaction ? ` — ${a.reaction}` : ''}
              </span>
            ))}
          </div>
        )}

        {latestTriage && (
          <div className="vitals-grid" style={{ marginTop: 10 }} aria-label="Latest triage observations">
            <div className="vitals-grid__item"><small>Temp</small><strong>{latestTriage.temperature ? `${latestTriage.temperature} °C` : '—'}</strong></div>
            <div className="vitals-grid__item"><small>BP</small><strong>{latestTriage.blood_pressure || '—'}</strong></div>
            <div className="vitals-grid__item"><small>Pulse</small><strong>{latestTriage.pulse_rate ? `${latestTriage.pulse_rate} bpm` : '—'}</strong></div>
            <div className="vitals-grid__item"><small>SpO2</small><strong>{latestTriage.oxygen_saturation ? `${latestTriage.oxygen_saturation}%` : '—'}</strong></div>
            <div className="vitals-grid__item"><small>Weight</small><strong>{latestTriage.weight_kg ? `${latestTriage.weight_kg} kg` : '—'}</strong></div>
            <div className="vitals-grid__item"><small>Recorded</small><strong>{formatHospitalTime(latestTriage.recorded_at)}</strong></div>
          </div>
        )}

        {success && (
          <div className="notice notice--success" role="status" style={{ marginTop: 10, marginBottom: 0 }}>
            <span>{success}</span>
          </div>
        )}
        {error && (
          <div className="notice notice--error" role="alert" style={{ marginTop: 10, marginBottom: 0 }}>
            <Icon name="alertTriangle" size={15} />
            <span>{error}</span>
          </div>
        )}
      </div>

      {existingConsult ? (
        <div style={{ display: 'grid', gap: 12 }}>
          <div className="panel__header" style={{ marginBottom: 0 }}>
            <h3>Recorded consultation</h3>
            <div style={{ display: 'flex', gap: 8 }}>
              {onHistory && (
                <button type="button" className="btn btn--sm" onClick={onHistory}>
                  Patient history
                </button>
              )}
              <button
                type="button"
                className="btn btn--sm"
                onClick={() => {
                  setAmendForm({
                    diagnosis: existingConsult.diagnosis || '',
                    diagnosis_category: existingConsult.diagnosis_category || '',
                    symptoms: existingConsult.symptoms || '',
                    clinical_notes: existingConsult.clinical_notes || '',
                    correction_reason: '',
                  })
                  setShowAmend((v) => !v)
                }}
              >
                Amend record
              </button>
            </div>
          </div>

          <dl className="kv-grid" style={{ gridTemplateColumns: '1fr 1fr', margin: 0 }}>
            <div>
              <dt>Diagnosis {existingConsult.diagnosis_category ? `(${existingConsult.diagnosis_category})` : ''}</dt>
              <dd>{existingConsult.diagnosis}</dd>
            </div>
            <div>
              <dt>Symptoms</dt>
              <dd>{existingConsult.symptoms || 'Not recorded'}</dd>
            </div>
          </dl>

          <div style={{ padding: 10, borderRadius: 'var(--radius)', background: 'var(--bg-subtle)', border: '1px solid var(--border)' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Private notes (Medical Officers only)</div>
            <div style={{ fontSize: 13 }}>{existingConsult.clinical_notes || 'No private notes.'}</div>
          </div>

          {existingConsult.prescription ? (
            <div>
              <h4 style={{ margin: '0 0 8px', fontSize: 13 }}>
                Prescription {existingConsult.prescription.prescription_code}{' '}
                <span className={`status-badge status-badge--${String(existingConsult.prescription.status).toLowerCase()}`}>
                  {existingConsult.prescription.status}
                </span>
              </h4>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr><th>Medication</th><th>Dosage</th><th>Frequency</th><th>Days</th><th>Qty</th></tr>
                  </thead>
                  <tbody>
                    {(existingConsult.prescription.items || []).map((item) => (
                      <tr key={item.prescription_item_id || item.medication_id}>
                        <td><strong>{item.medication_name || `Med #${item.medication_id}`}</strong> {item.strength || ''}</td>
                        <td>{item.dosage}</td>
                        <td>{item.frequency}</td>
                        <td className="tabular">{item.duration_days}</td>
                        <td className="tabular">{item.quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="notice notice--info" style={{ marginBottom: 0 }}>
              <span>Completed without prescription medication.</span>
            </div>
          )}

          {showAmend && (
            <form onSubmit={handleAmend} style={{ display: 'grid', gap: 10, padding: 14, border: '1px solid var(--border)', borderRadius: 'var(--radius)', background: 'var(--bg-subtle)' }}>
              <strong style={{ fontSize: 13 }}>Record clinical amendment</strong>
              <label className="field">
                <span className="field__label">Reason for correction *</span>
                <input className="input" required value={amendForm.correction_reason} onChange={(e) => setAmendForm({ ...amendForm, correction_reason: e.target.value })} />
              </label>
              <div className="grid-2">
                <label className="field">
                  <span className="field__label">Updated diagnosis *</span>
                  <input className="input" required value={amendForm.diagnosis} onChange={(e) => setAmendForm({ ...amendForm, diagnosis: e.target.value })} />
                </label>
                <label className="field">
                  <span className="field__label">Category</span>
                  <select className="select" value={amendForm.diagnosis_category} onChange={(e) => setAmendForm({ ...amendForm, diagnosis_category: e.target.value })}>
                    <option value="">Uncategorized</option>
                    {DIAGNOSIS_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </label>
              </div>
              <label className="field">
                <span className="field__label">Updated notes</span>
                <textarea className="textarea" value={amendForm.clinical_notes} onChange={(e) => setAmendForm({ ...amendForm, clinical_notes: e.target.value })} />
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="submit" className="btn btn--primary btn--sm" disabled={submitting}>Save amendment</button>
                <button type="button" className="btn btn--sm" onClick={() => setShowAmend(false)}>Cancel</button>
              </div>
            </form>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTop: '1px solid var(--border)' }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {next ? `Next: #${next.token_number} · ${next.full_name}` : 'No more patients waiting.'}
            </span>
            {next && (
              <button type="button" className="btn btn--primary" onClick={onNext}>Next patient</button>
            )}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} autoComplete="off" style={{ display: 'grid', gap: 14 }}>
          <div className="panel__header" style={{ marginBottom: 0 }}>
            <h3>Clinical notes</h3>
            {onHistory && (
              <button type="button" className="btn btn--sm" onClick={onHistory}>
                Patient history
              </button>
            )}
          </div>

          <div className="grid-2">
            <label className="field">
              <span className="field__label">Diagnosis *</span>
              <input className="input" required placeholder="Primary clinical diagnosis" value={diagnosis} onChange={(e) => { setDiagnosis(e.target.value); setDirty(true) }} />
            </label>
            <label className="field">
              <span className="field__label">Category (for reports)</span>
              <select className="select" value={diagnosisCategory} onChange={(e) => { setDiagnosisCategory(e.target.value); setDirty(true) }}>
                <option value="">Select category (optional)</option>
                {DIAGNOSIS_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
          </div>

          <label className="field">
            <span className="field__label">Symptoms / presenting complaint</span>
            <textarea className="textarea" placeholder="History of presenting illness" value={symptoms} onChange={(e) => { setSymptoms(e.target.value); setDirty(true) }} />
          </label>

          <section>
            <div className="panel__header" style={{ marginBottom: 8 }}>
              <h3>Prescription (optional)</h3>
              <button type="button" className="btn btn--sm" onClick={addMedicine}>
                Add medicine
              </button>
            </div>

            {medicines.length === 0 ? (
              <p style={{ margin: 0, fontSize: 12, color: 'var(--text-muted)' }}>
                No medicines added. Submit directly for a non-prescription consultation.
              </p>
            ) : (
              <div style={{ display: 'grid', gap: 10 }}>
                {medicines.map((med, index) => {
                  const catalogItem = medications.find((m) => Number(m.medication_id) === Number(med.medication_id))
                  return (
                    <div key={index} style={{ padding: 12, border: '1px solid var(--border)', borderRadius: 'var(--radius)', background: 'var(--bg-subtle)', display: 'grid', gap: 8 }}>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', flexWrap: 'wrap' }}>
                        <label className="field" style={{ flex: '1 1 240px' }}>
                          <span className="field__label">Medication *</span>
                          <select className="select input--compact" required value={med.medication_id} onChange={(e) => updateMedicine(index, 'medication_id', e.target.value)}>
                            <option value="">Select medication…</option>
                            {medications.map((m) => (
                              <option key={m.medication_id} value={m.medication_id}>
                                {m.medication_name} {m.strength || ''} ({m.form || 'Unit'}) — Stock: {m.stock_quantity}
                              </option>
                            ))}
                          </select>
                        </label>
                        {catalogItem && (
                          <span className={`status-badge ${catalogItem.stock_quantity <= catalogItem.low_stock_threshold ? 'status-badge--low' : 'status-badge--triaged'}`}>
                            {catalogItem.stock_quantity} {catalogItem.unit}
                          </span>
                        )}
                        <button type="button" className="btn btn--sm btn--danger" onClick={() => removeMedicine(index)}>
                          Remove
                        </button>
                      </div>

                      <div className="grid-4">
                        <label className="field">
                          <span className="field__label">Dosage *</span>
                          <input className="input input--compact" required value={med.dosage} onChange={(e) => updateMedicine(index, 'dosage', e.target.value)} placeholder="1 Tablet" />
                        </label>
                        <label className="field">
                          <span className="field__label">Frequency *</span>
                          <input className="input input--compact" required value={med.frequency} onChange={(e) => updateMedicine(index, 'frequency', e.target.value)} placeholder="TDS" />
                        </label>
                        <label className="field">
                          <span className="field__label">Days *</span>
                          <input className="input input--compact tabular" required type="number" min="1" max="365" value={med.duration_days} onChange={(e) => updateMedicine(index, 'duration_days', e.target.value)} placeholder="e.g. 5" />
                        </label>
                        <label className="field">
                          <span className="field__label">Quantity *</span>
                          <input className="input input--compact tabular" required type="number" min="1" max="10000" value={med.quantity} onChange={(e) => updateMedicine(index, 'quantity', e.target.value)} placeholder="e.g. 15" />
                        </label>
                      </div>

                      <label className="field">
                        <span className="field__label">Instructions (optional)</span>
                        <input className="input input--compact" value={med.instructions} onChange={(e) => updateMedicine(index, 'instructions', e.target.value)} placeholder="e.g. After meals" />
                      </label>
                    </div>
                  )
                })}
              </div>
            )}
          </section>

          <label className="field">
            <span className="field__label">Private notes (Medical Officers only — hidden from pharmacy)</span>
            <textarea className="textarea" style={{ minHeight: 56 }} placeholder="Confidential clinical notes" value={notes} onChange={(e) => { setNotes(e.target.value); setDirty(true) }} />
          </label>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, paddingTop: 12, borderTop: '1px solid var(--border)', flexWrap: 'wrap' }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {medicines.length > 0 ? 'Sends prescription directly to pharmacy.' : 'Completes visit without medication.'}
            </span>
            <button type="submit" className="btn btn--primary" disabled={submitting}>
              {submitting ? 'Saving…' : medicines.length > 0 ? 'Confirm & send prescription' : 'Complete consultation'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
