import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { AppSessionContext } from '../lib/appSession';
import { AppRouteFallback } from './AppRouteFallback';

// Pantallas que se ven sin sesión dentro del modo app (el recap no pide cuenta, igual que en la web)
const PUBLIC_PATHS = new Set(['/login', '/auth/action', '/privacidad', '/recap', '/momentos', '/guadalajara/eventos']);
// Los clubes (/guadalajara/clubes/cine…) también: su link se comparte en videos.
const esPublica = (pathname: string) => PUBLIC_PATHS.has(pathname) || pathname.startsWith('/guadalajara/clubes/');

// Modo app: hay que iniciar sesión para usar Bruuk. En el navegador la web sigue abierta.
export default function AppAuthGate({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <Gate>{children}</Gate>
    </AuthProvider>
  );
}

function Gate({ children }: { children: ReactNode }) {
  const { user, loading, signOut } = useAuth();
  const { pathname, search } = useLocation();

  if (!esPublica(pathname)) {
    if (loading) return <AppRouteFallback />;
    if (!user) return <Navigate to={`/login?next=${encodeURIComponent(pathname + search)}`} replace />;
  }

  return (
    <AppSessionContext.Provider value={user ? { email: user.email, signOut } : null}>
      {children}
    </AppSessionContext.Provider>
  );
}
