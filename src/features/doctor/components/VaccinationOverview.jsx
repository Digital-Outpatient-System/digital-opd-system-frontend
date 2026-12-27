
import { useMemo, useState } from 'react'
import { queue } from '../data/consultations'
import { Icon } from './Icon'

// Demo vaccination records.
// These records are stored in React state only.
// They are not saved to a database.
const initialRecords = {
  '199012345678': [
    {
      vaccine: 'Tetanus',
      dose: 'Dose 1',
      date: '12/11/2026',
      nextDoseDate: '',
      status: 'Administered',
      batch: 'DEMO-TT-104',
      notes: ''
    },
    {
      vaccine: 'Tetanus',
      dose: 'Dose 2',
      date: '19/11/2026',
      nextDoseDate: '',
      status: 'Administered',
      batch: 'DEMO-TT-108',
      notes: ''
    },
    {
      vaccine: 'ARV',
      dose: 'Dose 1',
      date: '20/12/2026',
      nextDoseDate: '',
      status: 'Administered',
      batch: 'DEMO-ARV-021',
      notes: ''
    }
  ]
}

const emptyForm = {
  vaccine: 'ARV',
  dose: '',
  date: '',
  nextDoseDate: '',
  batch: '',
  notes: ''
}

function formatDate(date) {
  if (!date) return '—'

  const parts = date.split('-')

  if (parts.length !== 3) return date

  return `${parts[2]}/${parts[1]}/${parts[0]}`
}

