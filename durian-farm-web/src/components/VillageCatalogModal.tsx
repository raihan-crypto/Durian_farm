import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { apiClient, ApiError } from '../api/client';
import type {
  VillageItem,
  VillageReferenceCatalogPayload,
  VillageReferenceDistrictOption,
  VillageReferenceProvinceOption,
  VillageReferenceRegencyOption,
  VillageReferenceVillageOption,
} from '../types/api';
import { ModalDialog } from './ModalDialog';

interface VillageCatalogModalProps {
  open: boolean;
  editing: VillageItem | null;
  onClose: () => void;
  onSaved: (saved: VillageItem, feedbackMessage: string) => void;
}

/**
 * Hierarchical Administrative Village Input Modal
 * (PRD_TERRITORY_GARDEN_DARKMODE_UPDATE FR-TG-01..FR-TG-05 & Design Spec §2.1):
 * - Enforces Provinsi -> Kabupaten/Kota -> Kecamatan -> Desa.
 * - Disables child selectors until parent is selected.
 * - Resets incompatible child selections with a clear notice when a parent changes.
 * - Provides live search over official villages in the selected Kecamatan.
 * - Never falls back to free-text village or manual village_code entry when catalog load fails.
 */
export function VillageCatalogModal({
  open,
  editing,
  onClose,
  onSaved,
}: VillageCatalogModalProps) {
  const [catalog, setCatalog] = useState<VillageReferenceCatalogPayload | null>(null);
  const [loadingCatalog, setLoadingCatalog] = useState(false);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const [provinceName, setProvinceName] = useState('');
  const [regencyName, setRegencyName] = useState('');
  const [districtName, setDistrictName] = useState('');
  const [villageName, setVillageName] = useState('');
  const [villageSearch, setVillageSearch] = useState('');

  const [resetNotice, setResetNotice] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const applyInitialSelection = useCallback(
    (loadedCatalog: VillageReferenceCatalogPayload, target: VillageItem | null) => {
      setResetNotice(null);
      setFormError(null);
      setVillageSearch('');

      if (!target) {
        setProvinceName('');
        setRegencyName('');
        setDistrictName('');
        setVillageName('');
        return;
      }

      const matchedProvince =
        loadedCatalog.provinces.find(
          (p) => p.name.toLowerCase() === (target.province ?? '').trim().toLowerCase(),
        ) ?? loadedCatalog.provinces[0];

      const matchedRegency = matchedProvince?.regencies.find(
        (r) => r.name.toLowerCase() === (target.regency ?? '').trim().toLowerCase(),
      );

      const matchedDistrict = matchedRegency?.districts.find(
        (d) => d.name.toLowerCase() === (target.district ?? '').trim().toLowerCase(),
      );

      const matchedVillage = matchedDistrict?.villages.find(
        (v) => v.name.toLowerCase() === target.name.trim().toLowerCase(),
      );

      setProvinceName(matchedProvince?.name ?? '');
      setRegencyName(matchedRegency?.name ?? '');
      setDistrictName(matchedDistrict?.name ?? '');
      setVillageName(matchedVillage?.name ?? '');
    },
    [],
  );

  const fetchCatalog = useCallback(
    async (signal?: AbortSignal) => {
      setLoadingCatalog(true);
      setCatalogError(null);
      try {
        const res = await apiClient.villageReferenceCatalog(signal);
        if (!signal?.aborted) {
          setCatalog(res);
          applyInitialSelection(res, editing);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        if (!signal?.aborted) {
          setCatalogError('Daftar wilayah belum dapat dimuat. Coba lagi.');
        }
      } finally {
        if (!signal?.aborted) {
          setLoadingCatalog(false);
        }
      }
    },
    [applyInitialSelection, editing],
  );

  useEffect(() => {
    if (!open) {
      return;
    }
    if (catalog) {
      setCatalogError(null);
      applyInitialSelection(catalog, editing);
      return;
    }
    const controller = new AbortController();
    void fetchCatalog(controller.signal);
    return () => controller.abort();
  }, [open, catalog, editing, applyInitialSelection, fetchCatalog]);

  const selectedProvince = useMemo<VillageReferenceProvinceOption | undefined>(
    () => catalog?.provinces.find((p) => p.name === provinceName),
    [catalog, provinceName],
  );

  const regencies = useMemo<VillageReferenceRegencyOption[]>(
    () => selectedProvince?.regencies ?? [],
    [selectedProvince],
  );

  const selectedRegency = useMemo<VillageReferenceRegencyOption | undefined>(
    () => regencies.find((r) => r.name === regencyName),
    [regencies, regencyName],
  );

  const districts = useMemo<VillageReferenceDistrictOption[]>(
    () => selectedRegency?.districts ?? [],
    [selectedRegency],
  );

  const selectedDistrict = useMemo<VillageReferenceDistrictOption | undefined>(
    () => districts.find((d) => d.name === districtName),
    [districts, districtName],
  );

  const villagesInDistrict = useMemo<VillageReferenceVillageOption[]>(
    () => selectedDistrict?.villages ?? [],
    [selectedDistrict],
  );

  const filteredVillages = useMemo<VillageReferenceVillageOption[]>(() => {
    const q = villageSearch.trim().toLowerCase();
    if (!q) {
      return villagesInDistrict;
    }
    return villagesInDistrict.filter(
      (v) => v.name.toLowerCase().includes(q) || v.village_code.toLowerCase().includes(q),
    );
  }, [villagesInDistrict, villageSearch]);

  const selectedVillageOption = useMemo<VillageReferenceVillageOption | undefined>(
    () => villagesInDistrict.find((v) => v.name === villageName),
    [villagesInDistrict, villageName],
  );

  function handleProvinceChange(nextProvince: string) {
    const hadChild = Boolean(regencyName || districtName || villageName);
    setProvinceName(nextProvince);
    setRegencyName('');
    setDistrictName('');
    setVillageName('');
    setVillageSearch('');
    setFormError(null);
    if (hadChild) {
      setResetNotice('Pilihan wilayah turunan direset mengikuti perubahan provinsi.');
    } else {
      setResetNotice(null);
    }
  }

  function handleRegencyChange(nextRegency: string) {
    const hadChild = Boolean(districtName || villageName);
    setRegencyName(nextRegency);
    setDistrictName('');
    setVillageName('');
    setVillageSearch('');
    setFormError(null);
    if (hadChild) {
      setResetNotice('Pilihan kecamatan dan desa direset mengikuti perubahan kabupaten/kota.');
    } else {
      setResetNotice(null);
    }
  }

  function handleDistrictChange(nextDistrict: string) {
    const hadVillage = Boolean(villageName);
    setDistrictName(nextDistrict);
    setVillageName('');
    setVillageSearch('');
    setFormError(null);
    if (hadVillage) {
      setResetNotice('Pilihan desa direset mengikuti perubahan kecamatan.');
    } else {
      setResetNotice(null);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!provinceName) {
      setFormError('Pilih provinsi terlebih dahulu.');
      return;
    }
    if (!regencyName) {
      setFormError('Pilih kabupaten/kota terlebih dahulu.');
      return;
    }
    if (!districtName) {
      setFormError('Pilih kecamatan terlebih dahulu.');
      return;
    }
    if (!selectedVillageOption) {
      setFormError('Pilih desa dari daftar referensi resmi terlebih dahulu.');
      return;
    }

    setSaving(true);
    setFormError(null);
    try {
      const payload = {
        province: provinceName,
        regency: regencyName,
        district: districtName,
        name: selectedVillageOption.name,
      };
      const saved = editing
        ? await apiClient.updateVillage(editing.id, payload)
        : await apiClient.createVillage(payload);

      onSaved(
        saved,
        editing
          ? `Desa "${saved.name}" berhasil diperbarui.`
          : `Desa "${saved.name}" berhasil ditambahkan.`,
      );
      onClose();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Gagal menyimpan data desa.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalDialog
      open={open}
      titleId="village-catalog-modal-title"
      onClose={onClose}
      busy={saving}
      wide
    >
      <div>
        <h2 id="village-catalog-modal-title">
          {editing ? 'Edit Desa' : 'Tambah Desa dari Referensi Wilayah'}
        </h2>
        <p className="text-sm text-secondary" style={{ marginTop: 4 }}>
          Pilih wilayah administratif secara berurutan dari Provinsi hingga Desa. Kode desa ditetapkan otomatis oleh sistem.
        </p>
      </div>

      {catalogError ? (
        <div className="alert-box alert-box--error" role="alert" style={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="alert-icon" aria-hidden="true">!</span>
            <span>{catalogError}</span>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-compact"
            disabled={loadingCatalog}
            onClick={() => void fetchCatalog()}
          >
            Coba lagi
          </button>
        </div>
      ) : loadingCatalog && !catalog ? (
        <p className="text-body text-secondary" role="status">
          Memuat daftar wilayah referensi resmi…
        </p>
      ) : catalog ? (
        <>
          {resetNotice && (
            <div className="alert-box alert-box--info" role="status">
              <span className="alert-icon" aria-hidden="true">i</span>
              <span>{resetNotice}</span>
            </div>
          )}

          {formError && (
            <div className="alert-box alert-box--error" role="alert">
              <span className="alert-icon" aria-hidden="true">!</span>
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <div className="form-grid-2">
              <div className="field">
                <div className="field-label-row">
                  <label htmlFor="vc-province" className="field-label">
                    Provinsi
                  </label>
                  <span className="field-required">Wajib</span>
                </div>
                <select
                  id="vc-province"
                  className="field-input"
                  value={provinceName}
                  disabled={saving}
                  onChange={(e) => handleProvinceChange(e.target.value)}
                >
                  <option value="">-- Pilih provinsi --</option>
                  {catalog.provinces.map((p) => (
                    <option key={p.code} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <div className="field-label-row">
                  <label htmlFor="vc-regency" className="field-label">
                    Kabupaten / Kota
                  </label>
                  <span className="field-required">Wajib</span>
                </div>
                <select
                  id="vc-regency"
                  className="field-input"
                  value={regencyName}
                  disabled={!provinceName || saving}
                  onChange={(e) => handleRegencyChange(e.target.value)}
                >
                  <option value="">
                    {!provinceName ? 'Pilih provinsi terlebih dahulu' : '-- Pilih kabupaten/kota --'}
                  </option>
                  {regencies.map((r) => (
                    <option key={r.code} value={r.name}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field">
              <div className="field-label-row">
                <label htmlFor="vc-district" className="field-label">
                  Kecamatan
                </label>
                <span className="field-required">Wajib</span>
              </div>
              <select
                id="vc-district"
                className="field-input"
                value={districtName}
                disabled={!regencyName || saving}
                onChange={(e) => handleDistrictChange(e.target.value)}
              >
                <option value="">
                  {!regencyName ? 'Pilih kabupaten/kota terlebih dahulu' : '-- Pilih kecamatan --'}
                </option>
                {districts.map((d) => (
                  <option key={d.code} value={d.name}>
                    {d.name} (Kode {d.code})
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <div className="field-label-row">
                <label htmlFor="vc-village-search" className="field-label">
                  Desa
                </label>
                <span className="field-required">Wajib</span>
              </div>
              <input
                id="vc-village-search"
                type="search"
                className="field-input"
                value={villageSearch}
                disabled={!districtName || saving}
                onChange={(e) => setVillageSearch(e.target.value)}
                placeholder={
                  !districtName
                    ? 'Pilih kecamatan terlebih dahulu'
                    : `Cari desa di Kecamatan ${districtName}…`
                }
              />

              {districtName && (
                <div
                  className="searchable-option-list"
                  role="listbox"
                  aria-label={`Daftar desa di Kecamatan ${districtName}`}
                  style={{ marginTop: 8 }}
                >
                  {filteredVillages.length === 0 ? (
                    <div className="text-sm text-secondary" style={{ padding: '12px' }}>
                      Tidak ada desa yang cocok dengan pencarian di Kecamatan {districtName}.
                    </div>
                  ) : (
                    filteredVillages.map((v) => {
                      const isSelected = v.name === villageName;
                      return (
                        <button
                          key={v.village_code}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          className={
                            isSelected
                              ? 'searchable-option-item is-selected'
                              : 'searchable-option-item'
                          }
                          disabled={saving}
                          onClick={() => {
                            setVillageName(v.name);
                            setFormError(null);
                          }}
                        >
                          <span>
                            {v.name}{' '}
                            <span className="text-secondary" style={{ fontWeight: 400 }}>
                              — Kec. {districtName}
                            </span>
                          </span>
                          <span
                            className="text-secondary"
                            style={{ fontSize: '0.78125rem', fontVariantNumeric: 'tabular-nums' }}
                          >
                            Kode {v.village_code}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            <div className="card-raised" style={{ display: 'grid', gap: 4 }}>
              <p className="text-sm">
                <strong>Pilihan Desa:</strong>{' '}
                {selectedVillageOption
                  ? `${selectedVillageOption.name}, Kec. ${districtName}, ${regencyName}, ${provinceName}`
                  : 'Belum dipilih'}
              </p>
              <p className="text-sm text-secondary" style={{ fontVariantNumeric: 'tabular-nums' }}>
                Kode desa otomatis: <strong>{selectedVillageOption?.village_code ?? '—'}</strong> •
                Referensi {catalog.source} (v{catalog.version})
              </p>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={saving}
                onClick={onClose}
              >
                Batal
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving || !selectedVillageOption}
              >
                {saving ? 'Menyimpan…' : editing ? 'Simpan perubahan' : 'Simpan desa'}
              </button>
            </div>
          </form>
        </>
      ) : null}

      {catalogError && (
        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Tutup
          </button>
        </div>
      )}
    </ModalDialog>
  );
}
