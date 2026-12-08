import { StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AgentPanel from '@agent-route';
import { AuthProvider } from './AuthContext';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <NavBar />
        <main>
          <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route path="/book" element={<ProtectedRoute><BookParcelPage /></ProtectedRoute>} />
            <Route path="/my-parcels" element={<ProtectedRoute><MyParcelsPage /></ProtectedRoute>} />
            <Route path="/agent" element={
              <ProtectedRoute role="agent">
                <Suspense fallback={<p className="notice" role="status">Loading agent tools…</p>}>
                  <AgentPanel />
                </Suspense>
              </ProtectedRoute>
            } />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);