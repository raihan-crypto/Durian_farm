import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { apiClient, ApiError } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { AdminLayout } from '../components/AdminLayout';
import type {
  GardenItem,
  HarvestRecordItem,
  HarvestSeasonItem,
  HarvestSessionItem,
  HarvestSummaryPayload,
  TreeItem,
} from '../types/api';
import { formatDateId, formatDecimalId, formatNumberId } from '../utils/format';

interface HarvestPageProps {
  searchQuery?: string;
  onNavigate: (path: string) => void;
}

type HarvestTab = 'sessions' | 'seasons' | 'reports';

function parseHarvestTab(searchQuery?: string): HarvestTab {
  const params = new URLSearchParams(searchQuery ?? '');
  const t = params.get('tab');
  if (t === 'seasons') return 'seasons';
  if (t === 'reports') return 'reports';
  return 'sessions';
}

const GROUP_BY_OPTIONS = [
  { value: 'garden', label: 'Per Kebun' },
  { value: 'block', label: 'Per Blok' },
  { value: 'village', label: 'Per Desa' },
  { value: 'variety', label: 'Per Varietas' },
  { value: 'season', label: 'Per Musim Panen' },
  { value: 'session', label: 'Per Sesi Panen' },
  { value: 'tree', label: 'Per Pohon' },
];

