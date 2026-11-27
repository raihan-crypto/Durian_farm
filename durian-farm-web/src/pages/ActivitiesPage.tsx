import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { apiClient, ApiError } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { AdminLayout } from '../components/AdminLayout';
import { ModalDialog } from '../components/ModalDialog';
import { ROUTES } from '../router';
import type {
  ActivityRecordItem,
  AgriculturalProductItem,
  GardenItem,
  TreeItem,
} from '../types/api';
import { formatDateId, formatDecimalId } from '../utils/format';

export type ActivityModuleMode = 'fertilization' | 'spraying' | 'flowering_fruit';
type ActivityKind = 'fertilization' | 'spraying' | 'flowering' | 'fruit_development';

interface ActivitiesPageProps {
  fixedMode?: ActivityModuleMode;
  searchQuery?: string;
  onNavigate: (path: string) => void;
}

function resolveModuleMode(
  fixedMode?: ActivityModuleMode,
  searchQuery?: string,
): ActivityModuleMode {
  if (fixedMode) return fixedMode;
  const params = new URLSearchParams(searchQuery ?? '');
  const t = params.get('type');
  if (t === 'spraying') return 'spraying';
  if (t === 'flowering_fruit' || t === 'flowering' || t === 'fruit_development') {
    return 'flowering_fruit';
  }
  return 'fertilization';
}

function resolveFloweringSubkind(
  searchQuery?: string,
): 'flowering' | 'fruit_development' {
  const params = new URLSearchParams(searchQuery ?? '');
  const stage = params.get('stage') || params.get('type');
  return stage === 'fruit_development' ? 'fruit_development' : 'flowering';
}

const KIND_LABELS: Record<ActivityKind, string> = {
  fertilization: 'Pemupukan',
  spraying: 'Penyemprotan',
  flowering: 'Pembungaan',
  fruit_development: 'Perkembangan Buah',
};

