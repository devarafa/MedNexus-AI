import { createContext, useContext, useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { auth } from '../services/auth.js';
import Locked from '../components/Locked.jsx';

const Ctx = createContext(null);

export function AuthProvider({ children }) {
  const [state, setState] = useState({ user: undefined, payment: '', openAccess: true }); // undefined = loading
  const refresh = () => auth.me().then(setState).catch(() => setState({ user: null, payment: '', openAccess: true }));
  useEffect(() => {
    refresh();
    window.addEventListener('focus', refresh); // picks up admin approval
    return () => window.removeEventListener('focus', refresh);
  }, []);
  const logout = () => auth.logout().finally(refresh);
  return <Ctx.Provider value={{ ...state, refresh, logout }}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);

// UI only. The server enforces the same rules.
export function Protected({ children, admin, premium }) {
  const { user, openAccess } = useAuth();
  const { pathname } = useLocation();
  if (user === undefined) return null;
  if (premium) {
    const allowed = openAccess || (user && (user.role === 'admin' || user.plan !== 'free'));
    return allowed ? children : <div className="wrap page narrow card pad"><Locked guest={!user} /></div>;
  }
  if (!user) return <Navigate to="/login" state={{ from: pathname }} replace />;
  if (admin && user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}
