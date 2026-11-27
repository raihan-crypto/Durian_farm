import { useCallback, useEffect, useMemo, useState } from 'react';
import { apiClient, ApiError } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { AdminLayout } from '../components/AdminLayout';
import { QrCodeModal } from '../components/QrCodeModal';
import { ROUTES } from '../router';
import type {
  BatchQrResponse,
  BlockItem,
  GardenItem,
  PaginationMeta,
  TreeItem,
  VillageItem,
} from '../types/api';
import { formatNumberId } from '../utils/format';

interface QrCodesPageProps {
  onNavigate: (path: string) => void;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Dedicated QR Code Management & Bulk Operations Studio
 * per PRD_SISTEM_DURIAN_FARM §4.4, §4.10, BUSINESS_RULES_PRODUCT_DRAFT §5, and PRODUCT_DESIGN_SPEC §6:
 * - Separate admin/manager workspace for QR inspection, print-sheet generation, and batch operations
 *   (not cluttering the tree creation form).
 * - Shows clear scope before running batch operations and reports per-item outcomes without exposing raw secret tokens.
 */
export function QrCodesPage({ onNavigate }: QrCodesPageProps) {
  const { roles, permissions } = useAuth();
  const isAdmin = roles.includes('super_admin') || roles.includes('admin');
  const canManage = roles.includes('super_admin') || permissions.includes('trees.manage');

  const [trees, setTrees] = useState<TreeItem[]>([]);
  const [villages, setVillages] = useState<VillageItem[]>([]);
  const [blocks, setBlocks] = useState<BlockItem[]>([]);
  const [gardens, setGardens] = useState<GardenItem[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    current_page: 1,
    last_page: 1,
    per_page: 20,
    total: 0,
  });

  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [villageId, setVillageId] = useState('');
  const [blockId, setBlockId] = useState('');
  const [gardenId, setGardenId] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Selected trees for targeted print sheet or batch action
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [activeQrTree, setActiveQrTree] = useState<TreeItem | null>(null);

