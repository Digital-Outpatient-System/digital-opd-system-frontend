import { useState } from 'react'
import { LoginPage } from './features/auth/LoginPage'
import { ReceptionWorkspace } from './features/reception/ReceptionWorkspace'
import { PharmacistWorkspace } from './features/pharmacist/PharmacistWorkspace'

function App() {
  const [role, setRole] = useState(null)
  if (!role) return <LoginPage onSignIn={setRole} />
  if (role === 'pharmacist') return <PharmacistWorkspace onSignOut={() => setRole(null)} />
  return <ReceptionWorkspace onSignOut={() => setRole(null)} />
}

export default App
