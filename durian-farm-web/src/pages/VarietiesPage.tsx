import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { apiClient, ApiError } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { AdminLayout } from '../components/AdminLayout';
import type { DurianVarietyItem } from '../types/api';
import { formatNumberId } from '../utils/format';

interface VarietiesPageProps {
  onNavigate: (path: string) => void;
}

export function VarietiesPage({ onNavigate }: VarietiesPageProps) {
  const { roles, permissions } = useAuth();
  const canManage = roles.includes('super_admin') || permissions.includes('varieties.manage');

  const [items, setItems] = useState<DurianVarietyItem[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<DurianVarietyItem | null>(null);
  const [name, setName] = useState('');
  const [origin, setOrigin] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const loadVarieties = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      try {
        const res = await apiClient.varieties({ search: search.trim() || undefined, per_page: 50 }, signal);
        if (!signal?.aborted) setItems(res?.items ?? []);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (!signal?.aborted) setError(err instanceof ApiError ? err.message : 'Gagal memuat varietas.');
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [search],
  );

  useEffect(() => {
    const controller = new AbortController();
    const t = setTimeout(() => void loadVarieties(controller.signal), 200);
    return () => {
      clearTimeout(t);
      controller.abort();
    };
  }, [loadVarieties]);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        origin: origin.trim() || undefined,
        description: description.trim() || undefined,
      };
      if (editing) {
        await apiClient.updateVariety(editing.id, payload);
        setFeedback(`Varietas "${payload.name}" diperbarui.`);
      } else {
        await apiClient.createVariety(payload);
        setFeedback(`Varietas "${payload.name}" ditambahkan.`);
      }
      setShowForm(false);
      void loadVarieties();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal menyimpan varietas.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminLayout
      activePage="varieties"
      breadcrumbTitle="Varietas Durian"
      onNavigate={onNavigate}
      topbarActions={
        canManage ? (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setEditing(null);
              setName('');
              setOrigin('');
              setDescription('');
              setShowForm(true);
            }}
          >
            Tambah varietas
          </button>
        ) : undefined
      }
    >
      <section className="card">
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Katalog Varietas Durian</h1>
            <p className="text-body text-secondary">
              {formatNumberId(items.length)} varietas durian terdaftar.
            </p>
          </div>
          <input
            type="search"
            aria-label="Cari varietas"
            className="field-input search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama varietas…"
          />
        </div>

        {feedback && (
          <div className="alert-box alert-box--info" role="status" style={{ marginTop: 16 }}>
            <span className="alert-icon" aria-hidden="true">✓</span>
            <span>{feedback}</span>
          </div>
        )}
        {error && (
          <div className="alert-box alert-box--error" role="alert" style={{ marginTop: 16 }}>
            <span className="alert-icon" aria-hidden="true">!</span>
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <p className="text-body text-secondary" style={{ marginTop: 20 }}>Memuat katalog varietas…</p>
        ) : items.length === 0 ? (
          <div className="empty-state" style={{ marginTop: 20 }}>
            <strong>Belum ada data varietas</strong>
            <p>Tambahkan varietas durian agar dapat dipilih saat mendaftarkan pohon.</p>
          </div>
        ) : (
          <div className="table-wrap" style={{ marginTop: 20 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nama Varietas</th>
                  <th>Asal</th>
                  <th>Deskripsi</th>
                  {canManage && <th>Aksi</th>}
                </tr>
              </thead>
              <tbody>
                {items.map((v) => (
                  <tr key={v.id}>
                    <td><strong>{v.name}</strong></td>
                    <td>{v.origin || 'Belum tersedia'}</td>
                    <td>{v.description || '-'}</td>
                    {canManage && (
                      <td>
                        <button
                          type="button"
                          className="btn btn-secondary btn-compact"
                          onClick={() => {
                            setEditing(v);
                            setName(v.name);
                            setOrigin(v.origin ?? '');
                            setDescription(v.description ?? '');
                            setShowForm(true);
                          }}
                        >
                          Ubah
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showForm && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="var-title">
          <div className="modal-card modal-card--wide">
            <h2 id="var-title">{editing ? 'Ubah Varietas' : 'Tambah Varietas'}</h2>
            <form onSubmit={handleSave} className="auth-form">
              <div className="field">
                <label htmlFor="v-name" className="field-label">Nama Varietas</label>
                <input id="v-name" type="text" className="field-input" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="field">
                <label htmlFor="v-origin" className="field-label">Asal Daerah (Opsional)</label>
                <input id="v-origin" type="text" className="field-input" value={origin} onChange={(e) => setOrigin(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="v-desc" className="field-label">Deskripsi (Opsional)</label>
                <input id="v-desc" type="text" className="field-input" value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" disabled={saving} onClick={() => setShowForm(false)}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Menyimpan…' : 'Simpan'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
