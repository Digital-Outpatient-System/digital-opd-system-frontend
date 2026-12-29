import { useCallback, useEffect, useState } from 'react'
import { api, formatHospitalDate, getTodayHospitalIso } from '../../../lib/api'
import { Icon } from '../../../components/Icon'
import { RecordVaccination } from './RecordVaccination'
import { VaccinationHistory } from './VaccinationHistory'
import { VaccinationTimeline } from './VaccinationTimeline'

function makeDefaultForm(vaccineId = '') {
  return {
    vaccine_id: vaccineId,
    dose_number: '1',
    administered_date: getTodayHospitalIso(),
    next_dose_date: '',
    course_id: '',
    batch_number: '',
    notes: '',
  }
}

export function VaccinationOverview() {
  const [searchTerm, setSearchTerm] = useState('')
  const [matches, setMatches] = useState([])
  const [patient, setPatient] = useState(null)
  const [records, setRecords] = useState([])
  const [vaccines, setVaccines] = useState([])
  const [summary, setSummary] = useState({ patients_with_records: 0, total_doses: 0, overdue_followups: 0, programmes: 0 })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [recordView, setRecordView] = useState('history')
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState(() => makeDefaultForm())

  const loadMeta = useCallback(async () => {
    const [vRes, sRes] = await Promise.all([
      api.get('/vaccinations/vaccines'),
      api.get('/vaccinations/summary'),
    ])
    const vList = vRes.data || []
    setVaccines(vList)
    setSummary(sRes.data || {})
    setForm((prev) => ({ ...prev, vaccine_id: prev.vaccine_id || String(vList[0]?.vaccine_id || '') }))
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([api.get('/vaccinations/vaccines'), api.get('/vaccinations/summary')])
      .then(([vRes, sRes]) => {
        if (!active) return
        const vList = vRes.data || []
        setVaccines(vList)
        setSummary(sRes.data || {})
        setForm((prev) => ({ ...prev, vaccine_id: prev.vaccine_id || String(vList[0]?.vaccine_id || '') }))
      })
      .catch((err) => { if (active) setError(err.message) })
    return () => { active = false }
  }, [])

  async function selectPatient(pat) {
    setPatient(pat)
    setMatches([])
    setShowForm(false)
    setForm(makeDefaultForm(String(vaccines[0]?.vaccine_id || '')))
    setError('')
    setSuccess('')
    try {
      const res = await api.get(`/vaccinations/patient/${pat.patient_id}`)
      setRecords(res.data || [])
    } catch (err) {
      setError(err.message)
    }
  }

  async function searchPatient(event) {
    event.preventDefault()
    const q = searchTerm.trim()
    if (!q) {
      setError('Enter a Patient ID, NIC, PHIN, or name.')
      return
    }
    setLoading(true)
    setError('')
    setSuccess('')
    try {
      const res = await api.get(`/patients?q=${encodeURIComponent(q)}&limit=10`)
      const list = res.data || []
      if (list.length === 0) {
        setPatient(null)
        setRecords([])
        setMatches([])
        setError('No registered patient matched your search.')
      } else if (list.length === 1) {
        await selectPatient(list[0])
      } else {
        setMatches(list)
        setPatient(null)
        setRecords([])
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function saveRecord(event) {
    event.preventDefault()
    if (!patient || saving) return
    const today = getTodayHospitalIso()
    if (!form.administered_date) {
      setError('Select day, month, and year for administration date.')
      return
    }
    if (form.administered_date > today) {
      setError('Administration date cannot be in the future.')
      return
    }
    if (form.next_dose_date && form.next_dose_date < form.administered_date) {
      setError('Next dose due date cannot be earlier than the administration date.')
      return
    }
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      const res = await api.post('/vaccinations', {
        patient_id: patient.patient_id,
        vaccine_id: Number(form.vaccine_id),
        dose_number: Number(form.dose_number),
        administered_date: form.administered_date,
        next_dose_date: form.next_dose_date || null,
        course_id: form.course_id.trim() || null,
        batch_number: form.batch_number.trim() || null,
        notes: form.notes.trim() || null,
      })
      setShowForm(false)
      setForm((prev) => ({
        ...prev,
        dose_number: String(Math.min(20, Number(prev.dose_number) + 1)),
        next_dose_date: '',
        batch_number: '',
        notes: '',
      }))
      setSuccess(
        res.data.schedule_source?.startsWith('APPROVED_SCHEDULE')
          ? `Recorded. Next dose due ${formatHospitalDate(res.data.next_dose_date)} (hospital-approved schedule).`
          : 'Vaccination record saved.'
      )
      await Promise.all([
        api.get(`/vaccinations/patient/${patient.patient_id}`).then((r) => setRecords(r.data || [])),
        loadMeta(),
      ])
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Vaccination &amp; immunization</h2>
          <p>Permanent patient-linked immunization records independent of daily tokens.</p>
        </div>
      </div>

      <div className="kpi-strip">
        <div className="kpi-card">
          <span className="kpi-card__label">Patients with records</span>
          <strong className="kpi-card__value">{summary.patients_with_records ?? 0}</strong>
        </div>
        <div className="kpi-card">
          <span className="kpi-card__label">Total doses recorded</span>
          <strong className="kpi-card__value">{summary.total_doses ?? 0}</strong>
        </div>
        <div className="kpi-card kpi-card--warning">
          <span className="kpi-card__label">Overdue follow-ups</span>
          <strong className="kpi-card__value">{summary.overdue_followups ?? 0}</strong>
          <span className="kpi-card__meta">{summary.programmes ?? 0} active programmes</span>
        </div>
      </div>

      {error && (
        <div className="notice notice--error" role="alert">
          <Icon name="alertTriangle" size={15} />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="notice notice--success" role="status">
          <span>{success}</span>
        </div>
      )}

      <section className="panel">
        <form className="search-bar" onSubmit={searchPatient}>
          <label className="field" htmlFor="vaccine-patient-search">
            <span className="field__label">Find patient by Patient ID, NIC, PHIN, or name</span>
            <input
              className="input"
              id="vaccine-patient-search"
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setError('') }}
              placeholder="e.g. PID-000001 or 199012345678"
              autoComplete="off"
            />
          </label>
          <button className="btn btn--primary" type="submit" disabled={loading}>
            <Icon name="search" size={14} />
            <span>{loading ? 'Searching…' : 'Search patient'}</span>
          </button>
        </form>

        {matches.length > 1 && (
          <div style={{ display: 'grid', gap: 6, marginTop: 12 }}>
            {matches.map((m) => (
              <button key={m.patient_id} type="button" className="btn" style={{ justifyContent: 'space-between' }} onClick={() => selectPatient(m)}>
                <span><strong>{m.full_name}</strong> · {m.patient_code}</span>
                <span className="tabular" style={{ fontWeight: 400, color: 'var(--text-muted)' }}>{m.nic || m.phin || 'No NIC'}</span>
              </button>
            ))}
          </div>
        )}
      </section>

      {patient && (
        <section className="panel">
          <div className="panel__header">
            <div>
              <h3>{patient.full_name}</h3>
              <p className="tabular">{patient.patient_code} · NIC {patient.nic || 'Not provided'} · {patient.age ?? '—'} yrs</p>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <div className="tab-group" role="tablist" aria-label="Vaccination record view">
                <button
                  type="button"
                  role="tab"
                  aria-selected={recordView === 'history'}
                  className={`tab-btn${recordView === 'history' ? ' tab-btn--active' : ''}`}
                  onClick={() => setRecordView('history')}
                >
                  History
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={recordView === 'timeline'}
                  className={`tab-btn${recordView === 'timeline' ? ' tab-btn--active' : ''}`}
                  onClick={() => setRecordView('timeline')}
                >
                  Timeline
                </button>
              </div>
              <button className="btn btn--primary btn--sm" type="button" onClick={() => setShowForm((v) => !v)}>
                Record vaccination
              </button>
            </div>
          </div>

          {showForm && (
            <RecordVaccination
              vaccines={vaccines}
              form={form}
              saving={saving}
              onChange={setForm}
              onSubmit={saveRecord}
              onCancel={() => setShowForm(false)}
            />
          )}

          {recordView === 'history' ? (
            <VaccinationHistory records={records} />
          ) : (
            <VaccinationTimeline records={records} />
          )}
        </section>
      )}
    </>
  )
}
