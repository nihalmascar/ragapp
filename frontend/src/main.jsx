import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ToastProvider } from './components/Toast/ToastNotification.jsx'

import './index.css'
import App from './App.jsx'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import { SessionManager } from './components/sessionManager/SessionManager.jsx'

const user = localStorage.getItem('user');
const loginTime = localStorage.getItem('loginTime');

if (user && loginTime) {
  const now = Date.now();
  // if (now - Number(loginTime) > sessionTimeout) {
  //   localStorage.removeItem('user');
  //   localStorage.removeItem('loginTime');
  //   window.location.href = '/login';
  // }
}

// Always clear session on browser refresh
/*window.addEventListener('beforeunload', () => {
  localStorage.removeItem('user');
  localStorage.removeItem('loginTime');
});*/

// Protected Route - redirects to login if not authenticated
function ProtectedRoute({ children }) {
  const user = localStorage.getItem('user');
  return user ? children : <Navigate to="/login" replace />;
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ToastProvider>
        <BrowserRouter>
          <SessionManager />
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            
            {/* Protected routes */}
            <Route 
              path="/app" 
              element={
                <ProtectedRoute>
                  <App />
                </ProtectedRoute>
              } 
            />
            {/* ALWAYS redirect to login on any other route */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
      </BrowserRouter>
    </ToastProvider>
  </StrictMode>,
)