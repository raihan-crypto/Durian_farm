import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { apiClient, ApiError } from '../api/client';
import type {
  GardenItem,
  RegistrationBlockOption,
  RegistrationVillageOption,
} from '../types/api';
import { ModalDialog } from './ModalDialog';
import { StepProgress, type StepDefinition } from './StepProgress';
import { parseCoordinatePair } from './TerritoryLocationCard';

const GARDEN_STEPS: StepDefinition[] = [
  { id: 'location', label: 'Lokasi' },
  { id: 'name', label: 'Data kebun' },
];

interface AddGardenWizardModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (garden: GardenItem) => void;
  onViewGarden: (gardenId: string) => void;
  initialVillageId?: string;
  initialBlockId?: string;
}

/**
 * Reusable 2-step "Daftarkan kebun" / "Tambah kebun" modal:
 * Langkah 1 dari 2 — Lokasi bertingkat (Desa -> Blok, reset blok jika desa diubah)
 * Langkah 2 dari 2 — Nama kebun + detail opsional (luas, alamat, koordinat)
 */
export function AddGardenWizardModal({
  open,
  onClose,
  onCreated,
  onViewGarden,
  initialVillageId = '',
  initialBlockId = '',
}: AddGardenWizardModalProps) {
  const nameRef = useRef<HTMLInputElement>(null);

  const [villages, setVillages] = useState<RegistrationVillageOption[]>([]);
  const [blocks, setBlocks] = useState<RegistrationBlockOption[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(false);
  const [optionsError, setOptionsError] = useState<string | null>(null);

  const [step, setStep] = useState(0);
  const [villageId, setVillageId] = useState('');
  const [blockId, setBlockId] = useState('');
  const [resetNotice, setResetNotice] = useState<string | null>(null);

  const [gardenName, setGardenName] = useState('');
  const [areaHectares, setAreaHectares] = useState('');
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<{
    id: string;
    name: string;
    villageName: string;
    blockName: string;
  } | null>(null);

  const loadTerritoryOptions = useCallback(async () => {
    setLoadingOptions(true);
    setOptionsError(null);
    try {
      const res = await apiClient.registrationOptions();
      const vList = res?.villages ?? [];
      const bList = res?.blocks ?? [];
      setVillages(vList);
      setBlocks(bList);

      const defaultVillage =
        initialVillageId && vList.some((v) => v.id === initialVillageId)
          ? initialVillageId
          : vList.length === 1
            ? vList[0].id
            : '';
      setVillageId(defaultVillage);

      const matchingBlocks = defaultVillage
        ? bList.filter((b) => b.village_id === defaultVillage)
        : [];
      const defaultBlock =
        initialBlockId && matchingBlocks.some((b) => b.id === initialBlockId)
          ? initialBlockId
          : matchingBlocks.length === 1
            ? matchingBlocks[0].id
            : '';
      setBlockId(defaultBlock);
    } catch {
      setOptionsError('Daftar wilayah belum dapat dimuat. Coba lagi.');
    } finally {
      setLoadingOptions(false);
    }
  }, [initialVillageId, initialBlockId]);

  useEffect(() => {
    if (!open) {
      return;
    }
    setStep(0);
    setGardenName('');
    setAreaHectares('');
    setAddress('');
    setLatitude('');
    setLongitude('');
    setResetNotice(null);
    setError(null);
    setCreated(null);
    void loadTerritoryOptions();
  }, [open, loadTerritoryOptions]);

  const blocksForVillage = useMemo(
    () => (villageId ? blocks.filter((b) => b.village_id === villageId) : []),
    [blocks, villageId],
  );

  const selectedVillageName = useMemo(
    () => villages.find((v) => v.id === villageId)?.name ?? '-',
    [villages, villageId],
  );

  const selectedBlockName = useMemo(
    () => blocks.find((b) => b.id === blockId)?.name ?? '-',
    [blocks, blockId],
  );

  function handleNext() {
    if (!villageId) {
      setError('Pilih desa terlebih dahulu.');
      return;
    }
    if (!blockId) {
      setError('Pilih blok pada desa tersebut sebelum melanjutkan.');
      return;
    }
    setError(null);
    setResetNotice(null);
    setStep(1);
    setTimeout(() => nameRef.current?.focus(), 0);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (step === 0) {
      handleNext();
      return;
    }
    if (!gardenName.trim()) {
      setError('Nama kebun wajib diisi.');
      nameRef.current?.focus();
      return;
    }

    const hasLat = latitude.trim().length > 0;
    const hasLng = longitude.trim().length > 0;
    let parsedCoords: { lat: number; lng: number } | null = null;
    if (hasLat || hasLng) {
      if (!hasLat || !hasLng) {
        setError('Isi Latitude dan Longitude secara berpasangan, atau kosongkan keduanya.');
        return;
      }
      parsedCoords = parseCoordinatePair(latitude, longitude);
      if (!parsedCoords) {
        setError('Koordinat tidak valid. Latitude harus -90..90 dan Longitude -180..180.');
        return;
      }
    }

    setSaving(true);
    setError(null);
    try {
      const saved = await apiClient.createGarden({
        block_id: blockId,
        name: gardenName.trim(),
        area_hectares: areaHectares.trim() ? Number(areaHectares) : null,
        address: address.trim() || undefined,
        latitude: parsedCoords ? parsedCoords.lat : null,
        longitude: parsedCoords ? parsedCoords.lng : null,
      });
      setCreated({
        id: saved.id,
        name: saved.name,
        villageName: selectedVillageName,
        blockName: selectedBlockName,
      });
      onCreated(saved);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? `Kebun belum tersimpan. ${err.message}`
          : 'Kebun belum tersimpan karena kendala koneksi. Isian Anda tetap aman; tekan Coba lagi.',
      );
    } finally {
      setSaving(false);
    }
  }

  function resetForAnother() {
    setCreated(null);
    setStep(0);
    setGardenName('');
    setAreaHectares('');
    setAddress('');
    setLatitude('');
    setLongitude('');
    setResetNotice(null);
    setError(null);
  }

  return (
    <ModalDialog
      open={open}
      titleId="add-garden-wizard-title"
      onClose={onClose}
      busy={saving}
      wide
    >
      {created ? (
        <>
          <span className="status-badge status-badge--success" style={{ justifySelf: 'start' }}>
            <span aria-hidden="true">✓</span>
            <span>Kebun terdaftar</span>
          </span>
          <h2 id="add-garden-wizard-title">Kebun berhasil ditambahkan</h2>
          <div className="card-raised" style={{ display: 'grid', gap: 4 }}>
            <p className="text-body">
              <strong>{created.name}</strong>
            </p>
            <p className="text-sm text-secondary">
              Lokasi: {created.villageName} → {created.blockName}
            </p>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={resetForAnother}>
              Tambah kebun lain
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                onClose();
                onViewGarden(created.id);
              }}
            >
              Lihat kebun
            </button>
          </div>
        </>
      ) : (
        <>
          <div>
            <h2 id="add-garden-wizard-title">Daftarkan kebun</h2>
            <p className="text-sm text-secondary" style={{ marginTop: 4 }}>
              Pilih lokasi desa dan blok terlebih dahulu, lalu masukkan identitas kebun Anda.
            </p>
          </div>

          <StepProgress steps={GARDEN_STEPS} currentIndex={step} />

          {optionsError && (
            <div
              className="alert-box alert-box--error"
              role="alert"
              style={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="alert-icon" aria-hidden="true">!</span>
                <span>{optionsError}</span>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-compact"
                disabled={loadingOptions}
                onClick={() => void loadTerritoryOptions()}
              >
                Coba lagi
              </button>
            </div>
          )}

          {resetNotice && (
            <div className="alert-box alert-box--info" role="status">
              <span className="alert-icon" aria-hidden="true">i</span>
              <span>{resetNotice}</span>
            </div>
          )}

          {error && (
            <div className="alert-box alert-box--error" role="alert">
              <span className="alert-icon" aria-hidden="true">!</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            {step === 0 ? (
              <>
                <div className="field">
                  <div className="field-label-row">
                    <label htmlFor="agw-village" className="field-label">
                      Desa
                    </label>
                    <span className="field-required">Wajib</span>
                  </div>
                  <select
                    id="agw-village"
                    className="field-input"
                    value={villageId}
                    disabled={loadingOptions || Boolean(optionsError)}
                    onChange={(e) => {
                      const nextVillage = e.target.value;
                      const hadBlock = Boolean(blockId);
                      setVillageId(nextVillage);
                      const nextBlocks = blocks.filter((b) => b.village_id === nextVillage);
                      const nextBlock = nextBlocks.length === 1 ? nextBlocks[0].id : '';
                      setBlockId(nextBlock);
                      setError(null);
                      if (hadBlock && nextBlock !== blockId) {
                        setResetNotice('Pilihan blok direset mengikuti perubahan desa.');
                      } else {
                        setResetNotice(null);
                      }
                    }}
                  >
                    <option value="">
                      {loadingOptions ? 'Memuat daftar desa…' : '-- Pilih desa --'}
                    </option>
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
                    <label htmlFor="agw-block" className="field-label">
                      Blok
                    </label>
                    <span className="field-required">Wajib</span>
                  </div>
                  <select
                    id="agw-block"
                    className="field-input"
                    value={blockId}
                    disabled={!villageId || loadingOptions || Boolean(optionsError)}
                    onChange={(e) => {
                      setBlockId(e.target.value);
                      setResetNotice(null);
                      setError(null);
                    }}
                  >
                    <option value="">
                      {!villageId
                        ? 'Pilih desa terlebih dahulu'
                        : blocksForVillage.length === 0
                          ? 'Belum ada blok disetujui di desa ini'
                          : '-- Pilih blok --'}
                    </option>
                    {blocksForVillage.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                        {b.block_code ? ` (${b.block_code})` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            ) : (
              <>
                <div
                  className="status-badge status-badge--success"
                  style={{ justifySelf: 'start' }}
                >
                  <span aria-hidden="true">✓</span>
                  <span>
                    Lokasi dipilih: {selectedVillageName} → {selectedBlockName}
                  </span>
                </div>

                <div className="field">
                  <div className="field-label-row">
                    <label htmlFor="agw-name" className="field-label">
                      Nama kebun
                    </label>
                    <span className="field-required">Wajib</span>
                  </div>
                  <input
                    ref={nameRef}
                    id="agw-name"
                    type="text"
                    className="field-input"
                    value={gardenName}
                    onChange={(e) => {
                      setGardenName(e.target.value);
                      setError(null);
                    }}
                    placeholder="Contoh: Kebun Bawor Sejahtera"
                  />
                </div>

                <div className="form-grid-2">
                  <div className="field">
                    <div className="field-label-row">
                      <label htmlFor="agw-area" className="field-label">
                        Luas Kebun (Ha)
                      </label>
                      <span className="field-required">Opsional</span>
                    </div>
                    <input
                      id="agw-area"
                      type="number"
                      inputMode="decimal"
                      step="0.01"
                      min="0"
                      className="field-input"
                      value={areaHectares}
                      onChange={(e) => setAreaHectares(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <div className="field-label-row">
                      <label htmlFor="agw-address" className="field-label">
                        Alamat / Patokan
                      </label>
                      <span className="field-required">Opsional</span>
                    </div>
                    <input
                      id="agw-address"
                      type="text"
                      className="field-input"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="field">
                    <div className="field-label-row">
                      <label htmlFor="agw-lat" className="field-label">
                        Latitude
                      </label>
                      <span className="field-required">Opsional</span>
                    </div>
                    <input
                      id="agw-lat"
                      type="number"
                      inputMode="decimal"
                      step="any"
                      className="field-input"
                      value={latitude}
                      onChange={(e) => setLatitude(e.target.value)}
                      placeholder="Contoh: -7.5891"
                    />
                  </div>
                  <div className="field">
                    <div className="field-label-row">
                      <label htmlFor="agw-lng" className="field-label">
                        Longitude
                      </label>
                      <span className="field-required">Opsional</span>
                    </div>
                    <input
                      id="agw-lng"
                      type="number"
                      inputMode="decimal"
                      step="any"
                      className="field-input"
                      value={longitude}
                      onChange={(e) => setLongitude(e.target.value)}
                      placeholder="Contoh: 109.2984"
                    />
                  </div>
                </div>

                <div className="card-raised" aria-label="Ringkasan pendaftaran kebun">
                  <p className="text-sm text-secondary">
                    <strong>Ringkasan:</strong> {selectedVillageName} → {selectedBlockName}
                    {gardenName.trim() ? ` → ${gardenName.trim()}` : ''}
                  </p>
                </div>
              </>
            )}

            <div className="modal-actions">
              {step === 0 ? (
                <button type="button" className="btn btn-secondary" onClick={onClose}>
                  Batal
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={saving}
                  onClick={() => {
                    setError(null);
                    setStep(0);
                  }}
                >
                  Kembali
                </button>
              )}

              {step === 0 ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={Boolean(optionsError) || loadingOptions}
                  onClick={handleNext}
                >
                  Lanjut
                </button>
              ) : (
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Menyimpan…' : error ? 'Coba lagi' : 'Simpan kebun'}
                </button>
              )}
            </div>
          </form>
        </>
      )}
    </ModalDialog>
  );
}
