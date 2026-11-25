import { useEffect, useState } from 'react';
import { apiClient, ApiError } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import type { DashboardSummary } from '../types/api';

export function DashboardPage() {
  const { user, roles, logout } = useAuth();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiClient
      .dashboardSummary()
      .then((data) => {
        if (active) {
          setSummary(data);
        }
      })
      .catch((err) => {
        if (!active) {
          return;
        }
        if (err instanceof ApiError && err.status === 401) {
          return;
        }
        setError(err instanceof ApiError ? err.message : 'Gagal memuat ringkasan dashboard.');
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="page-shell">
      <header className="topbar">
        <div>
          <h1>Durian Farm Dashboard</h1>
          <p className="muted">
            {user?.name} ({user?.email}) — Role: <strong>{roles.join(', ') || '-'}</strong>
          </p>
        </div>
        <button onClick={() => void logout()} className="btn-secondary">
          Keluar
        </button>
      </header>

      {error && <div className="error-box" role="alert">{error}</div>}

      <section className="card">
        <h2>Ringkasan Perkebunan (`/api/v1/dashboard/summary`)</h2>
        {loading ? (
          <p className="muted">Memuat data...</p>
        ) : (
          <div className="grid">
            <div className="stat"><span>Desa</span><strong>{summary?.totals?.villages ?? 0}</strong></div>
            <div className="stat"><span>Blok</span><strong>{summary?.totals?.blocks ?? 0}</strong></div>
            <div className="stat"><span>Kebun</span><strong>{summary?.totals?.gardens ?? 0}</strong></div>
            <div className="stat"><span>Pohon</span><strong>{summary?.totals?.trees ?? 0}</strong></div>
          </div>
        )}
      </section>
    </main>
  );
}
