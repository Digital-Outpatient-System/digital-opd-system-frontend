import { useState } from 'react'
import { LoginPage } from './features/auth/LoginPage'
import { ReceptionWorkspace } from './features/reception/ReceptionWorkspace'
import { PharmacistWorkspace } from './features/pharmacist/PharmacistWorkspace'

function DoctorPreview({ onSignOut }) {
  return <main className="doctor-preview"><header><strong>Digital OPD</strong><button onClick={onSignOut}>Back to login</button></header><section><span>DOCTOR WORKSPACE</span><h1>Doctor dashboard is coming soon</h1><p>This temporary access button is ready for when the doctor dashboard is added.</p></section></main>
}
function App() {
  const [role, setRole] = useState(null)
  if (!role) return <LoginPage onSignIn={setRole} />
  if (role === 'pharmacist') return <PharmacistWorkspace onSignOut={() => setRole(null)} />
  if (role === 'doctor') return <DoctorPreview onSignOut={() => setRole(null)} />
  return <ReceptionWorkspace onSignOut={() => setRole(null)} />
}

export default App