export function HarvestPage({ searchQuery, onNavigate }: HarvestPageProps) {
  const { roles, permissions } = useAuth();
  const canManage = roles.includes('super_admin') || permissions.includes('harvest.manage');
  const canRecord =
    roles.includes('super_admin') ||
    permissions.includes('harvest.record') ||
    permissions.includes('harvest.manage');
  const canExport = roles.includes('super_admin') || permissions.includes('reports.export');

  const [tab, setTab] = useState<HarvestTab>(() => parseHarvestTab(searchQuery));
  const [selectedSessionFilterId, setSelectedSessionFilterId] = useState('');

  useEffect(() => {
    setTab(parseHarvestTab(searchQuery));
  }, [searchQuery]);
  const [gardens, setGardens] = useState<GardenItem[]>([]);
  const [trees, setTrees] = useState<TreeItem[]>([]);
  const [seasons, setSeasons] = useState<HarvestSeasonItem[]>([]);
  const [sessions, setSessions] = useState<HarvestSessionItem[]>([]);
  const [records, setRecords] = useState<HarvestRecordItem[]>([]);
  const [summary, setSummary] = useState<HarvestSummaryPayload | null>(null);

  // Report filters
  const [groupBy, setGroupBy] = useState('garden');
  const [filterGardenId, setFilterGardenId] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Modals: Season, Session, Record
  const [showSeasonModal, setShowSeasonModal] = useState(false);
  const [seasonGardenId, setSeasonGardenId] = useState('');
  const [seasonName, setSeasonName] = useState('');
  const [seasonStart, setSeasonStart] = useState(() => new Date().toISOString().slice(0, 10));
  const [seasonEnd, setSeasonEnd] = useState('');
  const [seasonStatus, setSeasonStatus] = useState('active');

  const [showSessionModal, setShowSessionModal] = useState(false);
  const [sessionSeasonId, setSessionSeasonId] = useState('');
  const [sessionDate, setSessionDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [sessionName, setSessionName] = useState('');
  const [sessionNotes, setSessionNotes] = useState('');

  const [showRecordModal, setShowRecordModal] = useState(false);
  const [recSessionId, setRecSessionId] = useState('');
  const [recTreeId, setRecTreeId] = useState('');
  const [recFruitCount, setRecFruitCount] = useState('');
  const [recWeightKg, setRecWeightKg] = useState('');
  const [recNotes, setRecNotes] = useState('');
  const [useGradeDetails, setUseGradeDetails] = useState(false);
  const [gradeRows, setGradeRows] = useState<
    Array<{ fruit_grade: string; fruit_count: string; weight_kg: string }>
  >([{ fruit_grade: 'Grade A', fruit_count: '', weight_kg: '' }]);

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      apiClient.gardens({ per_page: 100 }, controller.signal).catch(() => null),
      apiClient.trees({ per_page: 100 }, controller.signal).catch(() => null),
      apiClient.harvestSeasons({ per_page: 100 }, controller.signal).catch(() => null),
      apiClient.harvestSessions({ per_page: 100 }, controller.signal).catch(() => null),
    ]).then(([gRes, tRes, seaRes, sesRes]) => {
      if (!controller.signal.aborted) {
        setGardens(gRes?.items ?? []);
        setTrees(tRes?.items ?? []);
        setSeasons(seaRes?.items ?? []);
        setSessions(sesRes?.items ?? []);
      }
    });
    return () => controller.abort();
  }, []);

  const loadData = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      try {
        if (tab === 'seasons') {
          const res = await apiClient.harvestSeasons({ garden_id: filterGardenId || undefined, per_page: 30 }, signal);
          if (!signal?.aborted) setSeasons(res?.items ?? []);
        } else if (tab === 'sessions') {
          // Sesi Panen sekaligus memuat Data Hasil Panen dalam konteks yang sama (PRD §5.1, §5.3, §9.4)
          const [sesRes, recRes] = await Promise.all([
            apiClient.harvestSessions({ garden_id: filterGardenId || undefined, per_page: 30 }, signal),
            apiClient.harvestRecords({ garden_id: filterGardenId || undefined, per_page: 50 }, signal),
          ]);
          if (!signal?.aborted) {
            setSessions(sesRes?.items ?? []);
            setRecords(recRes?.items ?? []);
          }
        } else {
          const res = await apiClient.harvestSummary(
            {
              group_by: groupBy,
              garden_id: filterGardenId || undefined,
              from_date: fromDate || undefined,
              to_date: toDate || undefined,
            },
            signal,
          );
          if (!signal?.aborted) setSummary(res ?? null);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (!signal?.aborted) {
          setError(err instanceof ApiError ? err.message : 'Gagal memuat data panen.');
        }
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [tab, groupBy, filterGardenId, fromDate, toDate],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadData(controller.signal);
    return () => controller.abort();
  }, [loadData]);

  // Contextual tree filtering: chosen session limits trees to the session's garden (PRODUCT_DESIGN_SPEC §1.6 & §8)
  const selectedSessionObj = useMemo(
    () => sessions.find((s) => s.id === recSessionId) ?? null,
    [sessions, recSessionId],
  );

  const contextualTrees = useMemo(() => {
    if (!selectedSessionObj) return trees;
    return trees.filter((t) => t.garden_id === selectedSessionObj.garden_id);
  }, [trees, selectedSessionObj]);

  async function handleCreateSeason(e: FormEvent) {
    e.preventDefault();
    if (!seasonGardenId || !seasonName.trim() || !seasonStart) {
      setFormError('Kebun, nama musim, dan tanggal mulai wajib diisi.');
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      await apiClient.createHarvestSeason({
        garden_id: seasonGardenId,
        name: seasonName.trim(),
        start_date: seasonStart,
        end_date: seasonEnd || null,
        status: seasonStatus,
      });
      setShowSeasonModal(false);
      setSeasonName('');
      setFeedback('Musim panen baru berhasil disimpan.');
      void loadData();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Gagal membuat musim panen.');
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateSession(e: FormEvent) {
    e.preventDefault();
    const targetSeason = seasons.find((s) => s.id === sessionSeasonId);
    if (!targetSeason || !sessionDate) {
      setFormError('Pilih musim panen dan tanggal sesi panen.');
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      await apiClient.createHarvestSession({
        season_id: targetSeason.id,
        garden_id: targetSeason.garden_id,
        harvest_date: sessionDate,
        session_name: sessionName.trim() || undefined,
        notes: sessionNotes.trim() || undefined,
      });
      setShowSessionModal(false);
      setSessionName('');
      setSessionNotes('');
      setFeedback('Sesi panen baru berhasil ditambahkan.');
      void loadData();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Gagal membuat sesi panen.');
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateRecord(e: FormEvent) {
    e.preventDefault();
    if (!recSessionId || !recTreeId) {
      setFormError('Pilih sesi panen dan pohon yang dipanen.');
      return;
    }

    const totalFruitsNum = Number(recFruitCount);
    const totalWeightNum = Number(recWeightKg);

    const parsedGrades = useGradeDetails
      ? gradeRows
          .filter((g) => g.fruit_count !== '' || g.weight_kg !== '')
          .map((g) => ({
            fruit_grade: g.fruit_grade.trim() || 'Umum',
            fruit_count: Number(g.fruit_count) || 0,
            weight_kg: Number(g.weight_kg) || 0,
          }))
      : [];

    if (!useGradeDetails && (!recFruitCount || !recWeightKg)) {
      setFormError('Isi jumlah buah dan berat total panen.');
      return;
    }

    if (useGradeDetails && parsedGrades.length > 0 && recFruitCount && recWeightKg) {
      const sumFruits = parsedGrades.reduce((s, g) => s + g.fruit_count, 0);
      const sumWeight = parsedGrades.reduce((s, g) => s + g.weight_kg, 0);
      if (sumFruits !== totalFruitsNum || Math.abs(sumWeight - totalWeightNum) > 0.05) {
        setFormError(
          `Total rincian grade (${sumFruits} buah, ${formatDecimalId(sumWeight)} kg) harus cocok dengan jumlah total (${totalFruitsNum} buah, ${formatDecimalId(totalWeightNum)} kg).`,
        );
        return;
      }
    }

    setSaving(true);
    setFormError(null);
    try {
      await apiClient.createHarvestRecord({
        session_id: recSessionId,
        tree_id: recTreeId,
        fruit_count: recFruitCount ? totalFruitsNum : undefined,
        total_weight_kg: recWeightKg ? totalWeightNum : undefined,
        notes: recNotes.trim() || undefined,
        details: parsedGrades.length > 0 ? parsedGrades : undefined,
      });
      setShowRecordModal(false);
      setRecFruitCount('');
      setRecWeightKg('');
      setRecNotes('');
      setFeedback('Catatan hasil panen per pohon berhasil disimpan.');
      void loadData();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Gagal menyimpan hasil panen.');
    } finally {
      setSaving(false);
    }
  }

  async function handleExportCsv() {
    setExporting(true);
    setError(null);
    try {
      const csv = await apiClient.exportHarvestCsv({
        garden_id: filterGardenId || undefined,
        from_date: fromDate || undefined,
        to_date: toDate || undefined,
      });
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `laporan-panen-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setFeedback('File laporan CSV berhasil disiapkan dan diunduh.');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal mengekspor laporan CSV.');
    } finally {
      setExporting(false);
    }
  }

  const reportTotals = summary?.totals ?? {
    total_records: summary?.total_records ?? 0,
    total_fruits: summary?.total_fruits ?? 0,
    total_weight_kg: summary?.total_weight_kg ?? 0,
    total_trees_harvested: 0,
    average_weight_per_fruit_kg: 0,
  };

  const visibleRecords = selectedSessionFilterId
    ? records.filter((r) => r.session_id === selectedSessionFilterId || r.session?.id === selectedSessionFilterId)
    : records;

  return (
    <AdminLayout
      activePage={tab === 'seasons' ? 'harvest-seasons' : 'harvest-sessions'}
      breadcrumbTitle={tab === 'seasons' ? 'Musim Panen' : tab === 'reports' ? 'Laporan Panen' : 'Sesi Panen'}
      onNavigate={onNavigate}
      topbarActions={
        <div className="row-actions">
          {tab === 'sessions' && canRecord && (
            <>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setFormError(null);
                  setSessionSeasonId(seasons.length === 1 ? seasons[0].id : sessionSeasonId);
                  setShowSessionModal(true);
                }}
              >
                Buat sesi panen
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setFormError(null);
                  setRecSessionId(
                    selectedSessionFilterId || (sessions.length === 1 ? sessions[0].id : recSessionId),
                  );
                  setShowRecordModal(true);
                }}
              >
                Catat hasil panen
              </button>
            </>
          )}
          {tab === 'seasons' && canManage && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setFormError(null);
                setSeasonGardenId(gardens.length === 1 ? gardens[0].id : filterGardenId);
                setShowSeasonModal(true);
              }}
            >
              Buat musim panen
            </button>
          )}
          {tab === 'reports' && canExport && (
            <button
              type="button"
              className="btn btn-primary"
              disabled={exporting}
              onClick={() => void handleExportCsv()}
            >
              {exporting ? 'Menyiapkan CSV…' : 'Ekspor CSV'}
            </button>
          )}
        </div>
      }
    >
      <section className="card">
        <div className="page-header-row">
          <div>
            <h1 className="page-title">
              {tab === 'seasons' ? 'Musim Panen' : tab === 'reports' ? 'Laporan Produktivitas Panen' : 'Sesi Panen & Data Hasil Panen'}
            </h1>
            <p className="text-body text-secondary">
              {tab === 'seasons'
                ? 'Kelola periode musim panen aktif dan terencana untuk setiap kebun.'
                : 'Kelola sesi panen kebun sekaligus rincian data hasil panen per pohon dalam satu konteks.'}
            </p>
          </div>
          <div className="toolbar-controls">
            <select
              aria-label="Filter kebun"
              className="field-input filter-select"
              value={filterGardenId}
              onChange={(e) => {
                setFilterGardenId(e.target.value);
                setSelectedSessionFilterId('');
              }}
            >
              <option value="">Semua Kebun</option>
              {gardens.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="tab-strip" role="tablist" aria-label="Bagian panen">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'sessions'}
            className={tab === 'sessions' ? 'tab-btn is-active' : 'tab-btn'}
            onClick={() => onNavigate('/harvest?tab=sessions')}
          >
            Sesi &amp; Hasil Panen
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'seasons'}
            className={tab === 'seasons' ? 'tab-btn is-active' : 'tab-btn'}
            onClick={() => onNavigate('/harvest?tab=seasons')}
          >
            Musim Panen
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'reports'}
            className={tab === 'reports' ? 'tab-btn is-active' : 'tab-btn'}
            onClick={() => onNavigate('/harvest?tab=reports')}
          >
            Laporan &amp; Ekspor
          </button>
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
            Memuat data panen…
          </p>
        ) : tab === 'seasons' ? (
          seasons.length === 0 ? (
            <div className="empty-state" style={{ marginTop: 20 }}>
              <strong>Belum ada musim panen</strong>
              <p>Buat musim panen terlebih dahulu untuk mengelompokkan sesi panen kebun.</p>
            </div>
          ) : (
            <div className="table-wrap" style={{ marginTop: 20 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Nama Musim</th>
                    <th>Kebun</th>
                    <th>Periode</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {seasons.map((s) => (
                    <tr key={s.id}>
                      <td><strong>{s.name}</strong></td>
                      <td>{s.garden?.name ?? '-'}</td>
                      <td>
                        {s.start_date ? formatDateId(s.start_date) : '-'} —{' '}
                        {s.end_date ? formatDateId(s.end_date) : 'Berjalan'}
                      </td>
                      <td>
                        <span
                          className={
                            s.status === 'active'
                              ? 'status-badge status-badge--success'
                              : 'status-badge'
                          }
                        >
                          <span>
                            {s.status === 'active'
                              ? 'Aktif'
                              : s.status === 'planned'
                                ? 'Direncanakan'
                                : 'Selesai'}
                          </span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : tab === 'sessions' ? (
          <div style={{ marginTop: 20, display: 'grid', gap: 28 }}>
            <div>
              <h2 className="panel-heading">Daftar Sesi Panen</h2>
              <p className="panel-sub">
                Pilih salah satu sesi untuk menyaring rincian Data Hasil Panen di bawahnya.
              </p>
              {sessions.length === 0 ? (
                <div className="empty-state">
                  <strong>Belum ada sesi panen</strong>
                  <p>Tambahkan sesi panen pada musim aktif sebelum mencatat hasil tiap pohon.</p>
                </div>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Tanggal Sesi</th>
                        <th>Nama Sesi</th>
                        <th>Kebun &amp; Musim</th>
                        <th>Ringkasan Hasil</th>
                        <th>Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sessions.map((s) => {
                        const isSelected = selectedSessionFilterId === s.id;
                        return (
                          <tr key={s.id}>
                            <td>{formatDateId(s.harvest_date)}</td>
                            <td>
                              <strong>{s.session_name || 'Sesi Panen'}</strong>
                            </td>
                            <td>
                              <div>{s.garden?.name ?? '-'}</div>
                              <div className="text-sm text-secondary">{s.season?.name ?? '-'}</div>
                            </td>
                            <td>
                              {s.total_weight_kg != null
                                ? `${formatDecimalId(s.total_weight_kg)} kg (${formatNumberId(s.total_fruits ?? 0)} buah)`
                                : `${formatNumberId(s.records_count ?? 0)} catatan`}
                            </td>
                            <td>
                              <button
                                type="button"
                                className={
                                  isSelected
                                    ? 'btn btn-primary btn-compact'
                                    : 'btn btn-secondary btn-compact'
                                }
                                onClick={() =>
                                  setSelectedSessionFilterId(isSelected ? '' : s.id)
                                }
                              >
                                {isSelected ? 'Menampilkan hasil' : 'Lihat hasil sesi'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div style={{ paddingTop: 20, borderTop: '1px solid var(--divider)' }}>
              <div className="page-header-row" style={{ marginBottom: 12 }}>
                <div>
                  <h2 className="panel-heading">Data Hasil Panen</h2>
                  <p className="panel-sub" style={{ marginBottom: 0 }}>
                    {selectedSessionFilterId
                      ? `Menampilkan hasil panen pada sesi terpilih (${formatNumberId(visibleRecords.length)} pohon).`
                      : `Menampilkan seluruh catatan hasil panen per pohon (${formatNumberId(visibleRecords.length)} catatan).`}
                  </p>
                </div>
                {selectedSessionFilterId && (
                  <button
                    type="button"
                    className="text-link-btn"
                    onClick={() => setSelectedSessionFilterId('')}
                  >
                    Tampilkan semua sesi
                  </button>
                )}
              </div>

              {visibleRecords.length === 0 ? (
                <div className="empty-state">
                  <strong>Belum ada catatan hasil panen</strong>
                  <p>
                    Tekan Catat hasil panen untuk menyimpan jumlah buah dan berat panen per pohon
                    pada sesi yang sesuai.
                  </p>
                </div>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Tanggal</th>
                        <th>Pohon</th>
                        <th>Kebun</th>
                        <th>Jumlah Buah</th>
                        <th>Total Berat (kg)</th>
                        <th>Rata-rata</th>
                        <th>Catatan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleRecords.map((r) => (
                        <tr key={r.id}>
                          <td>
                            {r.session?.harvest_date ? formatDateId(r.session.harvest_date) : '-'}
                          </td>
                          <td>
                            <strong>{r.tree?.tree_name || r.tree?.tree_code || '-'}</strong>
                            {r.tree?.variety_name && (
                              <div className="text-sm text-secondary">{r.tree.variety_name}</div>
                            )}
                          </td>
                          <td>{r.garden?.name ?? '-'}</td>
                          <td>{formatNumberId(r.fruit_count)} buah</td>
                          <td>
                            <strong>{formatDecimalId(r.total_weight_kg)} kg</strong>
                          </td>
                          <td>
                            {r.average_weight_per_fruit_kg
                              ? `${formatDecimalId(r.average_weight_per_fruit_kg)} kg/buah`
                              : '-'}
                          </td>
                          <td>{r.notes || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div style={{ marginTop: 20, display: 'grid', gap: 18 }}>
            <div className="filter-panel" style={{ marginTop: 0 }}>
              <div className="field">
                <label htmlFor="hr-group" className="field-label">Kelompokkan Menurut</label>
                <select
                  id="hr-group"
                  className="field-input"
                  value={groupBy}
                  onChange={(e) => setGroupBy(e.target.value)}
                >
                  {GROUP_BY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="hr-from" className="field-label">Dari Tanggal</label>
                <input
                  id="hr-from"
                  type="date"
                  className="field-input"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="hr-to" className="field-label">Sampai Tanggal</label>
                <input
                  id="hr-to"
                  type="date"
                  className="field-input"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                />
              </div>
            </div>

            {/* Active filter summary before export per PRODUCT_DESIGN_SPEC §8 */}
            <p className="text-sm text-secondary" style={{ margin: 0 }}>
              Filter aktif ekspor &amp; laporan:{' '}
              <strong>
                {filterGardenId
                  ? gardens.find((g) => g.id === filterGardenId)?.name || 'Kebun dipilih'
                  : 'Semua kebun dalam cakupan'}
              </strong>
              {fromDate || toDate ? ` • Periode ${fromDate || 'awal'} s/d ${toDate || 'kini'}` : ' • Seluruh periode'}
            </p>

            <div className="meta-grid">
              <div className="meta-tile">
                <span className="meta-tile-label">Total Catatan Panen</span>
                <span className="meta-tile-value">{formatNumberId(reportTotals.total_records ?? 0)}</span>
              </div>
              <div className="meta-tile">
                <span className="meta-tile-label">Pohon Terpanen</span>
                <span className="meta-tile-value">
                  {formatNumberId(reportTotals.total_trees_harvested ?? 0)} pohon
                </span>
              </div>
              <div className="meta-tile">
                <span className="meta-tile-label">Total Buah</span>
                <span className="meta-tile-value">
                  {formatNumberId(reportTotals.total_fruits ?? 0)} buah
                </span>
              </div>
              <div className="meta-tile">
                <span className="meta-tile-label">Total Berat</span>
                <span className="meta-tile-value">
                  {formatDecimalId(reportTotals.total_weight_kg ?? 0)} kg
                </span>
              </div>
            </div>

            {summary?.breakdown && summary.breakdown.length > 0 ? (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>{GROUP_BY_OPTIONS.find((g) => g.value === groupBy)?.label || 'Kelompok'}</th>
                      <th>Pohon</th>
                      <th>Jumlah Buah</th>
                      <th>Total Berat (kg)</th>
                      <th>Rata-rata / Buah</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.breakdown.map((row, idx) => (
                      <tr key={row.id || idx}>
                        <td><strong>{row.label}</strong></td>
                        <td>{formatNumberId(row.total_trees)}</td>
                        <td>{formatNumberId(row.total_fruits)} buah</td>
                        <td><strong>{formatDecimalId(row.total_weight_kg)} kg</strong></td>
                        <td>{formatDecimalId(row.average_weight_per_fruit_kg)} kg</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-state">
                <strong>Belum ada data laporan pada filter ini</strong>
                <p>Sesuaikan filter tanggal/kebun atau catat hasil panen terlebih dahulu.</p>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Modal Buat Musim Panen */}
      {showSeasonModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="sea-title">
          <div className="modal-card modal-card--wide">
            <h2 id="sea-title">Buat Musim Panen</h2>
            {formError && (
              <div className="alert-box alert-box--error" role="alert">
                <span className="alert-icon" aria-hidden="true">!</span>
                <span>{formError}</span>
              </div>
            )}
            <form onSubmit={handleCreateSeason} className="auth-form">
              <div className="field">
                <label htmlFor="hs-garden" className="field-label">Kebun</label>
                <select
                  id="hs-garden"
                  className="field-input"
                  value={seasonGardenId}
                  onChange={(e) => setSeasonGardenId(e.target.value)}
                >
                  <option value="">-- Pilih kebun --</option>
                  {gardens.map((g) => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="hs-name" className="field-label">Nama Musim Panen</label>
                <input
                  id="hs-name"
                  type="text"
                  className="field-input"
                  value={seasonName}
                  onChange={(e) => setSeasonName(e.target.value)}
                  placeholder="Contoh: Musim Panen Raya 2026"
                />
              </div>
              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="hs-start" className="field-label">Tanggal Mulai</label>
                  <input
                    id="hs-start"
                    type="date"
                    className="field-input"
                    value={seasonStart}
                    onChange={(e) => setSeasonStart(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="hs-end" className="field-label">Tanggal Selesai (Opsional)</label>
                  <input
                    id="hs-end"
                    type="date"
                    className="field-input"
                    value={seasonEnd}
                    onChange={(e) => setSeasonEnd(e.target.value)}
                  />
                </div>
              </div>
              <div className="field">
                <label htmlFor="hs-status" className="field-label">Status Musim</label>
                <select
                  id="hs-status"
                  className="field-input"
                  value={seasonStatus}
                  onChange={(e) => setSeasonStatus(e.target.value)}
                >
                  <option value="planned">Direncanakan</option>
                  <option value="active">Aktif</option>
                  <option value="completed">Selesai</option>
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" disabled={saving} onClick={() => setShowSeasonModal(false)}>
                  Batal
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Menyimpan…' : 'Simpan musim'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Buat Sesi Panen */}
      {showSessionModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="ses-title">
          <div className="modal-card modal-card--wide">
            <h2 id="ses-title">Buat Sesi Panen</h2>
            {formError && (
              <div className="alert-box alert-box--error" role="alert">
                <span className="alert-icon" aria-hidden="true">!</span>
                <span>{formError}</span>
              </div>
            )}
            <form onSubmit={handleCreateSession} className="auth-form">
              <div className="field">
                <label htmlFor="hse-season" className="field-label">Musim Panen</label>
                <select
                  id="hse-season"
                  className="field-input"
                  value={sessionSeasonId}
                  onChange={(e) => setSessionSeasonId(e.target.value)}
                >
                  <option value="">-- Pilih musim panen --</option>
                  {seasons.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} {s.garden?.name ? `— ${s.garden.name}` : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="hse-date" className="field-label">Tanggal Panen</label>
                  <input
                    id="hse-date"
                    type="date"
                    className="field-input"
                    value={sessionDate}
                    onChange={(e) => setSessionDate(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="hse-name" className="field-label">Nama Sesi (Opsional)</label>
                  <input
                    id="hse-name"
                    type="text"
                    className="field-input"
                    value={sessionName}
                    onChange={(e) => setSessionName(e.target.value)}
                    placeholder="Contoh: Petik Pagi Tahap 1"
                  />
                </div>
              </div>
              <div className="field">
                <label htmlFor="hse-notes" className="field-label">Catatan (Opsional)</label>
                <input
                  id="hse-notes"
                  type="text"
                  className="field-input"
                  value={sessionNotes}
                  onChange={(e) => setSessionNotes(e.target.value)}
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" disabled={saving} onClick={() => setShowSessionModal(false)}>
                  Batal
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Menyimpan…' : 'Simpan sesi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Catat Hasil Panen */}
      {showRecordModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="rec-title">
          <div className="modal-card modal-card--wide">
            <h2 id="rec-title">Catat Hasil Panen Pohon</h2>
            <p className="text-sm text-secondary">
              Pilih sesi panen terlebih dahulu agar daftar pohon dibatasi ke kebun sesi tersebut.
            </p>
            {formError && (
              <div className="alert-box alert-box--error" role="alert">
                <span className="alert-icon" aria-hidden="true">!</span>
                <span>{formError}</span>
              </div>
            )}
            <form onSubmit={handleCreateRecord} className="auth-form">
              <div className="field">
                <label htmlFor="hrc-session" className="field-label">Sesi Panen</label>
                <select
                  id="hrc-session"
                  className="field-input"
                  value={recSessionId}
                  onChange={(e) => {
                    setRecSessionId(e.target.value);
                    setRecTreeId('');
                  }}
                >
                  <option value="">-- Pilih sesi panen --</option>
                  {sessions.map((s) => (
                    <option key={s.id} value={s.id}>
                      {formatDateId(s.harvest_date)} — {s.session_name || 'Sesi'} ({s.garden?.name ?? 'Kebun'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="hrc-tree" className="field-label">Pohon Durian</label>
                <select
                  id="hrc-tree"
                  className="field-input"
                  value={recTreeId}
                  onChange={(e) => setRecTreeId(e.target.value)}
                >
                  <option value="">-- Pilih pohon --</option>
                  {contextualTrees.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.tree_name || t.tree_code} ({t.variety?.name ?? 'Varietas belum diisi'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="hrc-fruits" className="field-label">Jumlah Buah Total</label>
                  <input
                    id="hrc-fruits"
                    type="number"
                    min="0"
                    step="1"
                    className="field-input"
                    value={recFruitCount}
                    onChange={(e) => setRecFruitCount(e.target.value)}
                    placeholder="Contoh: 12"
                  />
                </div>
                <div className="field">
                  <label htmlFor="hrc-weight" className="field-label">Berat Total (kg)</label>
                  <input
                    id="hrc-weight"
                    type="number"
                    min="0"
                    step="0.01"
                    className="field-input"
                    value={recWeightKg}
                    onChange={(e) => setRecWeightKg(e.target.value)}
                    placeholder="Contoh: 28.5"
                  />
                </div>
              </div>

              <label className="checkbox-item">
                <input
                  type="checkbox"
                  checked={useGradeDetails}
                  onChange={(e) => setUseGradeDetails(e.target.checked)}
                />
                <span>Tambahkan rincian kualitas / grade buah (opsional)</span>
              </label>

              {useGradeDetails && (
                <div className="card-raised" style={{ display: 'grid', gap: 8 }}>
                  <div className="field-label-row">
                    <span className="field-label">Rincian Grade</span>
                    <button
                      type="button"
                      className="text-link-btn"
                      onClick={() =>
                        setGradeRows((prev) => [
                          ...prev,
                          { fruit_grade: `Grade ${String.fromCharCode(65 + prev.length)}`, fruit_count: '', weight_kg: '' },
                        ])
                      }
                    >
                      + Tambah grade
                    </button>
                  </div>
                  {gradeRows.map((g, idx) => (
                    <div key={idx} className="product-row-3">
                      <input
                        type="text"
                        className="field-input"
                        placeholder="Grade"
                        value={g.fruit_grade}
                        onChange={(e) =>
                          setGradeRows((prev) =>
                            prev.map((row, i) => (i === idx ? { ...row, fruit_grade: e.target.value } : row)),
                          )
                        }
                      />
                      <input
                        type="number"
                        min="0"
                        step="1"
                        className="field-input"
                        placeholder="Buah"
                        value={g.fruit_count}
                        onChange={(e) =>
                          setGradeRows((prev) =>
                            prev.map((row, i) => (i === idx ? { ...row, fruit_count: e.target.value } : row)),
                          )
                        }
                      />
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        className="field-input"
                        placeholder="Berat (kg)"
                        value={g.weight_kg}
                        onChange={(e) =>
                          setGradeRows((prev) =>
                            prev.map((row, i) => (i === idx ? { ...row, weight_kg: e.target.value } : row)),
                          )
                        }
                      />
                    </div>
                  ))}
                </div>
              )}

              <div className="field">
                <label htmlFor="hrc-notes" className="field-label">Catatan (Opsional)</label>
                <input
                  id="hrc-notes"
                  type="text"
                  className="field-input"
                  value={recNotes}
                  onChange={(e) => setRecNotes(e.target.value)}
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" disabled={saving} onClick={() => setShowRecordModal(false)}>
                  Batal
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Menyimpan…' : 'Simpan panen'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
