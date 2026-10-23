import { useState } from 'react'
import { LoginPage } from './features/auth/LoginPage'
import { ReceptionWorkspace } from './features/reception/ReceptionWorkspace'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(true)
  return isAuthenticated ? <ReceptionWorkspace onSignOut={() => setIsAuthenticated(false)} /> : <LoginPage onSignIn={() => setIsAuthenticated(true)} />
}

export default App
