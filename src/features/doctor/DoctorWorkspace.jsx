import { useRef, useState } from 'react'
import { doctor, queue, visitDate } from './data/consultations'
import { Consultation } from './components/Consultation'
import { Icon } from './components/Icon'
import { PatientHistory } from './components/PatientHistory'
import { VaccinationOverview } from './components/VaccinationOverview'
import '../../styles/doctor.css'

function Sidebar({ onSignOut, section, onNavigate }) {
  return (
    <aside className="rx-sidebar">
      <a className="rx-brand" href="#top">
        <span className="rx-mark"><Icon name="cross" size={22} /></span>
        <span>Digital OPD</span>
      </a>

      <nav aria-label="Doctor navigation">
        <p className="nav-label">Workspace</p>
        <button
          type="button"
          className={`nav-item ${section === 'consultation' ? 'nav-item--active' : ''}`}
          onClick={() => onNavigate('consultation')}
          aria-current={section === 'consultation' ? 'page' : undefined}
        >
          <Icon name="stethoscope" size={18} /> Consultation
        </button>
        <button
          type="button"
          className={`nav-item ${section === 'vaccination' ? 'nav-item--active' : ''}`}
          onClick={() => onNavigate('vaccination')}
          aria-current={section === 'vaccination' ? 'page' : undefined}
        >
          <Icon name="syringe" size={18} /> Vaccination
        </button>
      </nav>

      <div className="sidebar-footer">
        <p>Doctor access</p>
        <button type="button" onClick={onSignOut} aria-label="Sign out">
          <Icon name="signOut" />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  )
}

function PatientQueue({ patients, selected, waiting, onOpen }) {
  const [number, setNumber] = useState(selected ?? '')
  const [error, setError] = useState('')

  function selectPatient(patient) {
    if (!patient) return
    setNumber(patient.number)
    setError('')
    onOpen(patient)
  }

  function searchPatient(event) {
    event.preventDefault()
    const searchNumber = String(number).trim().padStart(2, '0')
    const patient = patients.find(
      (item) => String(item.number).padStart(2, '0') === searchNumber
    )

    if (patient) {
      selectPatient(patient)
    } else {
      setError('Enter a valid number from today’s consultation queue.')
    }
  }

  return (
    <aside className="dr-panel dr-queue">
      <form onSubmit={searchPatient}>
        <label className="dr-field">
          Enter Daily Patient Number
          <input
            type="text"
            inputMode="numeric"
            value={number}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'patient-number-error' : undefined}
            onChange={(event) => {
              setNumber(event.target.value)
              setError('')
            }}
          />
        </label>

        {error && <p id="patient-number-error" className="field__error" role="alert">{error}</p>}
        <button className="dr-primary" type="submit">Open Patient</button>
      </form>

      <h2>Today’s queue</h2>
      <p>17 October · {waiting} waiting</p>

      <div className="dr-queue-heading">
        <span>No.</span> Patient
      </div>

      {patients.length > 0 ? patients.map((patient) => {
        const active = patient.number === selected
        return (
          <button
            key={patient.number}
            type="button"
            className="dr-queue-row"
            aria-pressed={active}
            onClick={() => selectPatient(patient)}
          >
            <span>{patient.number}</span>
            <span>
              {patient.name}
              <small className={patient.order ? 'dr-done' : ''}>
                {patient.order
                  ? `Complete · ${patient.status}`
                  : active ? 'In consultation' : 'Waiting'}
              </small>
            </span>
          </button>
        )
      }) : (
        <p className="dr-hint">No patients are available in today’s queue.</p>
      )}

      <p className="dr-hint">Numbers reset daily. Search today’s number only.</p>
    </aside>
  )
}

