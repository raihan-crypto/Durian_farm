import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { apiClient, ApiError } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { AddGardenWizardModal } from '../components/AddGardenWizardModal';
import { AdminLayout } from '../components/AdminLayout';
import { ModalDialog } from '../components/ModalDialog';
import { parseCoordinatePair } from '../components/TerritoryLocationCard';
import { ROUTES } from '../router';
import type { BlockItem, GardenItem, PaginationMeta, VillageItem } from '../types/api';
import { formatDecimalId, formatNumberId } from '../utils/format';

interface GardensPageProps {
  onNavigate: (path: string) => void;
}

export function GardensPage({ onNavigate }: GardensPageProps) {
  const { roles, permissions } = useAuth();
  const isOwnerRole =
    (roles.includes('petani') || roles.includes('owner')) &&
    !roles.includes('super_admin') &&
    !roles.includes('admin');
  const canManage =
    roles.includes('super_admin') ||
    permissions.includes('gardens.manage') ||
    permissions.includes('territory.manage');

  const editNameRef = useRef<HTMLInputElement>(null);

  const [items, setItems] = useState<GardenItem[]>([]);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [villages, setVillages] = useState<VillageItem[]>([]);
  const [blocks, setBlocks] = useState<BlockItem[]>([]);
  const [territoryLoadError, setTerritoryLoadError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<PaginationMeta>({
    current_page: 1,
    last_page: 1,
    per_page: 15,
    total: 0,
  });

  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [filterVillageId, setFilterVillageId] = useState('');
  const [filterBlockId, setFilterBlockId] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isForbidden, setIsForbidden] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Reusable 2-step Create Garden modal
  const [showCreateWizard, setShowCreateWizard] = useState(false);

  // Edit modal (hierarchical Desa -> Blok -> Kebun)
  const [editing, setEditing] = useState<GardenItem | null>(null);
  const [editVillageId, setEditVillageId] = useState('');
  const [blockId, setBlockId] = useState('');
  const [editResetNotice, setEditResetNotice] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [areaHectares, setAreaHectares] = useState('');
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Soft-delete confirmation
  const [deletingItem, setDeletingItem] = useState<GardenItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAppliedSearch(search.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const loadTerritoryOptions = useCallback(async (signal?: AbortSignal) => {
    setTerritoryLoadError(null);
    try {
      const [vRes, bRes] = await Promise.all([
        apiClient.villages({ per_page: 100 }, signal),
        apiClient.blocks({ per_page: 100 }, signal),
      ]);
      if (!signal?.aborted) {
        setVillages(vRes?.items ?? []);
        setBlocks(bRes?.items ?? []);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      if (!signal?.aborted) {
        setTerritoryLoadError('Daftar wilayah belum dapat dimuat. Coba lagi.');
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadTerritoryOptions(controller.signal);
    return () => controller.abort();
  }, [loadTerritoryOptions]);

  const visibleFilterBlocks = filterVillageId
    ? blocks.filter((b) => b.village_id === filterVillageId)
    : blocks;

  const editBlocksForVillage = useMemo(
    () => (editVillageId ? blocks.filter((b) => b.village_id === editVillageId) : []),
    [blocks, editVillageId],
  );

  const activeFilterCount = (filterVillageId ? 1 : 0) + (filterBlockId ? 1 : 0);
  const hasSearchOrFilter = Boolean(appliedSearch || filterVillageId || filterBlockId);

  const loadGardens = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      setIsForbidden(false);
      try {
        const res = await apiClient.gardens(
          {
            search: appliedSearch || undefined,
            village_id: filterVillageId || undefined,
            block_id: filterBlockId || undefined,
            page,
            per_page: 15,
          },
          signal,
        );
        if (!signal?.aborted) {
          setItems(res?.items ?? []);
          if (res?.pagination) {
            setPagination(res.pagination);
          }
          setHasLoadedOnce(true);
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
            setError('Anda tidak memiliki izin untuk melihat daftar kebun.');
          } else {
            setError(err instanceof ApiError ? err.message : 'Gagal memuat daftar kebun.');
          }
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [appliedSearch, filterVillageId, filterBlockId, page],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadGardens(controller.signal);
    return () => controller.abort();
  }, [loadGardens]);

  function handleSearchSubmit(e: FormEvent) {
    e.preventDefault();
    setAppliedSearch(search.trim());
    setPage(1);
  }

  function clearSearchAndFilters() {
    setSearch('');
    setAppliedSearch('');
    setFilterVillageId('');
    setFilterBlockId('');
    setPage(1);
  }

  function openEdit(item: GardenItem) {
    const parentVillageId =
      item.block?.village_id ??
      item.block?.village?.id ??
      blocks.find((b) => b.id === item.block_id)?.village_id ??
      '';
    setEditing(item);
    setEditVillageId(parentVillageId);
    setBlockId(item.block_id);
    setEditResetNotice(null);
    setName(item.name);
    setAreaHectares(item.area_hectares != null ? String(item.area_hectares) : '');
    setAddress(item.address ?? '');
    setLatitude(item.latitude != null ? String(item.latitude) : '');
    setLongitude(item.longitude != null ? String(item.longitude) : '');
    setDescription(item.description ?? '');
    setFormError(null);
    setTimeout(() => editNameRef.current?.focus(), 0);
  }

  async function handleSaveEdit(e: FormEvent) {
    e.preventDefault();
    if (!editing) {
      return;
    }
    if (!editVillageId) {
      setFormError('Pilih desa terlebih dahulu.');
      return;
    }
    if (!blockId) {
      setFormError('Pilih blok pada desa tersebut terlebih dahulu.');
      return;
    }
    if (!name.trim()) {
      setFormError('Nama kebun wajib diisi.');
      editNameRef.current?.focus();
      return;
    }

    const hasLat = latitude.trim().length > 0;
    const hasLng = longitude.trim().length > 0;
    let parsedCoords: { lat: number; lng: number } | null = null;
    if (hasLat || hasLng) {
      if (!hasLat || !hasLng) {
        setFormError('Isi Latitude dan Longitude secara berpasangan, atau kosongkan keduanya.');
        return;
      }
      parsedCoords = parseCoordinatePair(latitude, longitude);
      if (!parsedCoords) {
        setFormError('Koordinat tidak valid. Latitude harus -90..90 dan Longitude -180..180.');
        return;
      }
    }

    setSaving(true);
    setFormError(null);
    try {
      const payload = {
        block_id: blockId,
        name: name.trim(),
        area_hectares: areaHectares.trim() ? Number(areaHectares) : null,
        address: address.trim() || undefined,
        latitude: parsedCoords ? parsedCoords.lat : null,
        longitude: parsedCoords ? parsedCoords.lng : null,
        description: description.trim() || undefined,
      };
      await apiClient.updateGarden(editing.id, payload);
      setFeedback(`Kebun "${payload.name}" berhasil diperbarui.`);
      setEditing(null);
      void loadGardens();
    } catch (err) {
      setFormError(
        err instanceof ApiError
          ? `Perubahan belum tersimpan. ${err.message}`
          : 'Perubahan belum tersimpan karena kendala koneksi. Silakan coba lagi.',
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deletingItem) return;
    setDeleting(true);
    setError(null);
    try {
      await apiClient.deleteGarden(deletingItem.id);
      setFeedback('Data dipindahkan ke Data Terhapus.');
      setDeletingItem(null);
      void loadGardens();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Gagal menghapus kebun. Periksa kembali apakah masih ada pohon terdaftar di kebun ini.',
      );
      setDeletingItem(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <AdminLayout
      activePage="gardens"
      breadcrumbTitle="Kebun"
      onNavigate={onNavigate}
      topbarActions={
        canManage ? (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setShowCreateWizard(true)}
          >
            Tambah kebun
          </button>
        ) : undefined
      }
    >
      <section className="card">
        <div className="page-header-row">
          <div>
            <h1 className="page-title">{isOwnerRole ? 'Kebun Saya' : 'Daftar Kebun Durian'}</h1>
            <p className="text-body text-secondary">
              {loading && hasLoadedOnce
                ? 'Memperbarui daftar kebun…'
                : `Total ${formatNumberId(pagination.total)} kebun pada cakupan wilayah Anda.`}
            </p>
          </div>

          <div className="gardens-search-bar">
            <form onSubmit={handleSearchSubmit} className="search-form" role="search">
              <label htmlFor="gardens-search-input" className="sr-only">
                Cari kebun
              </label>
              <input
                id="gardens-search-input"
                type="search"
                className="field-input search-input"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Nama kebun atau lokasi"
              />
              {search && (
                <button
                  type="button"
                  className="btn btn-secondary btn-compact"
                  onClick={() => {
                    setSearch('');
                    setAppliedSearch('');
                    setPage(1);
                  }}
                >
                  Bersihkan
                </button>
              )}
            </form>

            <button
              type="button"
              className="btn btn-secondary"
              aria-expanded={showFilters}
              onClick={() => setShowFilters((prev) => !prev)}
            >
              Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="filter-panel" aria-label="Filter daftar kebun">
            <div className="field">
              <label htmlFor="filter-village" className="field-label">
                Desa
              </label>
              <select
                id="filter-village"
                className="field-input"
                value={filterVillageId}
                onChange={(e) => {
                  setFilterVillageId(e.target.value);
                  setFilterBlockId('');
                  setPage(1);
                }}
              >
                <option value="">Semua Desa</option>
                {villages.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="filter-block" className="field-label">
                Blok
              </label>
              <select
                id="filter-block"
                className="field-input"
                value={filterBlockId}
                onChange={(e) => {
                  setFilterBlockId(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">Semua Blok</option>
                {visibleFilterBlocks.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            {activeFilterCount > 0 && (
              <button
                type="button"
                className="btn btn-outline btn-compact"
                onClick={() => {
                  setFilterVillageId('');
                  setFilterBlockId('');
                  setPage(1);
                }}
              >
                Reset filter
              </button>
            )}
          </div>
        )}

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
                onClick={() => void loadGardens()}
              >
                Coba lagi
              </button>
            )}
          </div>
        )}

        {!hasLoadedOnce && loading ? (
          <p className="text-body text-secondary" style={{ marginTop: 20 }}>
            Memuat daftar kebun…
          </p>
        ) : items.length === 0 ? (
          <div className="empty-state" style={{ marginTop: 20 }}>
            {hasSearchOrFilter ? (
              <>
                <strong>Tidak ada kebun yang cocok</strong>
                <p>Coba ubah kata kunci pencarian atau hapus filter lokasi yang sedang aktif.</p>
                <div style={{ marginTop: 12 }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={clearSearchAndFilters}
                  >
                    Hapus pencarian &amp; filter
                  </button>
                </div>
              </>
            ) : (
              <>
                <strong>Belum ada data untuk ditampilkan.</strong>
                <p>Daftarkan kebun pertama Anda untuk mulai mencatat pohon dan hasil panen.</p>
                {canManage && (
                  <div style={{ marginTop: 12 }}>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => setShowCreateWizard(true)}
                    >
                      Daftarkan kebun
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        ) : (
          <>
            {/* Tabel Desktop */}
            <div
              className="table-wrap gardens-desktop-table"
              tabIndex={0}
              role="region"
              aria-label="Daftar kebun"
              style={{ marginTop: 20 }}
            >
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Nama Kebun</th>
                    <th>Blok &amp; Desa</th>
                    <th>Pemilik</th>
                    <th>Luas &amp; Pohon</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => {
                    const ownerNames = (item.owners ?? [])
                      .map((o) => o.owner?.name)
                      .filter(Boolean)
                      .join(', ');
                    const totalTrees = item.trees_count ?? 0;
                    const activeTrees = item.active_trees_count;
                    const inactiveTrees = item.inactive_trees_count;
                    return (
                      <tr key={item.id}>
                        <td>
                          <button
                            type="button"
                            className="table-primary-link"
                            onClick={() => onNavigate(ROUTES.gardenDetail(item.id))}
                          >
                            {item.name}
                          </button>
                          {item.garden_code && (
                            <div className="text-sm text-secondary">Kode: {item.garden_code}</div>
                          )}
                        </td>
                        <td>
                          <div>
                            {item.block ? (
                              <button
                                type="button"
                                className="breadcrumb-link"
                                onClick={() => onNavigate(ROUTES.blockDetail(item.block_id))}
                              >
                                {item.block.name}
                              </button>
                            ) : (
                              '—'
                            )}
                          </div>
                          <div className="text-sm text-secondary">
                            {item.block?.village?.name ?? '—'}
                          </div>
                        </td>
                        <td>{ownerNames || '—'}</td>
                        <td>
                          <div>
                            {item.area_hectares != null
                              ? `${formatDecimalId(item.area_hectares)} Ha`
                              : 'Luas belum diisi'}
                          </div>
                          <div className="text-sm text-secondary">
                            {formatNumberId(totalTrees)} pohon
                            {activeTrees != null && inactiveTrees != null
                              ? ` (${formatNumberId(activeTrees)} aktif, ${formatNumberId(inactiveTrees)} nonaktif)`
                              : ''}
                          </div>
                        </td>
                        <td>
                          <div className="row-actions-split">
                            <button
                              type="button"
                              className="btn btn-secondary btn-compact"
                              onClick={() => onNavigate(ROUTES.gardenDetail(item.id))}
                            >
                              Lihat detail
                            </button>
                            {canManage && (
                              <div className="row-actions-secondary">
                                <button
                                  type="button"
                                  className="btn btn-outline btn-compact"
                                  aria-label={`Edit Kebun ${item.name}`}
                                  onClick={() => openEdit(item)}
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-danger-outline btn-compact"
                                  aria-label={`Hapus Kebun ${item.name}`}
                                  onClick={() => setDeletingItem(item)}
                                >
                                  Hapus
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Kartu Mobile (<= 720px) */}
            <div className="garden-mobile-list" style={{ marginTop: 16 }}>
              {items.map((item) => {
                const totalTrees = item.trees_count ?? 0;
                const activeTrees = item.active_trees_count;
                const inactiveTrees = item.inactive_trees_count;
                return (
                  <article key={item.id} className="garden-mobile-card">
                    <div className="garden-mobile-head">
                      <div>
                        <h2 className="garden-mobile-title">{item.name}</h2>
                        <p className="text-sm text-secondary">
                          {item.block?.village?.name ?? '—'} → {item.block?.name ?? '—'}
                        </p>
                      </div>
                      <span className="status-badge status-badge--info">
                        <span>{formatNumberId(totalTrees)} pohon</span>
                      </span>
                    </div>

                    <p className="text-sm text-secondary">
                      {item.area_hectares != null
                        ? `Luas ${formatDecimalId(item.area_hectares)} Ha`
                        : 'Luas belum diisi'}
                      {activeTrees != null && inactiveTrees != null
                        ? ` • ${formatNumberId(activeTrees)} aktif, ${formatNumberId(inactiveTrees)} nonaktif`
                        : ''}
                    </p>

                    <div className="garden-mobile-actions">
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => onNavigate(ROUTES.gardenDetail(item.id))}
                      >
                        Lihat detail
                      </button>
                      {canManage && (
                        <>
                          <button
                            type="button"
                            className="btn btn-secondary"
                            aria-label={`Edit Kebun ${item.name}`}
                            onClick={() => openEdit(item)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger-outline"
                            aria-label={`Hapus Kebun ${item.name}`}
                            onClick={() => setDeletingItem(item)}
                          >
                            Hapus
                          </button>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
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

      <AddGardenWizardModal
        open={showCreateWizard}
        initialVillageId={filterVillageId}
        initialBlockId={filterBlockId}
        onClose={() => setShowCreateWizard(false)}
        onCreated={() => void loadGardens()}
        onViewGarden={(gardenId) => onNavigate(ROUTES.gardenDetail(gardenId))}
      />

      <ModalDialog
        open={Boolean(editing)}
        titleId="garden-edit-title"
        onClose={() => setEditing(null)}
        busy={saving}
        wide
      >
        <h2 id="garden-edit-title">Edit Kebun</h2>
        {territoryLoadError && (
          <div
            className="alert-box alert-box--error"
            role="alert"
            style={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}
          >
            <span>{territoryLoadError}</span>
            <button
              type="button"
              className="btn btn-secondary btn-compact"
              onClick={() => void loadTerritoryOptions()}
            >
              Coba lagi
            </button>
          </div>
        )}
        {editResetNotice && (
          <div className="alert-box alert-box--info" role="status">
            <span className="alert-icon" aria-hidden="true">i</span>
            <span>{editResetNotice}</span>
          </div>
        )}
        {formError && (
          <div className="alert-box alert-box--error" role="alert">
            <span className="alert-icon" aria-hidden="true">!</span>
            <span>{formError}</span>
          </div>
        )}
        <form onSubmit={handleSaveEdit} className="auth-form" noValidate>
          <div className="form-grid-2">
            <div className="field">
              <div className="field-label-row">
                <label htmlFor="gf-village" className="field-label">
                  Desa
                </label>
                <span className="field-required">Wajib</span>
              </div>
              <select
                id="gf-village"
                className="field-input"
                value={editVillageId}
                disabled={saving || Boolean(territoryLoadError)}
                onChange={(e) => {
                  const nextVillage = e.target.value;
                  const hadBlock = Boolean(blockId);
                  setEditVillageId(nextVillage);
                  const nextBlocks = blocks.filter((b) => b.village_id === nextVillage);
                  const nextBlock = nextBlocks.length === 1 ? nextBlocks[0].id : '';
                  setBlockId(nextBlock);
                  setFormError(null);
                  if (hadBlock && nextBlock !== blockId) {
                    setEditResetNotice('Pilihan blok direset mengikuti perubahan desa.');
                  } else {
                    setEditResetNotice(null);
                  }
                }}
              >
                <option value="">-- Pilih desa --</option>
                {villages.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                    {v.district ? ` — Kec. ${v.district}` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <div className="field-label-row">
                <label htmlFor="gf-block" className="field-label">
                  Blok
                </label>
                <span className="field-required">Wajib</span>
              </div>
              <select
                id="gf-block"
                className="field-input"
                value={blockId}
                disabled={!editVillageId || saving || Boolean(territoryLoadError)}
                onChange={(e) => {
                  setBlockId(e.target.value);
                  setEditResetNotice(null);
                  setFormError(null);
                }}
              >
                <option value="">
                  {!editVillageId ? 'Pilih desa terlebih dahulu' : '-- Pilih blok --'}
                </option>
                {editBlocksForVillage.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                    {b.block_code ? ` (${b.block_code})` : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="field">
            <div className="field-label-row">
              <label htmlFor="gf-name" className="field-label">
                Nama Kebun
              </label>
              <span className="field-required">Wajib</span>
            </div>
            <input
              ref={editNameRef}
              id="gf-name"
              type="text"
              className="field-input"
              value={name}
              disabled={!blockId || saving}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="form-grid-2">
            <div className="field">
              <div className="field-label-row">
                <label htmlFor="gf-area" className="field-label">
                  Luas Kebun (Ha)
                </label>
                <span className="field-required">Opsional</span>
              </div>
              <input
                id="gf-area"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                className="field-input"
                value={areaHectares}
                disabled={!blockId || saving}
                onChange={(e) => setAreaHectares(e.target.value)}
              />
            </div>

            <div className="field">
              <div className="field-label-row">
                <label htmlFor="gf-address" className="field-label">
                  Alamat / Lokasi
                </label>
                <span className="field-required">Opsional</span>
              </div>
              <input
                id="gf-address"
                type="text"
                className="field-input"
                value={address}
                disabled={!blockId || saving}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <div className="field-label-row">
                <label htmlFor="gf-lat" className="field-label">
                  Latitude
                </label>
                <span className="field-required">Opsional</span>
              </div>
              <input
                id="gf-lat"
                type="number"
                inputMode="decimal"
                step="any"
                className="field-input"
                value={latitude}
                disabled={!blockId || saving}
                onChange={(e) => setLatitude(e.target.value)}
                placeholder="Contoh: -7.5891"
              />
            </div>

            <div className="field">
              <div className="field-label-row">
                <label htmlFor="gf-lng" className="field-label">
                  Longitude
                </label>
                <span className="field-required">Opsional</span>
              </div>
              <input
                id="gf-lng"
                type="number"
                inputMode="decimal"
                step="any"
                className="field-input"
                value={longitude}
                disabled={!blockId || saving}
                onChange={(e) => setLongitude(e.target.value)}
                placeholder="Contoh: 109.2984"
              />
            </div>
          </div>

          <div className="field">
            <div className="field-label-row">
              <label htmlFor="gf-desc" className="field-label">
                Keterangan
              </label>
              <span className="field-required">Opsional</span>
            </div>
            <input
              id="gf-desc"
              type="text"
              className="field-input"
              value={description}
              disabled={!blockId || saving}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={saving}
              onClick={() => setEditing(null)}
            >
              Batal
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving || !blockId}>
              {saving ? 'Menyimpan…' : 'Simpan perubahan'}
            </button>
          </div>
        </form>
      </ModalDialog>

      <ModalDialog
        open={Boolean(deletingItem)}
        titleId="garden-delete-title"
        onClose={() => setDeletingItem(null)}
        busy={deleting}
      >
        <h2 id="garden-delete-title">Pindahkan Kebun ke Data Terhapus?</h2>
        <p className="text-body text-secondary">
          Kebun <strong>{deletingItem?.name}</strong> akan dipindahkan ke Data Terhapus. Data dapat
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
