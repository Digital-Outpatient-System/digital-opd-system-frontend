
import { useEffect, useRef, useSyncExternalStore } from 'react'
import { Icon } from './Icon'
import {
  getVaccinationRecordsSnapshot,
  subscribeVaccinationRecords,
} from '../data/vaccinations'

export function PatientHistory({ patient, onClose }) {
  const closeButton = useRef(null)

  const allVaccinationRecords = useSyncExternalStore(
    subscribeVaccinationRecords,
    getVaccinationRecordsSnapshot,
    getVaccinationRecordsSnapshot
  )

  useEffect(() => {
    closeButton.current?.focus()
  }, [])

  if (!patient) return null

  const history = patient.history || []
  const queueNumber = String(patient.number).padStart(2, '0')
  const vaccinationHistory = allVaccinationRecords[queueNumber] || []

  return (
    <aside
      className="dr-panel dr-history"
      aria-label="Patient history"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          onClose()
        }
      }}
    >
      <div
        className="dr-row"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: '12px',
        }}
      >
        <div>
          <h2>Patient history</h2>
          <p>Previous medical records</p>
        </div>

        <button
          ref={closeButton}
          type="button"
          aria-label="Close patient history"
          title="Close"
          onClick={onClose}
          style={{
            width: '36px',
            minWidth: '36px',
            height: '36px',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 0,
            border: 'none',
            background: 'transparent',
            color: '#637c97',
            fontSize: '28px',
            lineHeight: 1,
            cursor: 'pointer',
          }}
        >
          ×
        </button>
      </div>

      <div className="dr-history-patient">
        <strong>{patient.name}</strong>

        <p>Daily patient number: {patient.number}</p>

        <p>
          {patient.age ? `${patient.age} years` : 'Age not available'}
          {' · '}
          {patient.gender || 'Gender not available'}
        </p>
      </div>

      {/* Previous consultations */}
      <section>
        <div className="dr-row">
          <h3>Previous consultations</h3>
        </div>

        {history.length > 0 ? (
          history.map((visit, index) => (
            <article key={`${visit.date || 'visit'}-${index}`}>
              <h3>
                <Icon name="calendar" size={14} />
                {visit.date || 'Date not recorded'}
              </h3>

              <div>
                <small>Diagnosis</small>
                <strong>{visit.diagnosis || 'Not recorded'}</strong>
              </div>

              <div>
                <small>Prescribed medicine</small>
                <strong>
                  {visit.medicine || 'No medicine recorded'}
                </strong>

                <p>
                  {visit.directions ||
                    'No prescription instructions available.'}
                </p>
              </div>
            </article>
          ))
        ) : (
          <div className="vaccine-empty">
            <strong>No previous consultations</strong>
            <p>
              No previous consultation records are available for this patient.
            </p>
          </div>
        )}
      </section>

      {/* Vaccination history */}
      <section>
        <div className="dr-row">
          <h3>Vaccination history</h3>
        </div>

        {vaccinationHistory.length > 0 ? (
          vaccinationHistory.map((record, index) => (
            <article
              key={`${record.vaccine}-${record.date}-${index}`}
            >
              <h3>
                <Icon name="syringe" size={16} />
                {record.vaccine} — {record.dose}
              </h3>

              <div>
                <small>Administration date</small>
                <strong>{record.date}</strong>
              </div>

              <div>
                <small>Next dose due</small>
                <strong>{record.nextDoseDate || 'Not specified'}</strong>
              </div>

              <div>
                <small>Batch number</small>
                <strong>{record.batch || 'Not entered'}</strong>
              </div>

              <div>
                <small>Status</small>
                <strong>{record.status || 'Recorded'}</strong>
              </div>

              {record.notes && (
                <div>
                  <small>Notes</small>
                  <p>{record.notes}</p>
                </div>
              )}
            </article>
          ))
        ) : (
          <div className="vaccine-empty">
            <span>
              <Icon name="syringe" size={22} />
            </span>

            <strong>No vaccination records</strong>

            <p>
              No ARV or Tetanus vaccination records are available for this
              patient.
            </p>
          </div>
        )}
      </section>

      <div className="dr-hint">
        <strong>Today's consultation</strong>
        <p>
          Today's consultation information will appear here when available.
        </p>
      </div>
    </aside>
  )
}