export function VaccinationOverview() {
  const [nic, setNic] = useState('')
  const [patient, setPatient] = useState(null)
  const [error, setError] = useState('')
  const [records, setRecords] = useState(initialRecords)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)

  const patientRecords = useMemo(() => {
    if (!patient) return []

    return records[patient.nic] || []
  }, [patient, records])

  const totalPatients = Object.keys(records).length

  const totalDoses = Object.values(records).reduce(
    (total, patientRecordsList) => total + patientRecordsList.length,
    0
  )

  function searchPatient(event) {
    event.preventDefault()

    const searchNIC = nic.trim()

    if (!searchNIC) {
      setPatient(null)
      setError('Please enter a patient NIC number.')
      return
    }

    const foundPatient = queue.find(
      (entry) => String(entry.nic || '').trim() === searchNIC
    )

    if (foundPatient) {
      setPatient(foundPatient)
      setError('')
      setShowForm(false)
      setForm(emptyForm)
    } else {
      setPatient(null)
      setError(
        'No patient was found in today’s consultation list. Check the NIC and try again.'
      )
    }
  }

  function updateForm(event) {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value
    }))
  }

  function saveRecord(event) {
    event.preventDefault()

    if (!patient) return

    if (!form.vaccine || !form.dose.trim() || !form.date) {
      setError('Please complete the required vaccination details.')
      return
    }

    const newRecord = {
      vaccine: form.vaccine,
      dose: form.dose.trim(),
      date: formatDate(form.date),
      nextDoseDate: form.nextDoseDate
        ? formatDate(form.nextDoseDate)
        : '',
      batch: form.batch.trim() || 'Not entered',
      notes: form.notes.trim(),
      status: 'Recorded'
    }

    setRecords((previous) => ({
      ...previous,
      [patient.nic]: [
        ...(previous[patient.nic] || []),
        newRecord
      ]
    }))

    setForm(emptyForm)
    setShowForm(false)
    setError('')
  }

  function cancelForm() {
    setShowForm(false)
    setForm(emptyForm)
    setError('')
  }

  return (
    <div className="rx-content vaccine-page">
      {/* Page heading */}
      <div className="page-title">
        <p className="vaccine-eyebrow">
          DOCTOR WORKSPACE / IMMUNIZATION
        </p>

        <h1>Vaccination &amp; Immunization</h1>

        <p>
          Review vaccination history and record doses for registered OPD
          patients.
        </p>
      </div>

      {/* Demo notice */}
      <div className="vaccine-notice" role="note">
        <Icon name="info" size={18} />

        <span>
          <strong>Demonstration interface.</strong> Patient and vaccination
          records are stored locally in React state and are not saved to a
          hospital database. Confirm vaccine schedules and next-dose dates
          against approved clinical guidance.
        </span>
      </div>

      {/* Summary statistics */}
      <section
        className="vaccine-stats"
        aria-label="Vaccination summary"
      >
        <article className="vaccine-stat">
          <span className="vaccine-stat-icon">
            <Icon name="users" size={19} />
          </span>

          <div>
            <p>Patients with records</p>
            <strong>{totalPatients}</strong>
          </div>
        </article>

        <article className="vaccine-stat">
          <span className="vaccine-stat-icon vaccine-stat-icon--mint">
            <Icon name="syringe" size={19} />
          </span>

          <div>
            <p>Doses recorded</p>
            <strong>{totalDoses}</strong>
          </div>
        </article>

        <article className="vaccine-stat">
          <span className="vaccine-stat-icon vaccine-stat-icon--amber">
            <Icon name="calendar" size={19} />
          </span>

          <div>
            <p>Vaccine programmes</p>
            <strong>2</strong>
            <small>ARV · Tetanus</small>
          </div>
        </article>
      </section>

      {/* Patient search */}
      <section className="vaccine-panel">
        <div className="vaccine-section-heading">
          <div>
            <h2>Find a patient</h2>
            <p>
              Search using the patient's NIC number to view their
              immunization record.
            </p>
          </div>

          <span className="vaccine-step">
            PATIENT LOOKUP
          </span>
        </div>

        <form className="vaccine-search" onSubmit={searchPatient}>
          <label className="dr-field" htmlFor="vaccine-nic">
            National Identity Card (NIC)

            <input
              id="vaccine-nic"
              type="text"
              value={nic}
              onChange={(event) => {
                setNic(event.target.value)
                setError('')
              }}
              placeholder="Enter patient NIC number"
              autoComplete="off"
            />
          </label>

          <button className="dr-primary" type="submit">
            <Icon name="search" size={16} />
            Search patient
          </button>
        </form>

        {error && (
          <p className="vaccine-error" role="alert">
            {error}
          </p>
        )}
      </section>

      {/* Selected patient record */}
      {patient && (
        <section className="vaccine-panel vaccine-record-panel">
          <div className="vaccine-section-heading">
            <div>
              <h2>Patient vaccination record</h2>
              <p>
                Review recorded doses before entering a new administration.
              </p>
            </div>

            <button
              className="dr-primary"
              type="button"
              onClick={() => {
                setShowForm((previous) => !previous)
                setError('')
              }}
            >
              <Icon name="plus" size={16} />
              Record vaccination
            </button>
          </div>

          {/* Patient information */}
          <div className="vaccine-patient-summary">
            <span className="vaccine-avatar">
              {String(patient.name || 'Patient')
                .split(' ')
                .map((part) => part[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()}
            </span>

            <div>
              <strong>{patient.name}</strong>

              <p>
                Patient ID: {patient.id || 'Not assigned'}
                <span>·</span>
                NIC: {patient.nic}
              </p>
            </div>

            <span className="vaccine-patient-label">
              Patient verified
            </span>
          </div>

          {/* Add vaccination form */}
          {showForm && (
            <form className="vaccine-form" onSubmit={saveRecord}>
              <div className="vaccine-section-heading">
                <div>
                  <h3>Record a vaccination</h3>
                  <p>
                    Enter the administration details provided by the
                    authorised clinician.
                  </p>
                </div>
              </div>

              <div className="vaccine-form-grid">
                <label className="dr-field">
                  Vaccine

                  <select
                    name="vaccine"
                    value={form.vaccine}
                    onChange={updateForm}
                    required
                  >
                    <option value="ARV">ARV</option>
                    <option value="Tetanus">Tetanus</option>
                  </select>
                </label>

                <label className="dr-field">
                  Dose description

                  <input
                    type="text"
                    name="dose"
                    value={form.dose}
                    onChange={updateForm}
                    placeholder="e.g. Dose 1"
                    required
                  />
                </label>

                <label className="dr-field">
                  Administration date

                  <input
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={updateForm}
                    required
                  />
                </label>

                <label className="dr-field">
                  Next dose due date

                  <input
                    type="date"
                    name="nextDoseDate"
                    value={form.nextDoseDate}
                    onChange={updateForm}
                  />
                </label>

                <label className="dr-field">
                  Batch number

                  <input
                    type="text"
                    name="batch"
                    value={form.batch}
                    onChange={updateForm}
                    placeholder="Enter batch number"
                  />
                </label>

                <label className="dr-field vaccine-form-wide">
                  Notes (optional)

                  <textarea
                    name="notes"
                    value={form.notes}
                    onChange={updateForm}
                    placeholder="Additional administration notes"
                  />
                </label>
              </div>

              <div className="vaccine-form-actions">
                <button
                  type="button"
                  className="dr-add"
                  onClick={cancelForm}
                >
                  Cancel
                </button>

                <button className="dr-primary" type="submit">
                  <Icon name="check" size={16} />
                  Save vaccination record
                </button>
              </div>
            </form>
          )}

          {/* Vaccination history */}
          <div className="vaccine-history-heading">
            <div>
              <h3>Vaccination history</h3>

              <p>
                {patientRecords.length} recorded dose
                {patientRecords.length === 1 ? '' : 's'}
              </p>
            </div>
          </div>

          {patientRecords.length > 0 ? (
            <div className="table-scroll">
              <table className="vaccine-table">
                <thead>
                  <tr>
                    <th>Vaccine</th>
                    <th>Dose</th>
                    <th>Administration date</th>
                    <th>Next dose due</th>
                    <th>Batch number</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {patientRecords.map((record, index) => (
                    <tr
                      key={`${record.vaccine}-${record.date}-${index}`}
                    >
                      <td>
                        <strong>{record.vaccine}</strong>
                      </td>

                      <td>{record.dose}</td>

                      <td>{record.date}</td>

                      <td>{record.nextDoseDate || 'Not specified'}</td>

                      <td>{record.batch || '—'}</td>

                      <td>
                        <span className="vaccine-status">
                          {record.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="vaccine-empty">
              <span>
                <Icon name="syringe" size={22} />
              </span>

              <strong>No vaccination records yet</strong>

              <p>
                There are no demonstration records for this patient.
                Use Record vaccination to add one.
              </p>
            </div>
          )}
        </section>
      )}
    </div>
  )
}