export function ActivitiesPage({
  fixedMode,
  searchQuery,
  onNavigate,
}: ActivitiesPageProps) {
  const { roles, permissions } = useAuth();
  const canRecord = roles.includes('super_admin') || permissions.includes('activities.record');

  const moduleMode = resolveModuleMode(fixedMode, searchQuery);
  const [floweringSubkind, setFloweringSubkind] = useState<'flowering' | 'fruit_development'>(() =>
    resolveFloweringSubkind(searchQuery),
  );

  useEffect(() => {
    if (moduleMode === 'flowering_fruit') {
      setFloweringSubkind(resolveFloweringSubkind(searchQuery));
    }
  }, [moduleMode, searchQuery]);

  const activeKind: ActivityKind =
    moduleMode === 'fertilization'
      ? 'fertilization'
      : moduleMode === 'spraying'
        ? 'spraying'
        : floweringSubkind;

  const [items, setItems] = useState<ActivityRecordItem[]>([]);
  const [gardens, setGardens] = useState<GardenItem[]>([]);
  const [trees, setTrees] = useState<TreeItem[]>([]);
  const [products, setProducts] = useState<AgriculturalProductItem[]>([]);

  const [filterGardenId, setFilterGardenId] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Append-only form aligned with exact API request contracts
  const [showForm, setShowForm] = useState(false);
  const [treeId, setTreeId] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [fertMethod, setFertMethod] = useState('tabur');
  const [sprayMethod, setSprayMethod] = useState('kabut_daun');
  const [dosageNotes, setDosageNotes] = useState('');
  const [floweringStatus, setFloweringStatus] = useState('mulai');
  const [flowerCount, setFlowerCount] = useState('');
  const [devStage, setDevStage] = useState('pentil');
  const [fruitCount, setFruitCount] = useState('');
  const [notes, setNotes] = useState('');
  const [productRows, setProductRows] = useState<
    Array<{ product_id: string; quantity: string; unit: string }>
  >([{ product_id: '', quantity: '', unit: 'gram' }]);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      apiClient.gardens({ per_page: 100 }, controller.signal).catch(() => null),
      apiClient.trees({ per_page: 100 }, controller.signal).catch(() => null),
      apiClient.products({ is_active: 'true', per_page: 100 }, controller.signal).catch(() => null),
    ]).then(([gRes, tRes, pRes]) => {
      if (!controller.signal.aborted) {
        setGardens(gRes?.items ?? []);
        setTrees(tRes?.items ?? []);
        setProducts(pRes?.items ?? []);
      }
    });
    return () => controller.abort();
  }, []);

  const loadRecords = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      try {
        const res = await apiClient.activities(
          activeKind,
          {
            garden_id: filterGardenId || undefined,
            from_date: fromDate || undefined,
            to_date: toDate || undefined,
            per_page: 25,
          },
          signal,
        );
        if (!signal?.aborted) setItems(res?.items ?? []);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (!signal?.aborted) {
          setError(err instanceof ApiError ? err.message : 'Gagal memuat riwayat aktivitas.');
        }
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [activeKind, filterGardenId, fromDate, toDate],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadRecords(controller.signal);
    return () => controller.abort();
  }, [loadRecords]);

  const selectableTrees = filterGardenId
    ? trees.filter((t) => t.garden_id === filterGardenId)
    : trees;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!treeId) {
      setFormError('Pilih pohon target terlebih dahulu.');
      return;
    }

    if (activeKind === 'fertilization' || activeKind === 'spraying') {
      const validItems = productRows.filter((r) => r.product_id && Number(r.quantity) > 0);
      if (validItems.length === 0) {
        setFormError('Pilih minimal satu produk aktif dan isi jumlah dosis lebih dari 0.');
        return;
      }
    }

    setSaving(true);
    setFormError(null);
    try {
      const payload: Record<string, unknown> = {
        tree_id: treeId,
        notes: notes.trim() || undefined,
      };

      if (activeKind === 'fertilization') {
        payload.activity_date = date;
        payload.method = fertMethod;
        payload.dosage_notes = dosageNotes.trim() || undefined;
        payload.items = productRows
          .filter((r) => r.product_id && Number(r.quantity) > 0)
          .map((r) => ({
            product_id: r.product_id,
            quantity: Number(r.quantity),
            unit: r.unit.trim() || 'gram',
          }));
      } else if (activeKind === 'spraying') {
        payload.activity_date = date;
        payload.spraying_method = sprayMethod.trim() || undefined;
        payload.dosage_notes = dosageNotes.trim() || undefined;
        payload.items = productRows
          .filter((r) => r.product_id && Number(r.quantity) > 0)
          .map((r) => ({
            product_id: r.product_id,
            quantity: Number(r.quantity),
            unit: r.unit.trim() || 'ml',
          }));
      } else if (activeKind === 'flowering') {
        payload.flowering_date = date;
        payload.flowering_status = floweringStatus;
        if (flowerCount.trim()) {
          payload.flower_count = Number(flowerCount);
        }
      } else {
        payload.observation_date = date;
        payload.development_stage = devStage;
        if (fruitCount.trim()) {
          payload.fruit_count = Number(fruitCount);
        }
      }

      await apiClient.createActivity(activeKind, payload);
      setShowForm(false);
      setNotes('');
      setDosageNotes('');
      setFlowerCount('');
      setFruitCount('');
      setFeedback(
        `Catatan ${KIND_LABELS[activeKind].toLowerCase()} baru tersimpan di histori tanpa menimpa data sebelumnya.`,
      );
      void loadRecords();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Gagal menyimpan catatan aktivitas.');
    } finally {
      setSaving(false);
    }
  }

  const activeNavKey =
    moduleMode === 'fertilization'
      ? 'act-fertilization'
      : moduleMode === 'spraying'
        ? 'act-spraying'
        : 'act-flowering-fruit';

  const pageTitle =
    moduleMode === 'fertilization'
      ? 'Pemupukan'
      : moduleMode === 'spraying'
        ? 'Penyemprotan'
        : 'Pembungaan & Perkembangan Buah';

  const pageSubtitle =
    moduleMode === 'fertilization'
      ? 'Riwayat pemberian pupuk pada pohon durian beserta metode, produk, dan dosis.'
      : moduleMode === 'spraying'
        ? 'Riwayat penyemprotan perawatan pohon durian beserta metode, produk, dan dosis.'
        : 'Catatan pengamatan fase pembungaan dan perkembangan buah durian dalam satu ruang kerja.';

  const createButtonLabel = `Tambah ${KIND_LABELS[activeKind]}`;

  return (
    <AdminLayout
      activePage={activeNavKey}
      breadcrumbTitle={pageTitle}
      onNavigate={onNavigate}
    >
      <section className="card">
        <div className="page-header-row">
          <div>
            <h1 className="page-title">{pageTitle}</h1>
            <p className="text-body text-secondary">{pageSubtitle}</p>
          </div>
          <div className="page-header-actions">
            <select
              aria-label="Filter kebun"
              className="field-input filter-select"
              value={filterGardenId}
              onChange={(e) => setFilterGardenId(e.target.value)}
            >
              <option value="">Semua Kebun</option>
              {gardens.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
            <input
              type="date"
              aria-label="Dari tanggal"
              className="field-input"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
            <input
              type="date"
              aria-label="Sampai tanggal"
              className="field-input"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
            {canRecord && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setFormError(null);
                  setTreeId(selectableTrees.length === 1 ? selectableTrees[0].id : '');
                  setProductRows([
                    {
                      product_id: '',
                      quantity: '',
                      unit: activeKind === 'spraying' ? 'ml' : 'gram',
                    },
                  ]);
                  setShowForm(true);
                }}
              >
                {createButtonLabel}
              </button>
            )}
          </div>
        </div>

        {(filterGardenId || fromDate || toDate) && (
          <div className="active-chips-row">
            <button
              type="button"
              className="text-link-btn"
              onClick={() => {
                setFilterGardenId('');
                setFromDate('');
                setToDate('');
              }}
            >
              Reset filter
            </button>
          </div>
        )}

        {/* Only Pembungaan & Perkembangan Buah exposes internal 2-section switcher (FR-NAV-09 & FR-NAV-10) */}
        {moduleMode === 'flowering_fruit' && (
          <div
            className="tab-strip"
            role="tablist"
            aria-label="Bagian pembungaan dan perkembangan buah"
          >
            <button
              type="button"
              role="tab"
              aria-selected={floweringSubkind === 'flowering'}
              className={floweringSubkind === 'flowering' ? 'tab-btn is-active' : 'tab-btn'}
              onClick={() => {
                setFloweringSubkind('flowering');
                onNavigate(`${ROUTES.activityFloweringFruit}?stage=flowering`);
              }}
            >
              Pembungaan
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={floweringSubkind === 'fruit_development'}
              className={
                floweringSubkind === 'fruit_development' ? 'tab-btn is-active' : 'tab-btn'
              }
              onClick={() => {
                setFloweringSubkind('fruit_development');
                onNavigate(`${ROUTES.activityFloweringFruit}?stage=fruit_development`);
              }}
            >
              Perkembangan Buah
            </button>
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

        {loading ? (
          <p className="text-body text-secondary" style={{ marginTop: 20 }}>
            Memuat riwayat {KIND_LABELS[activeKind].toLowerCase()}…
          </p>
        ) : items.length === 0 ? (
          <div className="empty-state" style={{ marginTop: 20 }}>
            <strong>Belum ada catatan {KIND_LABELS[activeKind].toLowerCase()}</strong>
            <p>Catatan baru yang ditambahkan akan muncul secara kronologis di sini.</p>
          </div>
        ) : (
          <div
            className="table-wrap"
            tabIndex={0}
            role="region"
            aria-label={`Tabel riwayat ${KIND_LABELS[activeKind].toLowerCase()}`}
            style={{ marginTop: 20 }}
          >
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Tanggal</th>
                  <th scope="col">Pohon &amp; Kebun</th>
                  <th scope="col">Rincian Kegiatan</th>
                  <th scope="col">Petugas</th>
                  <th scope="col">Catatan</th>
                </tr>
              </thead>
              <tbody>
                {items.map((rec) => {
                  const recDate =
                    rec.activity_date || rec.flowering_date || rec.observation_date;
                  const gardenName = rec.tree?.garden_name || rec.tree?.garden?.name;
                  let detailText = '-';
                  if (activeKind === 'fertilization') {
                    const itemsText = (rec.items ?? [])
                      .map(
                        (i) =>
                          `${i.product_name || 'Produk'} (${formatDecimalId(i.quantity ?? 0)} ${
                            i.unit || ''
                          })`,
                      )
                      .join(', ');
                    detailText = `${rec.method_label || rec.method || 'Pemupukan'}${
                      itemsText ? ` • ${itemsText}` : ''
                    }`;
                  } else if (activeKind === 'spraying') {
                    const itemsText = (rec.items ?? [])
                      .map(
                        (i) =>
                          `${i.product_name || 'Produk'} (${formatDecimalId(i.quantity ?? 0)} ${
                            i.unit || ''
                          })`,
                      )
                      .join(', ');
                    detailText = `${rec.spraying_method || 'Penyemprotan'}${
                      itemsText ? ` • ${itemsText}` : ''
                    }`;
                  } else if (activeKind === 'flowering') {
                    detailText = `${rec.flowering_status_label || rec.flowering_status || '-'}${
                      rec.flower_count != null ? ` (${rec.flower_count} bunga)` : ''
                    }`;
                  } else {
                    detailText = `${
                      rec.development_stage_label || rec.development_stage || '-'
                    }${rec.fruit_count != null ? ` (${rec.fruit_count} buah)` : ''}`;
                  }

                  return (
                    <tr key={rec.id}>
                      <td>{recDate ? formatDateId(recDate) : '-'}</td>
                      <td>
                        <strong>{rec.tree?.tree_name || rec.tree?.tree_code || '-'}</strong>
                        {gardenName && (
                          <div className="text-sm text-secondary">{gardenName}</div>
                        )}
                      </td>
                      <td>{detailText}</td>
                      <td>{rec.recorder?.name ?? 'Belum tercatat'}</td>
                      <td>{rec.notes || rec.dosage_notes || '-'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ModalDialog
        open={showForm}
        titleId="act-title"
        onClose={() => setShowForm(false)}
        busy={saving}
        wide
      >
        <h2 id="act-title">{createButtonLabel}</h2>
        <p className="text-sm text-secondary">
          Catatan disimpan sebagai histori baru pada halaman {KIND_LABELS[activeKind]} dan tidak
          menimpa riwayat lama.
        </p>
        {formError && (
          <div className="alert-box alert-box--error" role="alert">
            <span className="alert-icon" aria-hidden="true">!</span>
            <span>{formError}</span>
          </div>
        )}
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-grid-2">
            <div className="field">
              <div className="field-label-row">
                <label htmlFor="ac-tree" className="field-label">
                  Pohon Target
                </label>
                <span className="field-required">Wajib</span>
              </div>
              <select
                id="ac-tree"
                className="field-input"
                value={treeId}
                onChange={(e) => setTreeId(e.target.value)}
              >
                <option value="">-- Pilih pohon --</option>
                {selectableTrees.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.tree_name || t.tree_code} {t.garden?.name ? `— ${t.garden.name}` : ''}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <div className="field-label-row">
                <label htmlFor="ac-date" className="field-label">
                  Tanggal Kegiatan
                </label>
                <span className="field-required">Wajib</span>
              </div>
              <input
                id="ac-date"
                type="date"
                className="field-input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          {activeKind === 'fertilization' && (
            <div className="field">
              <label htmlFor="ac-method" className="field-label">
                Metode Pemupukan
              </label>
              <select
                id="ac-method"
                className="field-input"
                value={fertMethod}
                onChange={(e) => setFertMethod(e.target.value)}
              >
                <option value="tabur">Tabur</option>
                <option value="kocor">Kocor</option>
                <option value="semprot_daun">Semprot Daun</option>
                <option value="lainnya">Lainnya</option>
              </select>
            </div>
          )}

          {activeKind === 'spraying' && (
            <div className="field">
              <label htmlFor="ac-smethod" className="field-label">
                Metode Penyemprotan
              </label>
              <input
                id="ac-smethod"
                type="text"
                className="field-input"
                value={sprayMethod}
                onChange={(e) => setSprayMethod(e.target.value)}
                placeholder="Contoh: Kabut daun / batang"
              />
            </div>
          )}

          {(activeKind === 'fertilization' || activeKind === 'spraying') && (
            <div className="field">
              <div className="field-label-row">
                <span className="field-label">Produk &amp; Dosis</span>
                <button
                  type="button"
                  className="text-link-btn"
                  onClick={() =>
                    setProductRows((prev) => [
                      ...prev,
                      {
                        product_id: '',
                        quantity: '',
                        unit: activeKind === 'spraying' ? 'ml' : 'gram',
                      },
                    ])
                  }
                >
                  + Tambah produk
                </button>
              </div>
              {productRows.map((row, idx) => (
                <div key={idx} className="product-row-3">
                  <select
                    aria-label={`Produk baris ${idx + 1}`}
                    className="field-input"
                    value={row.product_id}
                    onChange={(e) => {
                      const selectedProd = products.find((p) => p.id === e.target.value);
                      setProductRows((prev) =>
                        prev.map((r, i) =>
                          i === idx
                            ? {
                                ...r,
                                product_id: e.target.value,
                                unit: selectedProd?.unit || r.unit,
                              }
                            : r,
                        ),
                      );
                    }}
                  >
                    <option value="">-- Pilih produk --</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                  <input
                    aria-label={`Jumlah dosis baris ${idx + 1}`}
                    type="number"
                    step="0.01"
                    min="0.01"
                    className="field-input"
                    placeholder="Jumlah"
                    value={row.quantity}
                    onChange={(e) =>
                      setProductRows((prev) =>
                        prev.map((r, i) =>
                          i === idx ? { ...r, quantity: e.target.value } : r,
                        ),
                      )
                    }
                  />
                  <input
                    aria-label={`Satuan dosis baris ${idx + 1}`}
                    type="text"
                    className="field-input"
                    placeholder="Satuan"
                    value={row.unit}
                    onChange={(e) =>
                      setProductRows((prev) =>
                        prev.map((r, i) => (i === idx ? { ...r, unit: e.target.value } : r)),
                      )
                    }
                  />
                </div>
              ))}
            </div>
          )}

          {activeKind === 'flowering' && (
            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="ac-fstatus" className="field-label">
                  Status Pembungaan
                </label>
                <select
                  id="ac-fstatus"
                  className="field-input"
                  value={floweringStatus}
                  onChange={(e) => setFloweringStatus(e.target.value)}
                >
                  <option value="mulai">Mulai Berbunga</option>
                  <option value="berbunga">Berbunga Penuh</option>
                  <option value="selesai">Selesai Berbunga</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="ac-fcount" className="field-label">
                  Jumlah Bunga (Opsional)
                </label>
                <input
                  id="ac-fcount"
                  type="number"
                  min="0"
                  step="1"
                  className="field-input"
                  value={flowerCount}
                  onChange={(e) => setFlowerCount(e.target.value)}
                  placeholder="Contoh: 45"
                />
              </div>
            </div>
          )}

          {activeKind === 'fruit_development' && (
            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="ac-fstage" className="field-label">
                  Tahap Perkembangan Buah
                </label>
                <select
                  id="ac-fstage"
                  className="field-input"
                  value={devStage}
                  onChange={(e) => setDevStage(e.target.value)}
                >
                  <option value="pentil">Pembentukan Bakal Buah / Pentil</option>
                  <option value="pembesaran">Pembesaran Buah</option>
                  <option value="pematangan">Pematangan</option>
                  <option value="siap_panen">Siap Panen</option>
                  <option value="lainnya">Lainnya</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="ac-frcount" className="field-label">
                  Jumlah Buah (Opsional)
                </label>
                <input
                  id="ac-frcount"
                  type="number"
                  min="0"
                  step="1"
                  className="field-input"
                  value={fruitCount}
                  onChange={(e) => setFruitCount(e.target.value)}
                  placeholder="Contoh: 18"
                />
              </div>
            </div>
          )}

          <div className="field">
            <label htmlFor="ac-notes" className="field-label">
              Catatan Lapangan (Opsional)
            </label>
            <input
              id="ac-notes"
              type="text"
              className="field-input"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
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
              {saving ? 'Menyimpan…' : 'Simpan catatan'}
            </button>
          </div>
        </form>
      </ModalDialog>
    </AdminLayout>
  );
}
