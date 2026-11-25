import { AuthProvider, useAuth } from './auth/AuthContext';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';

function AppRouter() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <main className="auth-shell">
        <p className="muted">Memulihkan sesi...</p>
      </main>
    );
  }

  return user ? <DashboardPage /> : <LoginPage />;
}

export function App() {
  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  );
}
