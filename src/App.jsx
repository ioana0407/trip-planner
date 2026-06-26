import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import WelcomePage from './pages/WelcomePage'
import HomePage from './pages/HomePage'
import ProfilePage from './pages/ProfilePage'
import PublicProfilePage from './pages/PublicProfilePage'
import TripPage from './pages/TripPage'
import TripExpensesPage from './pages/TripExpensesPage'
import PersonalExpensesPage from './pages/PersonalExpensesPage'
import TripActivitiesPage from './pages/TripActivitiesPage'
import TripDocumentsPage from './pages/TripDocumentsPage'
import TripPhotosPage from './pages/TripPhotosPage'
import MyDocumentsPage from './pages/MyDocumentsPage'
import MyPhotosPage from './pages/MyPhotosPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<WelcomePage />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/profile/:id" element={<PublicProfilePage />} />
        <Route path="/trip/:id" element={<TripPage />} />
        <Route path="/trip/:id/expenses" element={<TripExpensesPage />} />
        <Route path="/expenses" element={<PersonalExpensesPage />} />
        <Route path="/trip/:id/activities" element={<TripActivitiesPage />} />
        <Route path="/trip/:id/documents" element={<TripDocumentsPage />} />
        <Route path="/trip/:id/photos" element={<TripPhotosPage />} />
        <Route path="/documents" element={<MyDocumentsPage />} />
        <Route path="/photos" element={<MyPhotosPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  )
}

export default App