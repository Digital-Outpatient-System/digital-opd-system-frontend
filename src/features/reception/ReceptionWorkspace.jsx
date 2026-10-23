import { ReceptionSidebar } from './components/ReceptionSidebar'
import { StatCard } from './components/StatCard'
import { RegistrationPanel } from './components/RegistrationPanel'
import { PatientTable } from './components/PatientTable'

export function ReceptionWorkspace({ onSignOut }) {
  return <main className="reception-app" id="top"><ReceptionSidebar onSignOut={onSignOut} /><div className="rx-shell"><header className="rx-header"><h1><span className="header-mark" aria-hidden="true">+</span>Reception workspace</h1><div className="header-user"><span>▦ &nbsp; Saturday, 17 October 2026</span><i></i><b>SS</b><strong>Sanduni Silva</strong></div></header><section className="rx-content"><div className="page-title"><h1>Patient registration</h1><p>Find a patient, confirm their details and issue today’s queue number.</p></div><div className="stats"><StatCard label="Registered today" value="07" detail="17 October 2026" /><StatCard label="Waiting for doctor" value="03" detail="Ready for consultation" /><StatCard label="Waiting for pharmacy" value="02" detail="Prescriptions awaiting dispensing" /></div><RegistrationPanel /><PatientTable /></section></div></main>
}