  // Batch operation dialog & result report
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [batchMode, setBatchMode] = useState<'ensure' | 'regenerate'>('ensure');
  const [runningBatch, setRunningBatch] = useState(false);
  const [printingSheet, setPrintingSheet] = useState(false);
  const [batchReport, setBatchReport] = useState<BatchQrResponse | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setAppliedSearch(search.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      apiClient.villages({ per_page: 100 }, controller.signal).catch(() => null),
      apiClient.blocks({ per_page: 100 }, controller.signal).catch(() => null),
      apiClient.gardens({ per_page: 100 }, controller.signal).catch(() => null),
    ]).then(([vRes, bRes, gRes]) => {
      if (!controller.signal.aborted) {
        setVillages(vRes?.items ?? []);
        setBlocks(bRes?.items ?? []);
        setGardens(gRes?.items ?? []);
      }
    });
    return () => controller.abort();
  }, []);

  const filteredBlocks = useMemo(
    () => (villageId ? blocks.filter((b) => b.village_id === villageId) : blocks),
    [blocks, villageId],
  );

  const filteredGardens = useMemo(
    () =>
      gardens.filter((g) => {
        if (blockId && g.block_id !== blockId) return false;
        if (villageId && g.block?.village_id && g.block.village_id !== villageId) return false;
        return true;
      }),
    [gardens, blockId, villageId],
  );

  const loadTrees = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      try {
        const res = await apiClient.trees(
          {
            search: appliedSearch || undefined,
            village_id: villageId || undefined,
            block_id: blockId || undefined,
            garden_id: gardenId || undefined,
            page,
            per_page: 20,
          },
          signal,
        );
        if (!signal?.aborted) {
          setTrees(res?.items ?? []);
          if (res?.pagination) setPagination(res.pagination);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (!signal?.aborted) {
          setError(err instanceof ApiError ? err.message : 'Gagal memuat daftar QR pohon.');
        }
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [appliedSearch, villageId, blockId, gardenId, page],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadTrees(controller.signal);
    return () => controller.abort();
  }, [loadTrees]);

  const scopeSummaryLabel = useMemo(() => {
    if (selectedIds.size > 0) {
      return `${formatNumberId(selectedIds.size)} pohon yang dipilih`;
    }
    const parts: string[] = [];
    if (gardenId) {
      const g = gardens.find((x) => x.id === gardenId);
      if (g) parts.push(`Kebun ${g.name}`);
    } else if (blockId) {
      const b = blocks.find((x) => x.id === blockId);
      if (b) parts.push(`Blok ${b.name}`);
    } else if (villageId) {
      const v = villages.find((x) => x.id === villageId);
      if (v) parts.push(`Desa ${v.name}`);
    }
    return parts.length > 0 ? parts.join(' • ') : 'Seluruh pohon dalam cakupan akses (maks. 200 per batch)';
  }, [selectedIds, gardenId, blockId, villageId, gardens, blocks, villages]);

  function toggleSelect(treeId: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(treeId)) next.delete(treeId);
      else next.add(treeId);
      return next;
    });
  }

  function toggleSelectAllVisible() {
    const allSelected = trees.length > 0 && trees.every((t) => selectedIds.has(t.id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const t of trees) {
        if (allSelected) next.delete(t.id);
        else next.add(t.id);
      }
      return next;
    });
  }

  async function handleRunBatch() {
    setRunningBatch(true);
    setError(null);
    try {
      const report = await apiClient.batchTreeQrCodes({
        mode: batchMode,
        village_id: selectedIds.size === 0 ? villageId || undefined : undefined,
        block_id: selectedIds.size === 0 ? blockId || undefined : undefined,
        garden_id: selectedIds.size === 0 ? gardenId || undefined : undefined,
        tree_ids: selectedIds.size > 0 ? Array.from(selectedIds) : undefined,
        include_svg: false,
      });
      setBatchReport(report);
      setShowBatchModal(false);
      setFeedback(
        `Operasi selesai: ${report.summary.created} baru dibuat, ${report.summary.regenerated} diregenerasi, ${report.summary.existing} sudah siap, ${report.summary.failed} gagal.`,
      );
      void loadTrees();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Operasi QR massal gagal dijalankan.');
    } finally {
      setRunningBatch(false);
    }
  }

  async function handlePrintLabelSheet() {
    setPrintingSheet(true);
    setError(null);
    try {
      const targetTreeIds =
        selectedIds.size > 0 ? Array.from(selectedIds) : trees.map((t) => t.id);
      if (targetTreeIds.length === 0) {
        setError('Pilih minimal satu pohon atau tampilkan daftar pohon terlebih dahulu.');
        return;
      }

      const res = await apiClient.batchTreeQrCodes({
        mode: 'ensure',
        tree_ids: targetTreeIds.slice(0, 60),
        include_svg: true,
        size: 200,
      });

      const win = window.open('', '_blank', 'width=960,height=820');
      if (!win) {
        setError('Jendela cetak diblokir peramban. Izinkan pop-up untuk membuka lembar label QR.');
        return;
      }

      const cardsHtml = res.items
        .filter((it) => it.svg)
        .map(
          (it) => `
          <article class="label-card">
            <p class="label-garden">${escapeHtml(it.garden_name || 'Durian Farm')}</p>
            <div class="label-qr">${it.svg}</div>
            <h2 class="label-title">${escapeHtml(it.tree_name || it.tree_code)}</h2>
            ${it.variety_name ? `<p class="label-sub">${escapeHtml(it.variety_name)}</p>` : ''}
            <p class="label-code">${escapeHtml(it.tree_identity_number || it.tree_code)}</p>
          </article>`,
        )
        .join('');

      win.document.write(`<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Lembar Cetak Label QR Pohon (${res.items.length} Pohon)</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: system-ui, -apple-system, sans-serif; margin: 0; padding: 20px; background: #fff; color: #111; }
    .sheet-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; padding-bottom: 12px; border-bottom: 1px solid #ccc; }
    .sheet-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
    .label-card { border: 1.5px solid #222; border-radius: 10px; padding: 14px 10px; text-align: center; page-break-inside: avoid; break-inside: avoid; }
    .label-garden { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: #3f6b50; margin: 0 0 6px; }
    .label-qr { background: #fff; padding: 8px; display: inline-block; }
    .label-qr svg { width: 148px; height: 148px; display: block; }
    .label-title { font-size: 14px; font-weight: 700; margin: 6px 0 2px; }
    .label-sub { font-size: 12px; color: #444; margin: 0 0 4px; }
    .label-code { font-family: ui-monospace, monospace; font-size: 11px; margin: 0; padding: 2px 6px; background: #f3f5f1; border-radius: 4px; display: inline-block; }
    .print-btn { padding: 8px 16px; font-weight: 600; background: #3f6b50; color: #fff; border: none; border-radius: 6px; cursor: pointer; }
    @media print { .sheet-head { display: none; } body { padding: 0; } }
  </style>
</head>
<body>
  <div class="sheet-head">
    <div>
      <strong>Lembar Cetak Label QR Pohon Durian</strong>
      <div style="font-size:13px;color:#555;">Total ${res.items.length} label siap cetak dengan ruang pemindaian kontras tinggi.</div>
    </div>
    <button class="print-btn" onclick="window.print()">Cetak Sekarang</button>
  </div>
  <div class="sheet-grid">${cardsHtml}</div>
</body>
</html>`);
      win.document.close();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal menyiapkan lembar cetak QR.');
    } finally {
      setPrintingSheet(false);
    }
  }

  const activeFiltersCount = (villageId ? 1 : 0) + (blockId ? 1 : 0) + (gardenId ? 1 : 0);

  return (
    <AdminLayout
      activePage="qrCodes"
      breadcrumbTitle="Pusat QR Code"
      onNavigate={onNavigate}
      topbarActions={
        <div className="row-actions">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={printingSheet || loading || trees.length === 0}
            onClick={() => void handlePrintLabelSheet()}
          >
            {printingSheet
              ? 'Menyiapkan lembar…'
              : selectedIds.size > 0
                ? `Cetak Label (${selectedIds.size})`
                : 'Cetak Lembar QR'}
          </button>
          {canManage && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setBatchMode('ensure');
                setShowBatchModal(true);
              }}
            >
              Operasi QR Massal
            </button>
          )}
        </div>
      }
    >
      <section className="card">
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Pusat QR Code Pohon</h1>
            <p className="text-body text-secondary">
              Kelola status QR publik per pohon, cetak lembar label siap tempel, atau jalankan pembuatan QR massal sesuai cakupan wilayah.
            </p>
          </div>
          <div className="gardens-search-bar">
            <form
              className="search-form"
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                setAppliedSearch(search.trim());
                setPage(1);
              }}
            >
              <label htmlFor="qr-tree-search" className="sr-only">
                Cari pohon untuk QR
              </label>
              <input
                id="qr-tree-search"
                type="search"
                className="field-input search-input"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari kode atau nama pohon…"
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
                  Hapus
                </button>
              )}
            </form>
          </div>
        </div>

        {/* Hierarchical Filter Desa -> Blok -> Kebun */}
        <div className="filter-panel">
          <div className="field">
            <label htmlFor="qrf-village" className="field-label">
              Desa
            </label>
            <select
              id="qrf-village"
              className="field-input"
              value={villageId}
              onChange={(e) => {
                setVillageId(e.target.value);
                setBlockId('');
                setGardenId('');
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
            <label htmlFor="qrf-block" className="field-label">
              Blok
            </label>
            <select
              id="qrf-block"
              className="field-input"
              value={blockId}
              onChange={(e) => {
                setBlockId(e.target.value);
                setGardenId('');
                setPage(1);
              }}
            >
              <option value="">Semua Blok</option>
              {filteredBlocks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="qrf-garden" className="field-label">
              Kebun
            </label>
            <select
              id="qrf-garden"
              className="field-input"
              value={gardenId}
              onChange={(e) => {
                setGardenId(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Semua Kebun</option>
              {filteredGardens.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {(activeFiltersCount > 0 || selectedIds.size > 0) && (
          <div className="active-chips-row">
            {selectedIds.size > 0 && (
              <button
                type="button"
                className="filter-chip"
                onClick={() => setSelectedIds(new Set())}
              >
                <span>{selectedIds.size} pohon dipilih</span>
                <span aria-hidden="true">×</span>
              </button>
            )}
            {activeFiltersCount > 0 && (
              <button
                type="button"
                className="text-link-btn"
                onClick={() => {
                  setVillageId('');
                  setBlockId('');
                  setGardenId('');
                  setPage(1);
                }}
              >
                Reset filter wilayah
              </button>
            )}
          </div>
        )}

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

        {batchReport && (
          <div className="card-raised" style={{ marginTop: 16, display: 'grid', gap: 12 }}>
            <div className="page-header-row">
              <div>
                <strong>Hasil Operasi QR Massal ({batchReport.mode === 'regenerate' ? 'Regenerasi Token' : 'Pastikan QR Siap'})</strong>
                <p className="text-sm text-secondary">
                  Total diproses: {batchReport.summary.total} • Baru dibuat: {batchReport.summary.created} • Diregenerasi:{' '}
                  {batchReport.summary.regenerated} • Sudah siap: {batchReport.summary.existing} • Gagal:{' '}
                  {batchReport.summary.failed}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-compact"
                onClick={() => setBatchReport(null)}
              >
                Tutup laporan
              </button>
            </div>
            <div className="table-wrap" style={{ maxHeight: 240, overflowY: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Pohon</th>
                    <th>Kebun</th>
                    <th>Hasil Operasi</th>
                  </tr>
                </thead>
                <tbody>
                  {batchReport.items.map((item) => (
                    <tr key={item.tree_id}>
                      <td>
                        <strong>{item.tree_name || item.tree_code}</strong>
                        <div className="text-sm text-secondary">
                          {item.tree_identity_number || item.tree_code}
                        </div>
                      </td>
                      <td>{item.garden_name || '-'}</td>
                      <td>
                        <span
                          className={
                            item.status === 'failed'
                              ? 'status-badge status-badge--error'
                              : 'status-badge status-badge--success'
                          }
                        >
                          <span>{item.status_label}</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {loading ? (
          <p className="text-body text-secondary" style={{ marginTop: 20 }}>
            Memuat daftar QR pohon…
          </p>
        ) : trees.length === 0 ? (
          <div className="empty-state" style={{ marginTop: 20 }}>
            <strong>Tidak ada pohon pada cakupan ini</strong>
            <p>Ubah filter wilayah atau daftarkan pohon terlebih dahulu pada menu Pohon Durian.</p>
          </div>
        ) : (
          <>
            <div className="table-wrap" style={{ marginTop: 20 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ width: 44 }}>
                      <input
                        type="checkbox"
                        aria-label="Pilih semua pohon di halaman ini"
                        checked={trees.length > 0 && trees.every((t) => selectedIds.has(t.id))}
                        onChange={toggleSelectAllVisible}
                      />
                    </th>
                    <th>Identitas Pohon</th>
                    <th>Lokasi Kebun</th>
                    <th>Varietas</th>
                    <th>Status QR</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {trees.map((tree) => {
                    const qr = tree.qr_code;
                    return (
                      <tr key={tree.id}>
                        <td>
                          <input
                            type="checkbox"
                            aria-label={`Pilih pohon ${tree.tree_name || tree.tree_code}`}
                            checked={selectedIds.has(tree.id)}
                            onChange={() => toggleSelect(tree.id)}
                          />
                        </td>
                        <td>
                          <button
                            type="button"
                            className="table-primary-link"
                            onClick={() => onNavigate(ROUTES.treeDetail(tree.id))}
                          >
                            {tree.tree_name || tree.tree_code}
                          </button>
                          <div className="text-sm text-secondary">
                            NIK: {tree.tree_identity_number || tree.tree_code}
                          </div>
                        </td>
                        <td>
                          <strong>{tree.garden?.name ?? 'Belum tersedia'}</strong>
                          <div className="text-sm text-secondary">
                            {tree.garden?.block?.village?.name ?? '-'} → {tree.garden?.block?.name ?? '-'}
                          </div>
                        </td>
                        <td>{tree.variety?.name ?? 'Belum diisi'}</td>
                        <td>
                          {qr ? (
                            <span
                              className={
                                qr.is_active ? 'status-badge status-badge--success' : 'status-badge'
                              }
                            >
                              <span>{qr.is_active ? 'Aktif' : 'Nonaktif'}</span>
                            </span>
                          ) : (
                            <span className="status-badge status-badge--warning">
                              <span>Belum dibuat</span>
                            </span>
                          )}
                        </td>
                        <td>
                          <div className="row-actions">
                            <button
                              type="button"
                              className="btn btn-primary btn-compact"
                              onClick={() => setActiveQrTree(tree)}
                            >
                              Lihat &amp; Unduh QR
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-compact"
                              onClick={() => onNavigate(ROUTES.treeDetail(tree.id))}
                            >
                              Detail Pohon
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {pagination.last_page > 1 && (
              <div className="pagination-bar">
                <span className="text-sm text-secondary">
                  Halaman {pagination.current_page} dari {pagination.last_page} ({formatNumberId(pagination.total)} pohon)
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

      {activeQrTree && (
        <QrCodeModal
          open={Boolean(activeQrTree)}
          tree={activeQrTree}
          initialQrCode={activeQrTree.qr_code ?? null}
          canManage={canManage}
          onClose={() => setActiveQrTree(null)}
          onNavigate={onNavigate}
          onUpdated={() => void loadTrees()}
        />
      )}

      {showBatchModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="batch-qr-title">
          <div className="modal-card modal-card--wide">
            <h2 id="batch-qr-title">Operasi QR Code Massal</h2>
            <p className="text-sm text-secondary">
              Cakupan target saat ini: <strong>{scopeSummaryLabel}</strong>.
            </p>

            <div className="auth-form">
              <div className="field">
                <span className="field-label">Jenis Operasi</span>
                <label className={batchMode === 'ensure' ? 'role-choice is-selected' : 'role-choice'}>
                  <input
                    type="radio"
                    name="batchMode"
                    checked={batchMode === 'ensure'}
                    onChange={() => setBatchMode('ensure')}
                  />
                  <div>
                    <strong>Buat QR untuk pohon yang belum memiliki QR (Aman)</strong>
                    <span className="text-sm text-secondary">
                      QR pohon yang sudah aktif tetap dipertahankan sehingga label cetak lama tetap berlaku.
                    </span>
                  </div>
                </label>

                {isAdmin && (
                  <label className={batchMode === 'regenerate' ? 'role-choice is-selected' : 'role-choice'}>
                    <input
                      type="radio"
                      name="batchMode"
                      checked={batchMode === 'regenerate'}
                      onChange={() => setBatchMode('regenerate')}
                    />
                    <div>
                      <strong>Buat ulang seluruh token QR pada cakupan ini (Khusus Admin)</strong>
                      <span className="text-sm text-secondary">
                        Seluruh kode QR lama pada cakupan ini berhenti berlaku dan wajib dicetak ulang.
                      </span>
                    </div>
                  </label>
                )}
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={runningBatch}
                  onClick={() => setShowBatchModal(false)}
                >
                  Batal
                </button>
                <button
                  type="button"
                  className={batchMode === 'regenerate' ? 'btn btn-danger' : 'btn btn-primary'}
                  disabled={runningBatch}
                  onClick={() => void handleRunBatch()}
                >
                  {runningBatch
                    ? 'Memproses batch…'
                    : batchMode === 'regenerate'
                      ? 'Konfirmasi & Buat Ulang Massal'
                      : 'Jalankan Pembuatan QR'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
