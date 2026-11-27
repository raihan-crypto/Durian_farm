import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { apiClient, ApiError } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { AdminLayout } from '../components/AdminLayout';
import { ModalDialog } from '../components/ModalDialog';
import type {
  AuditLogItem,
  OrganizationItem,
  RoleItem,
  SyncLogItem,
  TrashBinItem,
  TrashBinPayload,
  UserListItem,
} from '../types/api';
import { formatDateId, formatNumberId, formatRoleLabel } from '../utils/format';

interface AdminPageProps {
  searchQuery?: string;
  onNavigate: (path: string) => void;
}

type AdminTab = 'users' | 'organizations' | 'roles' | 'sync' | 'audit' | 'trash';

function parseAdminTab(searchQuery?: string): AdminTab {
  const params = new URLSearchParams(searchQuery ?? '');
  const t = params.get('tab');
  if (
    t === 'users' ||
    t === 'organizations' ||
    t === 'roles' ||
    t === 'sync' ||
    t === 'audit' ||
    t === 'trash'
  ) {
    return t;
  }
  return 'users';
}

export function AdminPage({ searchQuery, onNavigate }: AdminPageProps) {
  const { roles, permissions } = useAuth();
  const isSuperAdmin = roles.includes('super_admin');
  const canManageUsers = isSuperAdmin || permissions.includes('users.manage');
  const canViewOrgs = isSuperAdmin || permissions.includes('organizations.view');
  const canViewRoles = isSuperAdmin || permissions.includes('roles.view');
  const canViewSync =
    isSuperAdmin || permissions.includes('sync.access') || permissions.includes('audit.view');
  const canViewAudit = isSuperAdmin || permissions.includes('audit.view');

  const [tab, setTab] = useState<AdminTab>(() => parseAdminTab(searchQuery));

  useEffect(() => {
    setTab(parseAdminTab(searchQuery));
  }, [searchQuery]);

  const [users, setUsers] = useState<UserListItem[]>([]);
  const [orgs, setOrgs] = useState<OrganizationItem[]>([]);
  const [rolesList, setRolesList] = useState<RoleItem[]>([]);
  const [syncLogs, setSyncLogs] = useState<SyncLogItem[]>([]);
  const [audits, setAudits] = useState<AuditLogItem[]>([]);
  const [trashData, setTrashData] = useState<TrashBinPayload | null>(null);

  const [search, setSearch] = useState('');
  const [syncStatusFilter, setSyncStatusFilter] = useState('');
  const [trashEntityFilter, setTrashEntityFilter] = useState('');
  const [selectedAudit, setSelectedAudit] = useState<AuditLogItem | null>(null);
  const [confirmRestoreItem, setConfirmRestoreItem] = useState<TrashBinItem | null>(null);
  const [confirmPurgeItem, setConfirmPurgeItem] = useState<TrashBinItem | null>(null);

  // Create user modal
  const [showUserForm, setShowUserForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRoleName, setNewRoleName] = useState('petani');
  const [savingUser, setSavingUser] = useState(false);

  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadData = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      try {
        if (tab === 'users') {
          const res = await apiClient.users(
            { search: search.trim() || undefined, per_page: 50 },
            signal,
          );
          if (!signal?.aborted) setUsers(res?.items ?? []);
        } else if (tab === 'organizations') {
          const res = await apiClient.organizations(
            { search: search.trim() || undefined, per_page: 50 },
            signal,
          );
          if (!signal?.aborted) setOrgs(res?.items ?? []);
        } else if (tab === 'roles') {
          const res = await apiClient.roles(signal);
          if (!signal?.aborted) setRolesList(Array.isArray(res) ? res : []);
        } else if (tab === 'sync') {
          const res = await apiClient.syncLogs(
            { sync_status: syncStatusFilter || undefined, per_page: 40 },
            signal,
          );
          if (!signal?.aborted) setSyncLogs(res?.items ?? []);
        } else if (tab === 'audit') {
          const res = await apiClient.auditLogs({ per_page: 40 }, signal);
          if (!signal?.aborted) setAudits(res?.items ?? []);
        } else if (tab === 'trash' && isSuperAdmin) {
          const res = await apiClient.trashBin(trashEntityFilter || undefined, signal);
          if (!signal?.aborted) setTrashData(res);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (!signal?.aborted) {
          setError(err instanceof ApiError ? err.message : 'Gagal memuat data sistem & audit.');
        }
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [tab, search, syncStatusFilter, trashEntityFilter, isSuperAdmin],
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => void loadData(controller.signal), 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [loadData]);

  async function handleCreateUser(e: FormEvent) {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim() || newPassword.length < 8) {
      setError('Nama, email, dan kata sandi minimal 8 karakter wajib diisi.');
      return;
    }
    setSavingUser(true);
    setError(null);
    try {
      await apiClient.createUser({
        name: newName.trim(),
        email: newEmail.trim(),
        password: newPassword,
        role_names: [newRoleName],
        is_active: true,
      });
      setShowUserForm(false);
      setNewName('');
      setNewEmail('');
      setNewPassword('');
      setFeedback('Pengguna baru berhasil ditambahkan.');
      void loadData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal membuat akun pengguna.');
    } finally {
      setSavingUser(false);
    }
  }

  async function handleToggleUserActive(u: UserListItem) {
    setBusyAction(`user-${u.id}`);
    setError(null);
    try {
      const nextActive = u.is_active === false;
      await apiClient.updateUser(u.id, { is_active: nextActive });
      setFeedback(
        nextActive
          ? `Akun ${u.name} diaktifkan kembali.`
          : `Akun ${u.name} dinonaktifkan dan seluruh sesi/token dicabut.`,
      );
      void loadData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal memperbarui status pengguna.');
    } finally {
      setBusyAction(null);
    }
  }

  async function handleConfirmRestoreTrash() {
    if (!confirmRestoreItem) return;
    setBusyAction(`restore-${confirmRestoreItem.id}`);
    setError(null);
    try {
      await apiClient.restoreTrashItem(confirmRestoreItem.entity, confirmRestoreItem.id);
      setConfirmRestoreItem(null);
      setFeedback('Data berhasil dipulihkan.');
      void loadData();
    } catch (err) {
      setConfirmRestoreItem(null);
      setError(
        err instanceof ApiError
          ? err.message
          : 'Gagal memulihkan data terhapus karena konflik atau ketergantungan induk.',
      );
    } finally {
      setBusyAction(null);
    }
  }

  async function handleForceDeleteTrash() {
    if (!confirmPurgeItem) return;
    setBusyAction(`purge-${confirmPurgeItem.id}`);
    setError(null);
    try {
      await apiClient.forceDeleteTrashItem(confirmPurgeItem.entity, confirmPurgeItem.id);
      setFeedback(
        `${confirmPurgeItem.entity_label} "${confirmPurgeItem.name}" telah dimusnahkan permanen.`,
      );
      setConfirmPurgeItem(null);
      void loadData();
    } catch (err) {
      setConfirmPurgeItem(null);
      setError(
        err instanceof ApiError
          ? err.message
          : 'Gagal menghapus permanen karena ketergantungan data.',
      );
    } finally {
      setBusyAction(null);
    }
  }

  async function handleRunRetentionPrune() {
    setBusyAction('prune-all');
    setError(null);
    try {
      const res = await apiClient.pruneTrashBin();
      setFeedback(res.summary || 'Pemangkasan data melewati masa retensi selesai dijalankan.');
      void loadData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal menjalankan pemangkasan retensi.');
    } finally {
      setBusyAction(null);
    }
  }

  const activeNavKey =
    tab === 'roles'
      ? 'admin-roles'
      : tab === 'audit'
        ? 'admin-audit'
        : tab === 'sync'
          ? 'admin-sync'
          : tab === 'trash'
            ? 'admin-trash'
            : 'admin-users';

  const activeBreadcrumb =
    tab === 'roles'
      ? 'Role & Permission'
      : tab === 'audit'
        ? 'Audit Log'
        : tab === 'sync'
          ? 'Log Sinkronisasi'
          : tab === 'trash'
            ? 'Pusat Data Terhapus'
            : tab === 'organizations'
              ? 'Organisasi'
              : 'Pengguna';

  return (
    <AdminLayout
      activePage={activeNavKey}
      breadcrumbTitle={activeBreadcrumb}
      onNavigate={onNavigate}
      topbarActions={
        tab === 'users' && canManageUsers ? (
          <button type="button" className="btn btn-primary" onClick={() => setShowUserForm(true)}>
            Tambah pengguna
          </button>
        ) : tab === 'trash' && isSuperAdmin ? (
          <button
            type="button"
            className="btn btn-secondary"
            disabled={busyAction === 'prune-all'}
            onClick={() => void handleRunRetentionPrune()}
          >
            {busyAction === 'prune-all' ? 'Memangkas…' : 'Bersihkan > 30 Hari'}
          </button>
        ) : undefined
      }
    >
      <section className="card">
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Sistem, Sinkronisasi &amp; Audit</h1>
            <p className="text-body text-secondary">
              Kelola pengguna, organisasi, peran, pemantauan log sinkronisasi mobile, audit
              perubahan, dan pusat pemulihan Data Terhapus.
            </p>
          </div>
          {(tab === 'users' || tab === 'organizations') && (
            <input
              type="search"
              aria-label="Cari pengguna atau organisasi"
              className="field-input search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama atau email…"
            />
          )}
          {tab === 'sync' && (
            <select
              aria-label="Filter status sinkronisasi"
              className="field-input filter-select"
              value={syncStatusFilter}
              onChange={(e) => setSyncStatusFilter(e.target.value)}
            >
              <option value="">Semua Status Sync</option>
              <option value="synced">Tersinkron</option>
              <option value="failed">Gagal</option>
              <option value="conflict">Konflik</option>
            </select>
          )}
          {tab === 'trash' && isSuperAdmin && (
            <select
              aria-label="Filter jenis objek Data Terhapus"
              className="field-input filter-select"
              value={trashEntityFilter}
              onChange={(e) => setTrashEntityFilter(e.target.value)}
            >
              <option value="">Semua Objek</option>
              <option value="villages">Desa</option>
              <option value="blocks">Blok</option>
              <option value="gardens">Kebun</option>
              <option value="trees">Pohon Durian</option>
              <option value="varieties">Varietas Durian</option>
              <option value="products">Produk Pertanian</option>
              <option value="categories">Kategori Produk</option>
              <option value="owners">Pemilik Kebun</option>
              <option value="farmers">Tenaga Kerja</option>
              <option value="users">Pengguna</option>
            </select>
          )}
        </div>

        <div className="tab-strip" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'users'}
            className={tab === 'users' ? 'tab-btn is-active' : 'tab-btn'}
            onClick={() => onNavigate('/admin?tab=users')}
          >
            Pengguna
          </button>
          {canViewOrgs && (
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'organizations'}
              className={tab === 'organizations' ? 'tab-btn is-active' : 'tab-btn'}
              onClick={() => onNavigate('/admin?tab=organizations')}
            >
              Organisasi
            </button>
          )}
          {canViewRoles && (
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'roles'}
              className={tab === 'roles' ? 'tab-btn is-active' : 'tab-btn'}
              onClick={() => onNavigate('/admin?tab=roles')}
            >
              Role &amp; Permission
            </button>
          )}
          {canViewSync && (
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'sync'}
              className={tab === 'sync' ? 'tab-btn is-active' : 'tab-btn'}
              onClick={() => onNavigate('/admin?tab=sync')}
            >
              Log Sinkronisasi
            </button>
          )}
          {canViewAudit && (
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'audit'}
              className={tab === 'audit' ? 'tab-btn is-active' : 'tab-btn'}
              onClick={() => onNavigate('/admin?tab=audit')}
            >
              Audit Log
            </button>
          )}
          {isSuperAdmin && (
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'trash'}
              className={tab === 'trash' ? 'tab-btn is-active' : 'tab-btn'}
              onClick={() => onNavigate('/admin?tab=trash')}
            >
              Pusat Data Terhapus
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
        ) : tab === 'users' ? (
          <div
            className="table-wrap"
            tabIndex={0}
            role="region"
            aria-label="Daftar pengguna"
            style={{ marginTop: 20 }}
          >
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nama</th>
                  <th>Email</th>
                  <th>Peran</th>
                  <th>Status</th>
                  {canManageUsers && <th>Aksi</th>}
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const rawRoles = (u.roles ?? []).map((r) =>
                    typeof r === 'string' ? r : r.name,
                  );
                  const isTargetSuper = rawRoles.includes('super_admin');
                  const roleNames = rawRoles.map((r) => formatRoleLabel(r)).join(', ');
                  return (
                    <tr key={u.id}>
                      <td>
                        <strong>{u.name}</strong>
                      </td>
                      <td>{u.email}</td>
                      <td>{roleNames || '-'}</td>
                      <td>
                        <span
                          className={
                            u.is_active !== false
                              ? 'status-badge status-badge--success'
                              : 'status-badge'
                          }
                        >
                          <span>{u.is_active !== false ? 'Aktif' : 'Nonaktif'}</span>
                        </span>
                      </td>
                      {canManageUsers && (
                        <td>
                          {(!isTargetSuper || isSuperAdmin) && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-compact"
                              disabled={busyAction === `user-${u.id}`}
                              onClick={() => void handleToggleUserActive(u)}
                            >
                              {u.is_active !== false ? 'Nonaktifkan' : 'Aktifkan'}
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : tab === 'organizations' ? (
          <div
            className="table-wrap"
            tabIndex={0}
            role="region"
            aria-label="Daftar organisasi"
            style={{ marginTop: 20 }}
          >
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nama Organisasi</th>
                  <th>Kode</th>
                  <th>Alamat</th>
                </tr>
              </thead>
              <tbody>
                {orgs.map((o) => (
                  <tr key={o.id}>
                    <td>
                      <strong>{o.name}</strong>
                    </td>
                    <td>{o.code || '-'}</td>
                    <td>{o.address || 'Belum tersedia'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : tab === 'roles' ? (
          <div
            className="table-wrap"
            tabIndex={0}
            role="region"
            aria-label="Daftar peran"
            style={{ marginTop: 20 }}
          >
            <table className="data-table">
              <thead>
                <tr>
                  <th>Peran</th>
                  <th>Deskripsi</th>
                  <th>Jumlah Izin</th>
                </tr>
              </thead>
              <tbody>
                {rolesList.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <strong>{formatRoleLabel(r.name)}</strong>
                    </td>
                    <td>{r.description || '-'}</td>
                    <td>{formatNumberId(r.permissions?.length ?? 0)} izin</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : tab === 'sync' ? (
          syncLogs.length === 0 ? (
            <div className="empty-state" style={{ marginTop: 20 }}>
              <strong>Belum ada log sinkronisasi mobile</strong>
              <p>Operasi sinkronisasi dari aplikasi mobile lapangan akan tercatat di sini.</p>
            </div>
          ) : (
            <div
              className="table-wrap"
              tabIndex={0}
              role="region"
              aria-label="Log sinkronisasi"
              style={{ marginTop: 20 }}
            >
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Waktu</th>
                    <th>Pengguna / Perangkat</th>
                    <th>Objek</th>
                    <th>Status</th>
                    <th>Keterangan</th>
                  </tr>
                </thead>
                <tbody>
                  {syncLogs.map((log) => (
                    <tr key={String(log.id)}>
                      <td>
                        {log.synced_at || log.created_at
                          ? formatDateId(log.synced_at || log.created_at || '')
                          : '-'}
                      </td>
                      <td>
                        <strong>{log.user?.name ?? 'Petugas'}</strong>
                        {log.device_identifier && (
                          <div className="text-sm text-secondary">{log.device_identifier}</div>
                        )}
                      </td>
                      <td>{log.entity_type || '-'}</td>
                      <td>
                        <span
                          className={
                            log.sync_status === 'synced'
                              ? 'status-badge status-badge--success'
                              : log.sync_status === 'conflict'
                                ? 'status-badge status-badge--warning'
                                : 'status-badge status-badge--error'
                          }
                        >
                          <span>
                            {log.sync_status === 'synced'
                              ? 'Tersinkron'
                              : log.sync_status === 'conflict'
                                ? 'Konflik'
                                : 'Gagal'}
                          </span>
                        </span>
                      </td>
                      <td>{log.error_message || 'Berhasil'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : tab === 'audit' ? (
          <div
            className="table-wrap"
            tabIndex={0}
            role="region"
            aria-label="Audit log perubahan"
            style={{ marginTop: 20 }}
          >
            <table className="data-table">
              <thead>
                <tr>
                  <th>Waktu</th>
                  <th>Pelaku</th>
                  <th>Aksi</th>
                  <th>Tabel / Objek</th>
                  <th>Detail</th>
                </tr>
              </thead>
              <tbody>
                {audits.map((a) => (
                  <tr key={String(a.id)}>
                    <td>{a.created_at ? formatDateId(a.created_at) : '-'}</td>
                    <td>{a.user?.name ?? 'Sistem'}</td>
                    <td>
                      <span className="status-badge">
                        <span>{a.action}</span>
                      </span>
                    </td>
                    <td>{a.table_name || a.auditable_type?.split('\\').pop() || '-'}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-compact"
                        onClick={() => setSelectedAudit(a)}
                      >
                        Lihat perubahan
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : !isSuperAdmin ? (
          <div className="empty-state" style={{ marginTop: 20 }}>
            <strong>Akses ditolak</strong>
            <p>Pusat Data Terhapus hanya dapat dilihat dan diakses oleh Super Administrator.</p>
          </div>
        ) : (
          /* Super Admin Pusat Data Terhapus per PRD FR-TG-17..FR-TG-20 & Design Spec §5 */
          <div style={{ marginTop: 20, display: 'grid', gap: 16 }}>
            <div className="alert-box alert-box--neutral">
              <span>
                Data terhapus lunak dapat dipulihkan dalam masa retensi{' '}
                {trashData?.retention_days ?? 30} hari. Pemulihan memeriksa status wilayah induk
                dan keunikan kode terlebih dahulu.
              </span>
            </div>

            {!trashData || trashData.items.length === 0 ? (
              <div className="empty-state">
                <strong>Belum ada data untuk ditampilkan.</strong>
                <p>Tidak ada data terhapus lunak pada filter saat ini.</p>
              </div>
            ) : (
              <div
                className="table-wrap"
                tabIndex={0}
                role="region"
                aria-label="Daftar data terhapus lunak"
              >
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Jenis Objek</th>
                      <th>Identitas</th>
                      <th>Wilayah / Induk</th>
                      <th>Dihapus Pada</th>
                      <th>Status Ketergantungan</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {trashData.items.map((item) => (
                      <tr key={`${item.entity}-${item.id}`}>
                        <td>
                          <span className="status-badge">
                            <span>{item.entity_label}</span>
                          </span>
                        </td>
                        <td>
                          <strong>{item.name}</strong>
                          {item.code && (
                            <div className="text-sm text-secondary">Kode: {item.code}</div>
                          )}
                        </td>
                        <td>{item.parent_label || '—'}</td>
                        <td>
                          <div>{formatDateId(item.deleted_at)}</div>
                          <div className="text-sm text-secondary">
                            Sisa retensi: {item.days_left} hari
                          </div>
                        </td>
                        <td>
                          {item.can_force_delete ? (
                            <span className="status-badge status-badge--success">
                              <span aria-hidden="true">✓</span>
                              <span>Tanpa turunan</span>
                            </span>
                          ) : (
                            <div>
                              <span className="status-badge status-badge--warning">
                                <span aria-hidden="true">!</span>
                                <span>Memiliki turunan</span>
                              </span>
                              <div className="text-sm text-secondary" style={{ marginTop: 4 }}>
                                Terhubung ke: {item.dependencies.join(', ')}
                              </div>
                            </div>
                          )}
                        </td>
                        <td>
                          <div className="row-actions-split">
                            <button
                              type="button"
                              className="btn btn-primary btn-compact"
                              disabled={busyAction !== null}
                              onClick={() => setConfirmRestoreItem(item)}
                            >
                              Pulihkan
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger-outline btn-compact"
                              disabled={!item.can_force_delete || busyAction !== null}
                              title={
                                item.can_force_delete
                                  ? 'Hapus permanen'
                                  : 'Hapus data turunan terlebih dahulu'
                              }
                              onClick={() => setConfirmPurgeItem(item)}
                            >
                              Hapus permanen
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </section>

      <ModalDialog
        open={showUserForm}
        titleId="usr-add-title"
        onClose={() => setShowUserForm(false)}
        busy={savingUser}
        wide
      >
        <h2 id="usr-add-title">Tambah Akun Pengguna</h2>
        <p className="text-sm text-secondary">
          Perubahan peran menentukan kapabilitas akses portal dan API secara langsung.
        </p>
        <form onSubmit={handleCreateUser} className="auth-form">
          <div className="field">
            <label htmlFor="nu-name" className="field-label">
              Nama Lengkap
            </label>
            <input
              id="nu-name"
              type="text"
              className="field-input"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="nu-email" className="field-label">
              Email
            </label>
            <input
              id="nu-email"
              type="email"
              className="field-input"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="nu-pass" className="field-label">
                Kata Sandi Awal
              </label>
              <input
                id="nu-pass"
                type="password"
                className="field-input"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={8}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="nu-role" className="field-label">
                Peran
              </label>
              <select
                id="nu-role"
                className="field-input"
                value={newRoleName}
                onChange={(e) => setNewRoleName(e.target.value)}
              >
                <option value="petani">Pemilik / Pengelola Kebun</option>
                <option value="tenaga_kerja">Tenaga Kerja Lapangan</option>
                <option value="pemerintah_desa">Pemerintah Desa</option>
                <option value="admin">Administrator</option>
                {isSuperAdmin && <option value="super_admin">Super Administrator</option>}
              </select>
            </div>
          </div>
          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={savingUser}
              onClick={() => setShowUserForm(false)}
            >
              Batal
            </button>
            <button type="submit" className="btn btn-primary" disabled={savingUser}>
              {savingUser ? 'Menyimpan…' : 'Buat pengguna'}
            </button>
          </div>
        </form>
      </ModalDialog>

      <ModalDialog
        open={Boolean(selectedAudit)}
        titleId="aud-detail-title"
        onClose={() => setSelectedAudit(null)}
        wide
      >
        <h2 id="aud-detail-title">Detail Audit Perubahan</h2>
        <p className="text-sm text-secondary">
          Aksi: <strong>{selectedAudit?.action}</strong> • Tabel:{' '}
          <strong>{selectedAudit?.table_name || '-'}</strong> • Pelaku:{' '}
          <strong>{selectedAudit?.user?.name ?? 'Sistem'}</strong>
        </p>
        <div className="form-grid-2">
          <div className="card-raised">
            <strong className="text-sm">Nilai Sebelum</strong>
            <pre className="audit-json-box">
              {selectedAudit?.old_values
                ? JSON.stringify(selectedAudit.old_values, null, 2)
                : 'Tidak ada'}
            </pre>
          </div>
          <div className="card-raised">
            <strong className="text-sm">Nilai Sesudah</strong>
            <pre className="audit-json-box">
              {selectedAudit?.new_values
                ? JSON.stringify(selectedAudit.new_values, null, 2)
                : 'Tidak ada'}
            </pre>
          </div>
        </div>
        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setSelectedAudit(null)}
          >
            Tutup
          </button>
        </div>
      </ModalDialog>

      <ModalDialog
        open={Boolean(confirmRestoreItem)}
        titleId="restore-confirm-title"
        onClose={() => setConfirmRestoreItem(null)}
        busy={busyAction !== null}
      >
        <h2 id="restore-confirm-title">Pulihkan Data Terhapus?</h2>
        <p className="text-body text-secondary">
          Anda akan memulihkan {confirmRestoreItem?.entity_label}{' '}
          <strong>{confirmRestoreItem?.name}</strong>
          {confirmRestoreItem?.parent_label ? ` (${confirmRestoreItem.parent_label})` : ''}{' '}
          kembali ke daftar aktif. Data turunan yang dihapus terpisah tidak ikut dipulihkan
          otomatis.
        </p>
        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-secondary"
            autoFocus
            disabled={busyAction !== null}
            onClick={() => setConfirmRestoreItem(null)}
          >
            Batal
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={busyAction !== null}
            onClick={() => void handleConfirmRestoreTrash()}
          >
            {busyAction ? 'Memulihkan…' : 'Pulihkan'}
          </button>
        </div>
      </ModalDialog>

      <ModalDialog
        open={Boolean(confirmPurgeItem)}
        titleId="purge-confirm-title"
        onClose={() => setConfirmPurgeItem(null)}
        busy={busyAction !== null}
      >
        <h2 id="purge-confirm-title">Hapus Permanen Data?</h2>
        <p className="text-body text-secondary">
          Anda akan memusnahkan permanen {confirmPurgeItem?.entity_label}{' '}
          <strong>{confirmPurgeItem?.name}</strong> dari basis data. Berbeda dengan pemindahan ke
          Data Terhapus, tindakan ini tidak dapat dipulihkan kembali.
        </p>
        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-secondary"
            autoFocus
            disabled={busyAction !== null}
            onClick={() => setConfirmPurgeItem(null)}
          >
            Batal
          </button>
          <button
            type="button"
            className="btn btn-danger"
            disabled={busyAction !== null}
            onClick={() => void handleForceDeleteTrash()}
          >
            {busyAction ? 'Memusnahkan…' : 'Ya, Hapus Permanen'}
          </button>
        </div>
      </ModalDialog>
    </AdminLayout>
  );
}