export function DoctorWorkspace({
  onSignOut,
  prescriptions = [],
  consultations = {},
  setConsultations,
  onSend
}) {
  const firstQueueNumber = queue?.[0]?.number
  const initialSelected = firstQueueNumber != null
    ? String(firstQueueNumber).padStart(2, '0')
    : '07'

  const [selected, setSelected] = useState(initialSelected)
  const [section, setSection] = useState('consultation')
  const [showHistory, setShowHistory] = useState(false)
  const card = useRef(null)

  const patients = (queue || []).map((patient) => {
    const patientNumber = String(patient.number).padStart(2, '0')
    const order = (prescriptions || []).find(
      (item) => String(item.queueNumber).padStart(2, '0') === patientNumber
    )
    const status = order?.status === 'Completed'
      ? 'Dispensed'
      : 'Waiting for Pharmacy'

    return {
      ...patient,
      number: patientNumber,
      order,
      status: order ? status : 'Draft'
    }
  })

  const current = patients.find((patient) => patient.number === selected) || patients[0] || null
  const waitingPatients = patients.filter(
    (patient) => !patient.order && patient.number !== current?.number
  )

  function navigateTo(nextSection) {
    setSection(nextSection)
    setShowHistory(false)
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  function openPatient(patient) {
    if (!patient) return
    setSelected(patient.number)
    setShowHistory(false)

    if (typeof window === 'undefined') return
    window.requestAnimationFrame(() => {
      if (!card.current) return
      card.current.focus({ preventScroll: true })
      if (window.matchMedia('(max-width: 820px)').matches) {
        card.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    })
  }

  function updateConsultation(changes) {
    if (typeof setConsultations !== 'function') return
    setConsultations((previous = {}) => ({
      ...previous,
      [selected]: {
        ...(previous[selected] || {}),
        ...changes
      }
    }))
  }

  function confirmConsultation() {
    if (!current || typeof onSend !== 'function') return
    onSend(current)
  }

  function openNextPatient() {
    if (waitingPatients.length > 0) openPatient(waitingPatients[0])
  }

  return (
    <main className="reception-app dr-app" id="top">
      <Sidebar onSignOut={onSignOut} section={section} onNavigate={navigateTo} />

      <div className="rx-shell">
        <header className="rx-header">
          <h1>
            <span className="header-mark"><Icon name="doctor" size={21} /></span>
            Doctor workspace
          </h1>
          <div className="header-user">
            <span><Icon name="calendar" /> Saturday, {visitDate}</span>
            <i />
            <b>AS</b>
            <strong>{doctor}</strong>
            <button
              type="button"
              className="dr-mobile-signout"
              onClick={onSignOut}
              aria-label="Sign out"
            >
              <Icon name="signOut" />
            </button>
          </div>
        </header>

        <nav className="dr-mobile-nav" aria-label="Doctor workspace navigation">
          <button
            type="button"
            className={section === 'consultation' ? 'nav-item nav-item--active' : 'nav-item'}
            onClick={() => navigateTo('consultation')}
            aria-current={section === 'consultation' ? 'page' : undefined}
          >
            <Icon name="stethoscope" size={18} /> <span>Consultation</span>
          </button>
          <button
            type="button"
            className={section === 'vaccination' ? 'nav-item nav-item--active' : 'nav-item'}
            onClick={() => navigateTo('vaccination')}
            aria-current={section === 'vaccination' ? 'page' : undefined}
          >
            <Icon name="syringe" size={18} /> <span>Vaccination</span>
          </button>
        </nav>

        {section === 'vaccination' ? (
          <VaccinationOverview />
        ) : (
          <section className="rx-content" id="consultation">
            <div className="page-title">
              <h1>Consultation</h1>
              <p>Review the patient, record clinical details and prepare a prescription.</p>
            </div>

            <div className={showHistory ? 'dr-layout dr-with-history' : 'dr-layout'}>
              <PatientQueue
                patients={patients}
                selected={current?.number || selected}
                waiting={waitingPatients.length}
                onOpen={openPatient}
              />

              <section
                className="dr-panel dr-card"
                ref={card}
                tabIndex={-1}
                aria-label="Patient consultation"
              >
                {current ? (
                  <Consultation
                    key={current.number}
                    patient={current}
                    draft={consultations?.[current.number] || {}}
                    update={updateConsultation}
                    onConfirm={confirmConsultation}
                    onHistory={showHistory ? null : () => setShowHistory(true)}
                    next={waitingPatients[0] || null}
                    onNext={openNextPatient}
                  />
                ) : (
                  <div className="dr-empty-state">
                    <h2>No patient selected</h2>
                    <p>There are currently no patients in the consultation queue.</p>
                  </div>
                )}
              </section>

              {showHistory && current && (
                <PatientHistory
                  patient={current}
                  onClose={() => setShowHistory(false)}
                />
              )}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}
