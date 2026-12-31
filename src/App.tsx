import { useEffect, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { initAuth, onAuthChange } from './lib/auth'
import Studio, {PublicSite} from './pages/Studio'
import LoginPage, { ResetPasswordPage } from './pages/LoginPage'

function App() {
  // Espera o initAuth resolver a sessão antes de decidir as rotas:
  // null = resolvendo (nada renderiza — sem piscar a tela de login no preview).
  const [configured, setConfigured] = useState<boolean | null>(null)

  useEffect(() => {
    let active = true
    let unsubscribeAuth: (() => void) | undefined

    initAuth()
      .then((authenticated) => {
        if (!active) return
        setConfigured(authenticated)
        unsubscribeAuth = onAuthChange((logged) => {
          if (active) setConfigured(logged)
        })
      })
      .catch(() => {
        if (active) setConfigured(false)
      })

    return () => {
      active = false
      unsubscribeAuth?.()
    }
  }, [])

  if (configured === null) return null

  return (
    <Routes>
      <Route path="/previa/:hash" element={<PublicSite/>}/><Route path="/site/:hash" element={<PublicSite/>}/>
      <Route
        path="/"
        element={
          configured
            ? <Studio/>
            : <Navigate to="/login" replace />
        }
      />
      <Route path="/login" element={<LoginPage onLogin={() => setConfigured(true)} />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
