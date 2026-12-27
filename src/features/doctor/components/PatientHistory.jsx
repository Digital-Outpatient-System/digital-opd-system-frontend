import { useEffect, useRef } from 'react'
import { Icon } from './Icon'

export function PatientHistory({ patient, onClose }) {
  const close = useRef(null)

  useEffect(() => {
    close.current.focus()
  }, [])

  return <aside className="dr-panel dr-history" aria-label="Patient history"
    onKeyDown={(event) => { if (event.key === 'Escape') onClose() }}>
    <div className="dr-row">
      <h2>Patient history</h2>
      <button ref={close} type="button" aria-label="Close patient history" onClick={onClose}>
        <Icon name="close" />
      </button>
    </div>
    <div className="dr-history-patient">
      <strong>{patient.name}</strong>
      <p>NIC {patient.nic}</p>
      <p>{patient.history.length} previous {patient.history.length === 1 ? 'visit' : 'visits'}</p>
    </div>
    {patient.history.map((visit) => <article key={visit.date}>
      <h3><Icon name="calendar" size={14} />{visit.date}</h3>
      <small>Diagnosis</small>
      <strong>{visit.diagnosis}</strong>
      <div>
        <small>Prescription</small>
        <strong>{visit.medicine}</strong>
        <p>{visit.directions}</p>
      </div>
    </article>)}
    <p className="dr-hint">Previous visits only. {patient.order ? 'Today’s consultation is complete.' : 'Today’s consultation is not yet confirmed.'}</p>
  </aside>
}
