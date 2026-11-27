import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { apiClient, ApiError } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { AdminLayout } from '../components/AdminLayout';
import { ModalDialog } from '../components/ModalDialog';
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

  const [viewing, setViewing] = useState<DurianVarietyItem | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<DurianVarietyItem | null>(null);
  const [name, setName] = useState('');
  const [origin, setOrigin] = useState('');
  const [characteristics, setCharacteristics] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadVarieties = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      try {
        const res = await apiClient.varieties(
          { search: search.trim() || undefined, per_page: 50 },
          signal,
        );
        if (!signal?.aborted) setItems(res?.items ?? []);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (!signal?.aborted) {
          setError(err instanceof ApiError ? err.message : 'Gagal memuat varietas.');
        }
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

  function openCreate() {
    setEditing(null);
    setName('');
    setOrigin('');
    setCharacteristics('');
    setDescription('');
    setFormError(null);
    setShowForm(true);
  }

  function openEdit(item: DurianVarietyItem) {
    setEditing(item);
    setName(item.name);
    setOrigin(item.origin ?? '');
    setCharacteristics(item.characteristics ?? '');
    setDescription(item.description ?? '');
    setFormError(null);
    setShowForm(true);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Nama varietas wajib diisi.');
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      // FR-NAV-06 & Design Spec §5: variety code is never created or edited client-side
      const payload = {
        name: name.trim(),
        origin: origin.trim() || undefined,
        characteristics: characteristics.trim() || undefined,
        description: description.trim() || undefined,
      };
      if (editing) {
        await apiClient.updateVariety(editing.id, payload);
        setFeedback(`Varietas "${payload.name}" berhasil diperbarui.`);
      } else {
        await apiClient.createVariety(payload);
        setFeedback(`Varietas "${payload.name}" berhasil ditambahkan.`);
      }
      setShowForm(false);
      void loadVarieties();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Gagal menyimpan varietas.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminLayout
      activePage="varieties"
      breadcrumbTitle="Varietas Durian"
      onNavigate={onNavigate}
    >
      <section className="card">
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Varietas Durian</h1>
            <p className="text-body text-secondary">
              {formatNumberId(items.length)} varietas durian terdaftar beserta kode varietasnya.
            </p>
          </div>
          <div className="page-header-actions">
            <input
              type="search"
              aria-label="Cari varietas atau kode"
              className="field-input search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama atau kode varietas…"
            />
            {canManage && (
              <button type="button" className="btn btn-primary" onClick={openCreate}>
                Tambah Varietas
              </button>
            )}
          </div>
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
          <p className="text-body text-secondary" style={{ marginTop: 20 }}>
            Memuat katalog varietas…
          </p>
        ) : items.length === 0 ? (
          <div className="empty-state" style={{ marginTop: 20 }}>
            <strong>Belum ada data varietas untuk ditampilkan.</strong>
            <p>Tambahkan varietas durian agar dapat dipilih saat mendaftarkan pohon.</p>
          </div>
        ) : (
          <>
            {/* Desktop Table: Kolom Kode dan Nama Varietas sesuai Design Spec §5 */}
            <div
              className="table-wrap territory-desktop-table"
              tabIndex={0}
              role="region"
              aria-label="Daftar varietas durian"
              style={{ marginTop: 20 }}
            >
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Kode</th>
                    <th scope="col">Nama Varietas</th>
                    <th scope="col">Asal</th>
                    <th scope="col">Pohon</th>
                    <th scope="col">Deskripsi</th>
                    <th scope="col">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((v) => (
                    <tr key={v.id}>
                      <td>
                        {v.code ? (
                          <span className="inline-code">{v.code}</span>
                        ) : (
                          <span className="text-sm text-secondary">Kode belum tersedia</span>
                        )}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="table-primary-link"
                          onClick={() => setViewing(v)}
                        >
                          {v.name}
                        </button>
                      </td>
                      <td>{v.origin || 'Belum tersedia'}</td>
                      <td>{formatNumberId(v.trees_count ?? 0)} pohon</td>
                      <td>{v.description || '—'}</td>
                      <td>
                        <div className="row-actions-split">
                          <button
                            type="button"
                            className="btn btn-secondary btn-compact"
                            onClick={() => setViewing(v)}
                          >
                            Lihat detail
                          </button>
                          {canManage && (
                            <button
                              type="button"
                              className="btn btn-outline btn-compact"
                              aria-label={`Edit Varietas ${v.name}`}
                              onClick={() => openEdit(v)}
                            >
                              Edit
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards: Kode terbaca jelas tepat di bawah nama varietas */}
            <div className="territory-mobile-list" style={{ marginTop: 16 }}>
              {items.map((v) => (
                <article key={v.id} className="garden-mobile-card">
                  <div className="garden-mobile-head">
                    <div>
                      <h2 className="garden-mobile-title">{v.name}</h2>
                      <p className="text-body" style={{ marginTop: 4 }}>
                        {v.code ? (
                          <>
                            Kode Varietas: <strong className="inline-code">{v.code}</strong>
                          </>
                        ) : (
                          <span className="text-secondary">Kode belum tersedia</span>
                        )}
                      </p>
                    </div>
                    <span className="status-badge status-badge--info">
                      <span>{formatNumberId(v.trees_count ?? 0)} pohon</span>
                    </span>
                  </div>
                  <p className="text-sm text-secondary">
                    Asal: {v.origin || 'Belum tersedia'}
                  </p>
                  <div className="garden-mobile-actions">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => setViewing(v)}
                    >
                      Lihat detail
                    </button>
                    {canManage && (
                      <button
                        type="button"
                        className="btn btn-secondary"
                        aria-label={`Edit Varietas ${v.name}`}
                        onClick={() => openEdit(v)}
                      >
                        Edit
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Detail Varietas Modal: Kode ditampilkan jelas dekat Nama Varietas */}
      <ModalDialog
        open={Boolean(viewing)}
        titleId="variety-detail-title"
        onClose={() => setViewing(null)}
        wide
      >
        <div className="page-header-row">
          <div>
            <h2 id="variety-detail-title">{viewing?.name}</h2>
            <p className="text-body" style={{ marginTop: 6 }}>
              Kode Varietas:{' '}
              {viewing?.code ? (
                <strong className="inline-code">{viewing.code}</strong>
              ) : (
                <span className="text-secondary">Kode belum tersedia</span>
              )}
            </p>
          </div>
          {canManage && viewing && (
            <button
              type="button"
              className="btn btn-secondary btn-compact"
              onClick={() => {
                const current = viewing;
                setViewing(null);
                openEdit(current);
              }}
            >
              Edit
            </button>
          )}
        </div>

        <div className="meta-grid">
          <div className="meta-tile">
            <span className="meta-tile-label">Asal Daerah</span>
            <span className="meta-tile-value">{viewing?.origin || 'Belum tersedia'}</span>
          </div>
          <div className="meta-tile">
            <span className="meta-tile-label">Pohon Terdaftar</span>
            <span className="meta-tile-value">
              {formatNumberId(viewing?.trees_count ?? 0)} pohon
            </span>
          </div>
        </div>

        {(viewing?.characteristics || viewing?.description) && (
          <div className="card-raised" style={{ display: 'grid', gap: 8 }}>
            {viewing.characteristics && (
              <p className="text-sm">
                <strong>Karakteristik:</strong> {viewing.characteristics}
              </p>
            )}
            {viewing.description && (
              <p className="text-sm text-secondary">
                <strong>Deskripsi:</strong> {viewing.description}
              </p>
            )}
          </div>
        )}

        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={() => setViewing(null)}>
            Tutup
          </button>
        </div>
      </ModalDialog>

      <ModalDialog
        open={showForm}
        titleId="var-title"
        onClose={() => setShowForm(false)}
        busy={saving}
        wide
      >
        <h2 id="var-title">{editing ? 'Edit Varietas Durian' : 'Tambah Varietas Durian'}</h2>
        {formError && (
          <div className="alert-box alert-box--error" role="alert">
            <span className="alert-icon" aria-hidden="true">!</span>
            <span>{formError}</span>
          </div>
        )}
        <form onSubmit={handleSave} className="auth-form">
          {editing && (
            <div className="card-raised">
              <p className="text-sm">
                <strong>Kode Varietas (Read-only):</strong>{' '}
                {editing.code ? (
                  <span className="inline-code">{editing.code}</span>
                ) : (
                  <span className="text-secondary">Kode belum tersedia</span>
                )}
              </p>
            </div>
          )}
          <div className="field">
            <div className="field-label-row">
              <label htmlFor="v-name" className="field-label">
                Nama Varietas
              </label>
              <span className="field-required">Wajib</span>
            </div>
            <input
              id="v-name"
              type="text"
              className="field-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="v-origin" className="field-label">
              Asal Daerah (Opsional)
            </label>
            <input
              id="v-origin"
              type="text"
              className="field-input"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="v-char" className="field-label">
              Karakteristik Buah (Opsional)
            </label>
            <input
              id="v-char"
              type="text"
              className="field-input"
              value={characteristics}
              onChange={(e) => setCharacteristics(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="v-desc" className="field-label">
              Deskripsi (Opsional)
            </label>
            <input
              id="v-desc"
              type="text"
              className="field-input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={saving}
              onClick={() => setShowForm(false)}
            >
              Batal
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Menyimpan…' : 'Simpan'}
            </button>
          </div>
        </form>
      </ModalDialog>
    </AdminLayout>
  );
}
