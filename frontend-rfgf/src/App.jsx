import { Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout'
import HomePage from './pages/HomePage'
import ResultPage from './pages/ResultPage'
import ExcusePage from './pages/ExcusePage'
import ExcuseResultPage from './pages/ExcuseResultPage'
import HistoryPage from './pages/HistoryPage'
import LoginPage from './pages/LoginPage'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/"              element={<HomePage />} />
        <Route path="/result"        element={<ResultPage />} />
        <Route path="/excuse"        element={<ExcusePage />} />
        <Route path="/excuse/result" element={<ExcuseResultPage />} />
        <Route path="/history"       element={<HistoryPage />} />
        <Route path="/login"         element={<LoginPage />} />
      </Routes>
    </Layout>
  )
}
