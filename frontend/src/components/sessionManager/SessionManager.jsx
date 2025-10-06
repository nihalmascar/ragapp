// SessionManager.jsx
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const SESSION_TIMEOUT = 10 * 60 * 1000; // 10 minute

export function SessionManager() {
  const navigate = useNavigate();

  useEffect(() => {
    const checkSession = () => {
      const user = localStorage.getItem('user');
      const loginTime = localStorage.getItem('loginTime');

      if (user && loginTime) {
        const now = Date.now();
        if (now - Number(loginTime) > SESSION_TIMEOUT) {
          // Session expired
          localStorage.removeItem('user');
          localStorage.removeItem('loginTime');
          navigate('/login', { replace: true });
        }
      }
    };

    // Check immediately
    checkSession();

    // Check every 10 seconds
    const interval = setInterval(checkSession, 10000);

    return () => clearInterval(interval);
  }, [navigate]);

  return null; // This component doesn't render anything
}