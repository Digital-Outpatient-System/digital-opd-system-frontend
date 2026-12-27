import { useRef, useState } from 'react'
import { doctor, queue, visitDate } from './data/consultations'
import { Consultation } from './components/Consultation'
import { Icon } from './components/Icon'
import { PatientHistory } from './components/PatientHistory'
import '../../styles/doctor.css'

function Sidebar({ onSignOut }) {
  return <aside className="rx-sidebar">
    <a className="rx-brand" href="#top">
      <span className="rx-mark"><Icon name="cross" size={22} /></span><span>Digital OPD</span>
    </a>
    <nav aria-label="Doctor navigation">
      <p className="nav-label">Workspace</p>
      <a className="nav-item nav-item--active" href="#consultation" aria-current="page">
        <Icon name="stethoscope" size={18} /> Consultation
      </a>
    </nav>
    <div className="sidebar-footer">
      <p>Doctor access</p>
      <button onClick={onSignOut} aria-label="Sign out"><Icon name="signOut" /><span>Sign out</span></button>
    </div>
  </aside>
}

function PatientQueue({ patients, selected, waiting, onOpen }) {
  const [number, setNumber] = useState(selected)
  const [error, setError] = useState('')

  function openPatient(patient) {
    setError('')
    setNumber(patient.number)
    onOpen(patient)
  }

  function search(event) {
    event.preventDefault()
    const patient = patients.find((entry) => entry.number === number.trim().padStart(2, '0'))
    if (patient) openPatient(patient)
    else setError('Enter a number from today’s consultation queue.')
  }

  return <aside className="dr-panel dr-queue">
    <form onSubmit={search}>
      <label className="dr-field">
        Enter Daily Patient Number
        <input inputMode="numeric" value={number} aria-invalid={!!error}
          onChange={(event) => { setNumber(event.target.value); setError('') }} />
      </label>
      {error && <p className="field__error" role="alert">{error}</p>}
      <button className="dr-primary">Open Patient</button>
    </form>
    <h2>Today’s queue</h2>
    <p>17 October · {waiting === patients.length ? `${waiting} patients` : `${waiting} waiting`}</p>
    <div className="dr-queue-heading"><span>No.</span> Patient</div>
    {patients.map((patient) => {
      const active = patient.number === selected
      return <button key={patient.number} className="dr-queue-row" aria-pressed={active}
        onClick={() => openPatient(patient)}>
        <span>{patient.number}</span>
        <span>{patient.name}
          <small className={patient.order ? 'dr-done' : ''}>
            {patient.order ? `Complete · ${patient.status}` : active ? 'In consultation' : 'Waiting'}
          </small>
        </span>
      </button>
    })}
    <p className="dr-hint">Numbers reset daily. Search today’s number only.</p>
  </aside>
}

export function DoctorWorkspace({ onSignOut, prescriptions, consultations, setConsultations, onSend }) {
  const [selected, setSelected] = useState('07')
  const [showHistory, setShowHistory] = useState(false)
  const card = useRef(null)
  const patients = queue.map((patient) => {
    const order = prescriptions.find((item) => item.queueNumber === patient.number)
    const status = order?.status === 'Completed' ? 'Dispensed' : 'Waiting for Pharmacy'
    return { ...patient, order, status: order ? status : 'Draft' }
  })
  const current = patients.find((patient) => patient.number === selected)
  const waiting = patients.filter((patient) => !patient.order)

  function openPatient(patient) {
    setSelected(patient.number)
    setShowHistory(false)
    requestAnimationFrame(() => {
      card.current?.focus({ preventScroll: true })
      if (window.matchMedia('(max-width: 820px)').matches) card.current?.scrollIntoView()
      else window.scrollTo(0, 0)
    })
  }

  function updateConsultation(changes) {
    setConsultations((previous) => ({
      ...previous,
      [selected]: { ...previous[selected], ...changes },
    }))
  }

  function confirm() {
    onSend(current)
    openPatient(current)
  }

  return <main className="reception-app dr-app" id="top">
    <Sidebar onSignOut={onSignOut} />
    <div className="rx-shell">
      <header className="rx-header">
        <h1><span className="header-mark"><Icon name="doctor" size={21} /></span>Doctor workspace</h1>
        <div className="header-user">
          <span><Icon name="calendar" />Saturday, {visitDate}</span>
          <i /><b>AS</b><strong>{doctor}</strong>
          <button className="dr-mobile-signout" onClick={onSignOut} aria-label="Sign out"><Icon name="signOut" /></button>
        </div>
      </header>
      <section className="rx-content" id="consultation">
        <div className="page-title">
          <h1>Consultation</h1>
          <p>Review the patient, record clinical details and prepare a prescription.</p>
        </div>
        <div className={showHistory ? 'dr-layout dr-with-history' : 'dr-layout'}>
          <PatientQueue key={selected} patients={patients} selected={selected} waiting={waiting.length} onOpen={openPatient} />
          <section className="dr-panel dr-card" ref={card} tabIndex={-1} aria-label="Patient consultation">
            <Consultation key={selected} patient={current} draft={consultations[selected]}
              update={updateConsultation} onConfirm={confirm}
              onHistory={showHistory ? null : () => setShowHistory(true)}
              next={waiting[0]} onNext={() => openPatient(waiting[0])} />
          </section>
          {showHistory && <PatientHistory patient={current} onClose={() => openPatient(current)} />}
        </div>
      </section>
    </div>
  </main>
}
