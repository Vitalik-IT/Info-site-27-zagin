import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { setOnAuthExpired } from './api/client';
import ProtectedRoute from './components/common/ProtectedRoute';
import ToastContainer from './components/common/ToastContainer';
import AppLayout from './components/layout/AppLayout';
import SubdivisionsIndexPage from './pages/SubdivisionsIndexPage';
import LoginPage from './pages/LoginPage';
import ReportsPage from './pages/ReportsPage';
import PersonalPage from './pages/PersonalPage';
import LibraryPage from './pages/LibraryPage';
import AdminPage from './pages/AdminPage';
import SubdivisionDetailPage from './pages/SubdivisionDetailPage';
import ProfilePage from './pages/ProfilePage';
import PrikzSummaryPage from './pages/PrikzSummaryPage';

function AuthExpiredHandler() {
  const navigate = useNavigate();
  const logout = useAuthStore((s) => s.logout);

  useEffect(() => {
    setOnAuthExpired(() => {
      logout();
      navigate('/login');
    });
  }, [navigate, logout]);

  return null;
}

function App() {
  const checkAuth = useAuthStore((s) => s.checkAuth);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <BrowserRouter>
      <AuthExpiredHandler />
      <ToastContainer />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<SubdivisionsIndexPage />} />
          <Route path="subdivisions/:id" element={<SubdivisionDetailPage />} />
          <Route
            path="27prikz"
            element={
              <ProtectedRoute requiredRole={['Admin', 'Chief']}>
                <PrikzSummaryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="reports"
            element={
              <ProtectedRoute requiredRole={['Admin', 'Chief']}>
                <ReportsPage />
              </ProtectedRoute>
            }
          />
          <Route path="personal" element={<PersonalPage />} />
          <Route path="library" element={<LibraryPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route
            path="admin"
            element={
              <ProtectedRoute requiredRole={['Admin']}>
                <AdminPage />
              </ProtectedRoute>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
