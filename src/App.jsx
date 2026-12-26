import { useState } from 'react'
import { LoginPage } from './features/auth/LoginPage'
import { ReceptionWorkspace } from './features/reception/ReceptionWorkspace'
import { PharmacistWorkspace } from './features/pharmacist/PharmacistWorkspace'
import { DoctorWorkspace } from './features/doctor/DoctorWorkspace'
import { initialPrescriptions } from './features/pharmacist/data/prescriptions'
import { patients } from './features/reception/data/patients'
import { createPrescription, initialConsultations } from './features/doctor/data/consultations'

function App() {
  const [role, setRole] = useState(null)
  const [prescriptions, setPrescriptions] = useState(initialPrescriptions)
  const [consultations, setConsultations] = useState(initialConsultations)
  const signOut = () => setRole(null)

  function sendPrescription(patient) {
    if (prescriptions.some((order) => order.queueNumber === patient.number)) return
    const order = createPrescription(patient, consultations[patient.number])
    setPrescriptions([order, ...prescriptions])
  }

  if (!role) return <LoginPage onSignIn={setRole} />
  if (role === 'pharmacist') {
    return <PharmacistWorkspace onSignOut={signOut} prescriptions={prescriptions} setPrescriptions={setPrescriptions} />
  }
  if (role === 'doctor') {
    return <DoctorWorkspace onSignOut={signOut} prescriptions={prescriptions}
      consultations={consultations} setConsultations={setConsultations} onSend={sendPrescription} />
  }
  const registrations = patients.map(([number, name, nic, time, status]) => {
    const order = prescriptions.find((item) => item.queueNumber === number)
    if (order) status = order.status === 'Completed' ? 'Released' : 'Waiting for pharmacy'
    return [number, name, nic, time, status]
  })
  return <ReceptionWorkspace onSignOut={signOut} patients={registrations} />
}

export default App
