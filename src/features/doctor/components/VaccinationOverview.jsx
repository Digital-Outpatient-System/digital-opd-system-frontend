
import { useMemo, useState } from 'react'
import { queue } from '../data/consultations'
import { Icon } from './Icon'

// Demonstration-only vaccination records
const demoRecords = {
  '199012345678': [
    {
      vaccine: 'Tetanus',
      dose: 'Dose 1',
      date: '12/11/2026',
      status: 'Administered',
      batch: 'DEMO-TT-104'
    },
    {
      vaccine: 'Tetanus',
      dose: 'Dose 2',
      date: '19/11/2026',
      status: 'Administered',
      batch: 'DEMO-TT-108'
    },
    {
      vaccine: 'ARV',
      dose: 'Dose 1',
      date: '20/12/2026',
      status: 'Administered',
      batch: 'DEMO-ARV-021'
    }
  ]
}

export function VaccinationOverview() {
  const [nic, setNic] = useState('')
  const [patient, setPatient] = useState(null)
  const [error, setError] = useState('')
  const [records, setRecords] = useState(demoRecords)
  const [showForm, setShowForm] = useState(false)

  const [form, setForm] = useState({
    vaccine: 'ARV',
    dose: '',
    date: '',
    batch: '',
    notes: ''
  })

  const patientRecords = useMemo(
    () => patient ? (records[patient.nic] || []) : [],
    [patient, records]
  )

  function searchPatient(event) {
    event.preventDefault()

    const found = queue.find(
      (entry) => entry.nic === nic.trim()
    )

    setPatient(found || null)

    setError(
      found
        ? ''
        : 'No patient was found in the demonstration patient list. Check the NIC and try again.'
    )

    setShowForm(false)
  }

  function saveRecord(event) {
    event.preventDefault()

    if (!patient || !form.dose || !form.date) return

    const next = {
      ...form,
      status: 'Recorded',
      batch: form.batch || 'Not entered'
    }

    setRecords((previous) => ({
      ...previous,
      [patient.nic]: [
        ...(previous[patient.nic] || []),
        next
      ]
    }))

    setForm({
      vaccine: 'ARV',
      dose: '',
      date: '',
      batch: '',
      notes: ''
    })

    setShowForm(false)
  }

  return (
    <div className="rx-content vaccine-page">
      <div className="page-title">
        <p className="vaccine-eyebrow">
          DOCTOR WORKSPACE / IMMUNIZATION
        </p>

        <h1>Vaccination &amp; Immunization</h1>

        <p>
          Review vaccination history and record doses for registered OPD patients.
        </p>
      </div>

      <div className="vaccine-notice" role="note">
        <Icon name="info" size={18} />

        <span>
          <strong>Demonstration interface.</strong>
          {' '}Patient and vaccination records are local mock data and are not
          saved to a hospital database. Confirm vaccine schedules against
          approved clinical guidance.
        </span>
      </div>

      <section className="vaccine-stats" aria-label="Vaccination summary">
        <article className="vaccine-stat">
          <span className="vaccine-stat-icon">
            <Icon name="users" size={19} />
          </span>
          <div>
            <p>Patients with records</p>
            <strong>{Object.keys(records).length}</strong>
          </div>
        </article>

        <article className="vaccine-stat">
          <span className="vaccine-stat-icon vaccine-stat-icon--mint">
            <Icon name="syringe" size={19} />
          </span>
          <div>
            <p>Doses recorded</p>
            <strong>{Object.values(records).flat().length}</strong>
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

      <section className="vaccine-panel">
        <div className="vaccine-section-heading">
          <div>
            <h2>Find a patient</h2>
            <p>
              Search using the patient's NIC number to view their immunization record.
            </p>
          </div>

          <span className="vaccine-step">PATIENT LOOKUP</span>
        </div>

        <form className="vaccine-search" onSubmit={searchPatient}>
          <label className="dr-field" htmlFor="vaccine-nic">
            National Identity Card (NIC)

            <input
              id="vaccine-nic"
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
              onClick={() => setShowForm((value) => !value)}
              type="button"
            >
              <Icon name="plus" size={16} />
              Record vaccination
            </button>
          </div>

          <div className="vaccine-patient-summary">
            <span className="vaccine-avatar">
              {patient.name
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
              Patient verified in demo list
            </span>
          </div>

          {showForm && (
            <form className="vaccine-form" onSubmit={saveRecord}>
              <div className="vaccine-section-heading">
                <div>
                  <h3>Record a vaccination</h3>
                  <p>
                    Enter the administration details provided by the authorised clinician.
                  </p>
                </div>
              </div>

              <div className="vaccine-form-grid">
                <label className="dr-field">
                  Vaccine
                  <select
                    value={form.vaccine}
                    onChange={(event) =>
                      setForm({ ...form, vaccine: event.target.value })
                    }
                  >
                    <option>ARV</option>
                    <option>Tetanus</option>
                  </select>
                </label>

                <label className="dr-field">
                  Dose description
                  <input
                    required
                    value={form.dose}
                    onChange={(event) =>
                      setForm({ ...form, dose: event.target.value })
                    }
                    placeholder="e.g. Dose 1"
                  />
                </label>

                <label className="dr-field">
                  Administration date
                  <input
                    required
                    type="date"
                    value={form.date}
                    onChange={(event) =>
                      setForm({ ...form, date: event.target.value })
                    }
                  />
                </label>

                <label className="dr-field">
                  Batch number
                  <input
                    value={form.batch}
                    onChange={(event) =>
                      setForm({ ...form, batch: event.target.value })
                    }
                    placeholder="Enter batch number"
                  />
                </label>

                <label className="dr-field vaccine-form-wide">
                  Notes (optional)
                  <textarea
                    value={form.notes}
                    onChange={(event) =>
                      setForm({ ...form, notes: event.target.value })
                    }
                    placeholder="Additional administration notes"
                  />
                </label>
              </div>

              <div className="vaccine-form-actions">
                <button
                  type="button"
                  className="dr-add"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button className="dr-primary" type="submit">
                  <Icon name="check" size={16} />
                  Save demo record
                </button>
              </div>
            </form>
          )}

          <div className="vaccine-history-heading">
            <div>
              <h3>Vaccination history</h3>
              <p>
                {patientRecords.length} recorded dose
                {patientRecords.length === 1 ? '' : 's'}
              </p>
            </div>
          </div>

          {patientRecords.length ? (
            <div className="table-scroll">
              <table className="vaccine-table">
                <thead>
                  <tr>
                    <th>Vaccine</th>
                    <th>Dose</th>
                    <th>Administration date</th>
                    <th>Batch number</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {patientRecords.map((record, index) => (
                    <tr key={`${record.vaccine}-${record.date}-${index}`}>
                      <td><strong>{record.vaccine}</strong></td>
                      <td>{record.dose}</td>
                      <td>{record.date}</td>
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
