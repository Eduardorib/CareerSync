import { Navigate, Route, Routes } from 'react-router'
import { BoardPage } from '@/pages/BoardPage'
import { Layout } from '@/pages/Layout'
import { LoginPage } from '@/pages/LoginPage'

function App() {
  return (
    <Routes>
      <Route path="/entrar" element={<LoginPage />} />
      <Route element={<Layout />}>
        <Route index element={<BoardPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
