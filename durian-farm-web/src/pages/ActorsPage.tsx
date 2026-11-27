import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { apiClient, ApiError } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { AdminLayout } from '../components/AdminLayout';
import { ModalDialog } from '../components/ModalDialog';
import { ROUTES } from '../router';
import type { FarmerItem, OwnerItem } from '../types/api';
import { formatNumberId } from '../utils/format';

interface ActorsPageProps {
  searchQuery?: string;
  onNavigate: (path: string) => void;
}

function parseActorTab(searchQuery?: string): 'owners' | 'farmers' {
  const params = new URLSearchParams(searchQuery ?? '');
  const t = params.get('type') || params.get('tab');
  return t === 'tenaga_kerja' || t === 'farmers' ? 'farmers' : 'owners';
}

export function ActorsPage({ searchQuery, onNavigate }: ActorsPageProps) {
  const { roles, permissions } = useAuth();
  const isSuperAdmin = roles.includes('super_admin');
  const canViewOwners = isSuperAdmin || permissions.includes('ownership.view');
  const canViewFarmers = isSuperAdmin || permissions.includes('ownership.view');
  const canManage = isSuperAdmin || permissions.includes('ownership.manage');

  const [tab, setTab] = useState<'owners' | 'farmers'>(() => parseActorTab(searchQuery));

  useEffect(() => {
    setTab(parseActorTab(searchQuery));
  }, [searchQuery]);

  const [owners, setOwners] = useState<OwnerItem[]>([]);
  const [farmers, setFarmers] = useState<FarmerItem[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Create / Edit modal
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [ownerType, setOwnerType] = useState('individual');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadActors = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      try {
        if (tab === 'owners' && canViewOwners) {
          const res = await apiClient.owners(
            { search: search.trim() || undefined, per_page: 50 },
            signal,
          );
          if (!signal?.aborted) setOwners(res?.items ?? []);
        } else if (tab === 'farmers' && canViewFarmers) {
          const res = await apiClient.farmers(
            { search: search.trim() || undefined, per_page: 50 },
            signal,
          );
          if (!signal?.aborted) setFarmers(res?.items ?? []);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (!signal?.aborted) {
          setError(err instanceof ApiError ? err.message : 'Gagal memuat data pelaku.');
        }
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [tab, search, canViewOwners, canViewFarmers],
  );

  useEffect(() => {
    const controller = new AbortController();
    const t = setTimeout(() => void loadActors(controller.signal), 200);
    return () => {
      clearTimeout(t);
      controller.abort();
    };
  }, [loadActors]);

  function openCreate() {
    setEditingId(null);
    setName('');
    setOwnerType('individual');
    setPhone('');
    setEmail('');
    setAddress('');
    setFormError(null);
    setShowForm(true);
  }

  function openEditOwner(item: OwnerItem) {
    setEditingId(item.id);
    setName(item.name);
    setOwnerType(item.owner_type || 'individual');
    setPhone(item.phone ?? '');
    setEmail(item.email ?? '');
    setAddress(item.address ?? '');
    setFormError(null);
    setShowForm(true);
  }

  function openEditFarmer(item: FarmerItem) {
    setEditingId(item.id);
    setName(item.name);
    setPhone(item.phone ?? '');
    setEmail(item.email ?? '');
    setAddress(item.address ?? '');
    setFormError(null);
    setShowForm(true);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Nama lengkap wajib diisi.');
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      if (tab === 'owners') {
        const payload = {
          name: name.trim(),
          owner_type: ownerType,
          phone: phone.trim() || undefined,
          email: email.trim() || undefined,
          address: address.trim() || undefined,
        };
        if (editingId) {
          await apiClient.updateOwner(editingId, payload);
          setFeedback(`Profil petani "${payload.name}" berhasil diperbarui.`);
        } else {
          await apiClient.createOwner(payload);
          setFeedback(`Profil petani "${payload.name}" berhasil ditambahkan.`);
        }
      } else {
        const payload = {
          name: name.trim(),
          phone: phone.trim() || undefined,
          email: email.trim() || undefined,
          address: address.trim() || undefined,
        };
        if (editingId) {
          await apiClient.updateFarmer(editingId, payload);
          setFeedback(`Profil tenaga kerja "${payload.name}" berhasil diperbarui.`);
        } else {
          await apiClient.createFarmer(payload);
          setFeedback(`Profil tenaga kerja "${payload.name}" berhasil ditambahkan.`);
        }
      }
      setShowForm(false);
      void loadActors();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Gagal menyimpan profil.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminLayout
      activePage="actors-petani"
      breadcrumbTitle={tab === 'farmers' ? 'Petani / Tenaga Kerja' : 'Petani'}
      onNavigate={onNavigate}
    >
      <section className="card">
        <div className="page-header-row">
          <div>
            <h1 className="page-title">
              {tab === 'farmers' ? 'Tenaga Kerja' : 'Petani'}
            </h1>
            <p className="text-body text-secondary">
              {tab === 'farmers'
                ? 'Daftar tenaga kerja lapangan. Penugasan ke kebun atau blok dikelola pada detail kebun/blok.'
                : 'Daftar petani dan pemilik kebun. Relasi kepemilikan aktif dikelola pada detail kebun.'}
            </p>
          </div>
          <div className="page-header-actions">
            <input
              type="search"
              aria-label={tab === 'farmers' ? 'Cari tenaga kerja' : 'Cari petani'}
              className="field-input search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama atau kontak…"
            />
            {canManage && (
              <button type="button" className="btn btn-primary" onClick={openCreate}>
                {tab === 'owners' ? 'Tambah Petani' : 'Tambah Tenaga Kerja'}
              </button>
            )}
          </div>
        </div>

        <div className="tab-strip" role="tablist" aria-label="Kategori pelaku perkebunan">
          {canViewOwners && (
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'owners'}
              className={tab === 'owners' ? 'tab-btn is-active' : 'tab-btn'}
              onClick={() => onNavigate(`${ROUTES.actors}?type=petani`)}
            >
              Petani
            </button>
          )}
          {canViewFarmers && (
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'farmers'}
              className={tab === 'farmers' ? 'tab-btn is-active' : 'tab-btn'}
              onClick={() => onNavigate(`${ROUTES.actors}?type=tenaga_kerja`)}
            >
              Tenaga Kerja
            </button>
          )}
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
            Memuat data…
          </p>
        ) : tab === 'owners' ? (
          owners.length === 0 ? (
            <div className="empty-state" style={{ marginTop: 20 }}>
              <strong>Belum ada data petani untuk ditampilkan.</strong>
              <p>Profil petani/pemilik kebun yang terdaftar atau ditambahkan akan tampil di sini.</p>
            </div>
          ) : (
            <>
              <div
                className="table-wrap territory-desktop-table"
                tabIndex={0}
                role="region"
                aria-label="Daftar petani"
                style={{ marginTop: 20 }}
              >
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Nama Petani</th>
                      <th>Kategori Kepemilikan</th>
                      <th>Kontak</th>
                      <th>Kebun Aktif</th>
                      {canManage && <th>Aksi</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {owners.map((o) => (
                      <tr key={o.id}>
                        <td>
                          <strong>{o.name}</strong>
                        </td>
                        <td>
                          {o.owner_type === 'cooperative'
                            ? 'Kelompok / Koperasi'
                            : o.owner_type === 'organization'
                              ? 'Organisasi'
                              : 'Perorangan'}
                        </td>
                        <td>{o.phone || o.email || 'Belum tersedia'}</td>
                        <td>{formatNumberId(o.gardens_count ?? 0)} kebun</td>
                        {canManage && (
                          <td>
                            <button
                              type="button"
                              className="btn btn-secondary btn-compact"
                              aria-label={`Edit Petani ${o.name}`}
                              onClick={() => openEditOwner(o)}
                            >
                              Edit
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="territory-mobile-list" style={{ marginTop: 16 }}>
                {owners.map((o) => (
                  <article key={o.id} className="garden-mobile-card">
                    <div className="garden-mobile-head">
                      <div>
                        <h2 className="garden-mobile-title">{o.name}</h2>
                        <p className="text-sm text-secondary">
                          {o.owner_type === 'cooperative'
                            ? 'Kelompok / Koperasi'
                            : o.owner_type === 'organization'
                              ? 'Organisasi'
                              : 'Perorangan'}
                        </p>
                      </div>
                      <span className="status-badge status-badge--info">
                        <span>{formatNumberId(o.gardens_count ?? 0)} kebun</span>
                      </span>
                    </div>
                    <p className="text-sm text-secondary">
                      Kontak: {o.phone || o.email || 'Belum tersedia'}
                    </p>
                    {canManage && (
                      <div className="garden-mobile-actions">
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => openEditOwner(o)}
                        >
                          Edit
                        </button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </>
          )
        ) : farmers.length === 0 ? (
          <div className="empty-state" style={{ marginTop: 20 }}>
            <strong>Belum ada data tenaga kerja untuk ditampilkan.</strong>
            <p>Tambahkan profil tenaga kerja untuk ditugaskan pada kebun atau blok.</p>
          </div>
        ) : (
          <>
            <div
              className="table-wrap territory-desktop-table"
              tabIndex={0}
              role="region"
              aria-label="Daftar tenaga kerja"
              style={{ marginTop: 20 }}
            >
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Nama Tenaga Kerja</th>
                    <th>Kontak</th>
                    <th>Alamat</th>
                    {canManage && <th>Aksi</th>}
                  </tr>
                </thead>
                <tbody>
                  {farmers.map((f) => (
                    <tr key={f.id}>
                      <td>
                        <strong>{f.name}</strong>
                      </td>
                      <td>{f.phone || f.email || 'Belum tersedia'}</td>
                      <td>{f.address || 'Belum tersedia'}</td>
                      {canManage && (
                        <td>
                          <button
                            type="button"
                            className="btn btn-secondary btn-compact"
                            aria-label={`Edit Tenaga Kerja ${f.name}`}
                            onClick={() => openEditFarmer(f)}
                          >
                            Edit
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="territory-mobile-list" style={{ marginTop: 16 }}>
              {farmers.map((f) => (
                <article key={f.id} className="garden-mobile-card">
                  <div>
                    <h2 className="garden-mobile-title">{f.name}</h2>
                    <p className="text-sm text-secondary">
                      Kontak: {f.phone || f.email || 'Belum tersedia'}
                    </p>
                    <p className="text-sm text-secondary">
                      Alamat: {f.address || 'Belum tersedia'}
                    </p>
                  </div>
                  {canManage && (
                    <div className="garden-mobile-actions">
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => openEditFarmer(f)}
                      >
                        Edit
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      <ModalDialog
        open={showForm}
        titleId="actor-modal-title"
        onClose={() => setShowForm(false)}
        busy={saving}
        wide
      >
        <h2 id="actor-modal-title">
          {editingId
            ? tab === 'owners'
              ? 'Edit Petani'
              : 'Edit Tenaga Kerja'
            : tab === 'owners'
              ? 'Tambah Petani'
              : 'Tambah Tenaga Kerja'}
        </h2>
        {formError && (
          <div className="alert-box alert-box--error" role="alert">
            <span className="alert-icon" aria-hidden="true">!</span>
            <span>{formError}</span>
          </div>
        )}
        <form onSubmit={handleSave} className="auth-form">
          <div className="field">
            <div className="field-label-row">
              <label htmlFor="act-name" className="field-label">
                Nama Lengkap
              </label>
              <span className="field-required">Wajib</span>
            </div>
            <input
              id="act-name"
              type="text"
              className="field-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
            />
          </div>

          {tab === 'owners' && (
            <div className="field">
              <label htmlFor="act-otype" className="field-label">
                Jenis Kepemilikan
              </label>
              <select
                id="act-otype"
                className="field-input"
                value={ownerType}
                onChange={(e) => setOwnerType(e.target.value)}
              >
                <option value="individual">Perorangan</option>
                <option value="cooperative">Kelompok Tani / Koperasi</option>
                <option value="organization">Perusahaan / Organisasi</option>
              </select>
            </div>
          )}

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="act-phone" className="field-label">
                Nomor Telepon (Opsional)
              </label>
              <input
                id="act-phone"
                type="tel"
                className="field-input"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                autoComplete="tel"
              />
            </div>
            <div className="field">
              <label htmlFor="act-email" className="field-label">
                Email (Opsional)
              </label>
              <input
                id="act-email"
                type="email"
                className="field-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="act-addr" className="field-label">
              Alamat (Opsional)
            </label>
            <input
              id="act-addr"
              type="text"
              className="field-input"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              autoComplete="street-address"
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
