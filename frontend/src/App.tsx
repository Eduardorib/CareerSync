import { Navigate, Route, Routes } from 'react-router'
import { ApplicationDialog } from '@/pages/ApplicationDialog'
import { BoardPage } from '@/pages/BoardPage'
import { Layout } from '@/pages/Layout'
import { LoginPage } from '@/pages/LoginPage'

function App() {
  return (
    <Routes>
      <Route path="/entrar" element={<LoginPage />} />
      <Route element={<Layout />}>
        <Route path="/" element={<BoardPage />}>
          <Route path="candidaturas/:id" element={<ApplicationDialog />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
