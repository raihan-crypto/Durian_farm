import { useCallback, useEffect, useState } from 'react';
import { apiClient, ApiError } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { AdminLayout } from '../components/AdminLayout';
import { ModalDialog } from '../components/ModalDialog';
import { VillageCatalogModal } from '../components/VillageCatalogModal';
import { ROUTES } from '../router';
import type { PaginationMeta, VillageItem } from '../types/api';
import { formatNumberId } from '../utils/format';

interface VillagesPageProps {
  onNavigate: (path: string) => void;
}

export function VillagesPage({ onNavigate }: VillagesPageProps) {
  const { roles, permissions } = useAuth();
  const canManage = roles.includes('super_admin') || permissions.includes('territory.manage');

  const [items, setItems] = useState<VillageItem[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    current_page: 1,
    last_page: 1,
    per_page: 15,
    total: 0,
  });
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isForbidden, setIsForbidden] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Hierarchical catalog modal state
  const [showCatalogModal, setShowCatalogModal] = useState(false);
  const [editing, setEditing] = useState<VillageItem | null>(null);

  // Soft-delete modal state
  const [deletingItem, setDeletingItem] = useState<VillageItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const loadVillages = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      setIsForbidden(false);
      try {
        const res = await apiClient.villages(
          { search: debouncedSearch || undefined, page, per_page: 15 },
          signal,
        );
        if (!signal?.aborted) {
          setItems(res?.items ?? []);
          if (res?.pagination) {
            setPagination(res.pagination);
          }
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        if (err instanceof ApiError && err.status === 401) {
          return;
        }
        if (!signal?.aborted) {
          if (err instanceof ApiError && err.status === 403) {
            setIsForbidden(true);
            setError('Anda tidak memiliki izin untuk melihat daftar desa.');
          } else {
            setError(err instanceof ApiError ? err.message : 'Gagal memuat daftar desa.');
          }
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [debouncedSearch, page],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadVillages(controller.signal);
    return () => controller.abort();
  }, [loadVillages]);

  function openCreate() {
    setEditing(null);
    setShowCatalogModal(true);
  }

  function openEdit(item: VillageItem) {
    setEditing(item);
    setShowCatalogModal(true);
  }

  async function handleDelete() {
    if (!deletingItem) return;
    setDeleting(true);
    setError(null);
    try {
      await apiClient.deleteVillage(deletingItem.id);
      setFeedback('Data dipindahkan ke Data Terhapus.');
      setDeletingItem(null);
      void loadVillages();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal menghapus desa.');
      setDeletingItem(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <AdminLayout
      activePage="villages"
      breadcrumbTitle="Desa"
      onNavigate={onNavigate}
      topbarActions={
        canManage ? (
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            Tambah Desa
          </button>
        ) : undefined
      }
    >
      <section className="card">
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Daftar Desa</h1>
            <p className="text-body text-secondary">
              Total {formatNumberId(pagination.total)} desa terdaftar pada cakupan wilayah Anda.
            </p>
          </div>
          <div className="toolbar-controls">
            <label className="sr-only" htmlFor="village-search">
              Cari desa
            </label>
            <input
              id="village-search"
              type="search"
              className="field-input search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama desa, kecamatan, kabupaten…"
            />
          </div>
        </div>

        {feedback && (
          <div className="alert-box alert-box--info" role="status" style={{ marginTop: 16 }}>
            <span className="alert-icon" aria-hidden="true">
              ✓
            </span>
            <span>{feedback}</span>
          </div>
        )}

        {error && (
          <div
            className="alert-box alert-box--error"
            role="alert"
            style={{
              marginTop: 16,
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="alert-icon" aria-hidden="true">
                !
              </span>
              <span>{error}</span>
            </div>
            {!isForbidden && (
              <button
                type="button"
                className="btn btn-secondary btn-compact"
                onClick={() => void loadVillages()}
              >
                Coba lagi
              </button>
            )}
          </div>
        )}

        {loading ? (
          <p className="text-body text-secondary" style={{ marginTop: 20 }}>
            Memuat daftar desa…
          </p>
        ) : items.length === 0 ? (
          <div className="empty-state" style={{ marginTop: 20 }}>
            {debouncedSearch ? (
              <>
                <strong>Tidak ada desa yang cocok</strong>
                <p>Periksa kembali kata kunci pencarian nama desa atau kecamatan Anda.</p>
                <div style={{ marginTop: 12 }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setSearch('');
                      setDebouncedSearch('');
                      setPage(1);
                    }}
                  >
                    Hapus pencarian
                  </button>
                </div>
              </>
            ) : (
              <>
                <strong>Belum ada data untuk ditampilkan.</strong>
                <p>
                  Desa baru akan muncul saat ditambahkan dari katalog wilayah resmi atau saat Pemilik
                  Kebun mendaftar.
                </p>
              </>
            )}
          </div>
        ) : (
          <>
            <div
              className="table-wrap territory-desktop-table"
              tabIndex={0}
              role="region"
              aria-label="Daftar desa"
              style={{ marginTop: 20 }}
            >
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Nama Desa</th>
                    <th>Wilayah Administratif</th>
                    <th>Blok</th>
                    <th>Kebun</th>
                    <th>Pohon</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <button
                          type="button"
                          className="table-primary-link"
                          onClick={() => onNavigate(ROUTES.villageDetail(item.id))}
                        >
                          {item.name}
                        </button>
                        {item.village_code && (
                          <div className="text-sm text-secondary">Kode: {item.village_code}</div>
                        )}
                      </td>
                      <td>
                        {[
                          item.district ? `Kec. ${item.district}` : null,
                          item.regency,
                          item.province,
                        ]
                          .filter(Boolean)
                          .join(', ') || '—'}
                      </td>
                      <td>{formatNumberId(item.blocks_count)}</td>
                      <td>{formatNumberId(item.gardens_count)}</td>
                      <td>{formatNumberId(item.trees_count)}</td>
                      <td>
                        <div className="row-actions-split">
                          <button
                            type="button"
                            className="btn btn-secondary btn-compact"
                            onClick={() => onNavigate(ROUTES.villageDetail(item.id))}
                          >
                            Lihat detail
                          </button>
                          {canManage && (
                            <div className="row-actions-secondary">
                              <button
                                type="button"
                                className="btn btn-outline btn-compact"
                                aria-label={`Edit Desa ${item.name}`}
                                onClick={() => openEdit(item)}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="btn btn-danger-outline btn-compact"
                                aria-label={`Hapus Desa ${item.name}`}
                                onClick={() => setDeletingItem(item)}
                              >
                                Hapus
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="territory-mobile-list" style={{ marginTop: 16 }}>
              {items.map((item) => (
                <article key={item.id} className="garden-mobile-card">
                  <div className="garden-mobile-head">
                    <div>
                      <h2 className="garden-mobile-title">{item.name}</h2>
                      <p className="text-sm text-secondary">
                        {[
                          item.district ? `Kec. ${item.district}` : null,
                          item.regency,
                        ]
                          .filter(Boolean)
                          .join(', ') || 'Wilayah administratif belum lengkap'}
                      </p>
                    </div>
                    {item.village_code && (
                      <span className="status-badge">
                        <span>Kode {item.village_code}</span>
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-secondary">
                    {formatNumberId(item.blocks_count)} blok •{' '}
                    {formatNumberId(item.gardens_count)} kebun •{' '}
                    {formatNumberId(item.trees_count)} pohon
                  </p>
                  <div className="garden-mobile-actions">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => onNavigate(ROUTES.villageDetail(item.id))}
                    >
                      Lihat detail
                    </button>
                    {canManage && (
                      <>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          aria-label={`Edit Desa ${item.name}`}
                          onClick={() => openEdit(item)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-outline"
                          aria-label={`Hapus Desa ${item.name}`}
                          onClick={() => setDeletingItem(item)}
                        >
                          Hapus
                        </button>
                      </>
                    )}
                  </div>
                </article>
              ))}
            </div>

            {pagination.last_page > 1 && (
              <div className="pagination-bar">
                <span className="text-sm text-secondary">
                  Halaman {pagination.current_page} dari {pagination.last_page}
                </span>
                <div className="row-actions">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    disabled={pagination.current_page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Sebelumnya
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    disabled={pagination.current_page >= pagination.last_page}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Berikutnya
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      <VillageCatalogModal
        open={showCatalogModal}
        editing={editing}
        onClose={() => setShowCatalogModal(false)}
        onSaved={(_saved, msg) => {
          setFeedback(msg);
          void loadVillages();
        }}
      />

      <ModalDialog
        open={Boolean(deletingItem)}
        titleId="village-del-title"
        onClose={() => setDeletingItem(null)}
        busy={deleting}
      >
        <h2 id="village-del-title">Pindahkan Desa ke Data Terhapus?</h2>
        <p className="text-body text-secondary">
          Desa <strong>{deletingItem?.name}</strong> akan dipindahkan ke Data Terhapus. Data dapat
          dipulihkan oleh Super Admin sesuai kebijakan sistem.
        </p>
        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-secondary"
            autoFocus
            disabled={deleting}
            onClick={() => setDeletingItem(null)}
          >
            Batal
          </button>
          <button
            type="button"
            className="btn btn-danger"
            disabled={deleting}
            onClick={() => void handleDelete()}
          >
            {deleting ? 'Memindahkan…' : 'Hapus'}
          </button>
        </div>
      </ModalDialog>
    </AdminLayout>
  );
}
