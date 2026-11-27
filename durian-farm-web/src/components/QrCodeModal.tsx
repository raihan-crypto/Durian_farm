import { useCallback, useEffect, useState } from 'react';
import { apiClient, ApiError } from '../api/client';
import { ROUTES } from '../router';
import type { QrPublicFieldsMeta, TreeItem, TreeQrCodeItem } from '../types/api';

interface QrCodeModalProps {
  open: boolean;
  tree: Pick<
    TreeItem,
    'id' | 'tree_code' | 'tree_identity_number' | 'tree_name' | 'garden' | 'variety'
  >;
  initialQrCode?: TreeQrCodeItem | null;
  canManage: boolean;
  onClose: () => void;
  onNavigate?: (path: string) => void;
  onUpdated?: (updated: TreeQrCodeItem) => void;
}

const PUBLIC_FIELD_LABELS: Record<string, string> = {
  tree_code: 'Kode pohon',
  tree_name: 'Nama pohon',
  variety: 'Varietas durian',
  garden: 'Nama kebun',
  general_location: 'Wilayah umum (desa/kecamatan)',
  planted_at: 'Tanggal tanam',
  age: 'Usia tanam',
  status: 'Status kondisi pohon',
  photos: 'Foto dokumentasi pohon',
  latest_measurement: 'Pengukuran terakhir',
};

function sanitizeFileSegment(value: string): string {
  return value.replace(/[^A-Za-z0-9_-]/g, '_');
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function QrCodeModal({
  open,
  tree,
  initialQrCode = null,
  canManage,
  onClose,
  onNavigate,
  onUpdated,
}: QrCodeModalProps) {
  const [qrCode, setQrCode] = useState<TreeQrCodeItem | null>(initialQrCode);
  const [svgObjectUrl, setSvgObjectUrl] = useState<string | null>(null);
  const [svgMarkup, setSvgMarkup] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [confirmRegen, setConfirmRegen] = useState(false);

  // Progressive disclosure for whitelist configuration
  const [showFieldConfig, setShowFieldConfig] = useState(false);
  const [fieldsMeta, setFieldsMeta] = useState<QrPublicFieldsMeta | null>(null);
  const [selectedFields, setSelectedFields] = useState<string[]>([]);

  const activeToken = qrCode?.public_token || qrCode?.token || '';

  const loadQrPreview = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      try {
        const [meta, svgBlob] = await Promise.all([
          apiClient.treeQrCode(tree.id, signal),
          apiClient.fetchTreeQrImageBlob(tree.id, { format: 'svg', size: 320, signal }),
        ]);
        if (signal?.aborted) return;
        const text = await svgBlob.text();
        if (signal?.aborted) return;
        const objectUrl = URL.createObjectURL(svgBlob);
        setQrCode(meta);
        setSelectedFields(meta.public_fields ?? []);
        setSvgMarkup(text);
        setSvgObjectUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return objectUrl;
        });
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (!signal?.aborted) {
          setError(err instanceof ApiError ? err.message : 'Gagal menyiapkan pratinjau QR Code.');
        }
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [tree.id],
  );

  useEffect(() => {
    if (!open) return;
    setFeedback(null);
    setConfirmRegen(false);
    setShowFieldConfig(false);
    const controller = new AbortController();
    void loadQrPreview(controller.signal);
    return () => {
      controller.abort();
    };
  }, [open, loadQrPreview]);

  useEffect(() => {
    return () => {
      if (svgObjectUrl) {
        URL.revokeObjectURL(svgObjectUrl);
      }
    };
  }, [svgObjectUrl]);

  useEffect(() => {
    if (!open || !showFieldConfig || fieldsMeta) return;
    const controller = new AbortController();
    apiClient
      .qrPublicFieldsMeta(controller.signal)
      .then((res) => {
        if (!controller.signal.aborted) {
          setFieldsMeta(res);
          if (selectedFields.length === 0) {
            setSelectedFields(res.default_fields ?? []);
          }
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [open, showFieldConfig, fieldsMeta, selectedFields.length]);

  if (!open) return null;

  const publicLink =
    qrCode?.public_url ||
    (typeof window !== 'undefined' && activeToken
      ? `${window.location.origin}/t/${encodeURIComponent(activeToken)}`
      : '');

  async function handleDownload(format: 'svg' | 'png') {
    setBusyAction(`download-${format}`);
    setError(null);
    try {
      const blob = await apiClient.fetchTreeQrImageBlob(tree.id, {
        format,
        size: format === 'png' ? 600 : 360,
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `qr-${sanitizeFileSegment(tree.tree_code)}.${format}`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      setFeedback(`File QR ${format.toUpperCase()} siap diunduh.`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : `Gagal mengunduh file ${format.toUpperCase()}.`);
    } finally {
      setBusyAction(null);
    }
  }

  async function handleCopyPublicUrl() {
    if (!publicLink) return;
    try {
      await navigator.clipboard.writeText(publicLink);
      setFeedback('Tautan publik QR berhasil disalin.');
    } catch {
      setFeedback(`Tautan publik: ${publicLink}`);
    }
  }

  function handlePrintLabel() {
    if (!svgMarkup) return;
    const win = window.open('', '_blank', 'width=560,height=680');
    if (!win) {
      setError('Jendela cetak diblokir peramban. Izinkan pop-up untuk mencetak label QR.');
      return;
    }
    const titleText = escapeHtml(tree.tree_name || tree.tree_code);
    const codeText = escapeHtml(tree.tree_identity_number || tree.tree_code);
    const gardenText = escapeHtml(tree.garden?.name || 'Durian Farm');
    const varietyText = escapeHtml(tree.variety?.name || '');

    win.document.write(`<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Label QR — ${titleText}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; margin: 0; padding: 24px; color: #111; background: #fff; display: grid; place-items: center; }
    .qr-sheet { border: 2px solid #1f241f; border-radius: 12px; padding: 24px; width: 320px; text-align: center; }
    .qr-brand { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #3f6b50; margin: 0 0 8px; }
    .qr-box { background: #fff; padding: 14px; display: inline-block; }
    .qr-box svg { width: 220px; height: 220px; display: block; }
    .qr-title { font-size: 18px; font-weight: 700; margin: 10px 0 4px; }
    .qr-meta { font-size: 13px; color: #333; margin: 2px 0; }
    .qr-code { font-family: ui-monospace, monospace; font-size: 12px; margin-top: 6px; padding: 4px 8px; background: #f3f5f1; border-radius: 6px; display: inline-block; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <div class="qr-sheet">
    <p class="qr-brand">${gardenText}</p>
    <div class="qr-box">${svgMarkup}</div>
    <h1 class="qr-title">${titleText}</h1>
    ${varietyText ? `<p class="qr-meta">Varietas: ${varietyText}</p>` : ''}
    <div class="qr-code">${codeText}</div>
  </div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`);
    win.document.close();
  }

  async function handleToggleActive() {
    if (!qrCode) return;
    setBusyAction('toggle');
    setError(null);
    try {
      const updated = await apiClient.updateTreeQrCode(tree.id, { is_active: !qrCode.is_active });
      setQrCode(updated);
      onUpdated?.(updated);
      setFeedback(
        updated.is_active
          ? 'QR pohon diaktifkan untuk pemindaian publik.'
          : 'QR pohon dinonaktifkan. Pemindaian publik tidak menampilkan data.',
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal mengubah status QR Code.');
    } finally {
      setBusyAction(null);
    }
  }

  async function handleRegenerate() {
    setBusyAction('regen');
    setError(null);
    try {
      const updated = await apiClient.regenerateTreeQrCode(tree.id);
      setQrCode(updated);
      onUpdated?.(updated);
      setConfirmRegen(false);
      await loadQrPreview();
      setFeedback('QR pohon berhasil dibuat ulang. Label cetak lama tidak lagi berlaku.');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal membuat ulang QR Code.');
    } finally {
      setBusyAction(null);
    }
  }

  async function handleSavePublicFields() {
    if (!qrCode) return;
    setBusyAction('fields');
    setError(null);
    try {
      const updated = await apiClient.updateTreeQrCode(tree.id, {
        public_fields: selectedFields,
      });
      setQrCode(updated);
      onUpdated?.(updated);
      setShowFieldConfig(false);
      setFeedback('Pengaturan informasi publik QR berhasil disimpan.');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal menyimpan kolom publik QR.');
    } finally {
      setBusyAction(null);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="qr-modal-title">
      <div className="modal-card modal-card--wide qr-studio-modal">
        <div className="page-header-row">
          <div>
            <span className={qrCode?.is_active !== false ? 'status-badge status-badge--success' : 'status-badge'}>
              <span>{qrCode?.is_active !== false ? 'QR Aktif' : 'QR Nonaktif'}</span>
            </span>
            <h2 id="qr-modal-title" style={{ marginTop: 8 }}>
              QR Code — {tree.tree_name || tree.tree_code}
            </h2>
            <p className="text-sm text-secondary">
              {tree.garden?.name ?? 'Kebun'} • Kode: {tree.tree_identity_number || tree.tree_code}
            </p>
          </div>
          <button type="button" className="btn btn-secondary btn-compact" onClick={onClose}>
            Tutup
          </button>
        </div>

        {feedback && (
          <div className="alert-box alert-box--info" role="status">
            <span className="alert-icon" aria-hidden="true">✓</span>
            <span>{feedback}</span>
          </div>
        )}
        {error && (
          <div className="alert-box alert-box--error" role="alert">
            <span className="alert-icon" aria-hidden="true">!</span>
            <span>{error}</span>
          </div>
        )}

        <div className="qr-preview-frame">
          {loading ? (
            <p className="text-body text-secondary">Menyiapkan kode QR resolusi tajam…</p>
          ) : svgObjectUrl ? (
            <img
              src={svgObjectUrl}
              alt={`Kode QR untuk pohon ${tree.tree_name || tree.tree_code}`}
              className="qr-preview-img"
              width={240}
              height={240}
            />
          ) : (
            <p className="text-body text-secondary">Pratinjau QR belum tersedia.</p>
          )}
          <p className="text-sm text-secondary" style={{ textAlign: 'center', margin: 0 }}>
            Halaman publik hanya menampilkan informasi whitelist tanpa nama/telepon pemilik atau koordinat GPS presisi.
          </p>
        </div>

        <div className="qr-action-grid">
          <button
            type="button"
            className="btn btn-primary"
            disabled={loading || busyAction !== null}
            onClick={() => void handleDownload('png')}
          >
            {busyAction === 'download-png' ? 'Mengunduh…' : 'Unduh PNG (Cetak)'}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={loading || busyAction !== null}
            onClick={() => void handleDownload('svg')}
          >
            {busyAction === 'download-svg' ? 'Mengunduh…' : 'Unduh SVG (Vektor)'}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={loading || !svgMarkup}
            onClick={handlePrintLabel}
          >
            Cetak Label
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={!publicLink}
            onClick={() => void handleCopyPublicUrl()}
          >
            Salin Tautan Publik
          </button>
        </div>

        <div className="row-actions" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          {activeToken && onNavigate ? (
            <button
              type="button"
              className="text-link-btn"
              onClick={() => {
                onClose();
                onNavigate(`${ROUTES.landing}t/${encodeURIComponent(activeToken)}`.replace('//t/', '/t/'));
              }}
            >
              Buka halaman QR publik →
            </button>
          ) : (
            <span />
          )}

          {canManage && qrCode && (
            <div className="row-actions">
              <button
                type="button"
                className="btn btn-secondary btn-compact"
                disabled={busyAction !== null}
                onClick={() => setShowFieldConfig((prev) => !prev)}
              >
                {showFieldConfig ? 'Tutup kolom publik' : 'Atur kolom publik'}
              </button>
              <button
                type="button"
                className="btn btn-outline btn-compact"
                disabled={busyAction !== null}
                onClick={() => void handleToggleActive()}
              >
                {qrCode.is_active ? 'Nonaktifkan QR' : 'Aktifkan QR'}
              </button>
              <button
                type="button"
                className="btn btn-danger-outline btn-compact"
                disabled={busyAction !== null}
                onClick={() => setConfirmRegen(true)}
              >
                Buat ulang QR
              </button>
            </div>
          )}
        </div>

        {canManage && showFieldConfig && (
          <div className="card-raised" style={{ display: 'grid', gap: 12 }}>
            <div>
              <strong className="text-sm">Informasi yang Ditampilkan ke Publik (Whitelist)</strong>
              <p className="text-sm text-secondary" style={{ marginTop: 2 }}>
                Pilih data pohon yang boleh dilihat pengunjung saat memindai QR Code ini.
              </p>
            </div>
            <div className="checkbox-grid">
              {(fieldsMeta?.available_fields ?? Object.keys(PUBLIC_FIELD_LABELS)).map((field) => {
                const checked = selectedFields.includes(field);
                return (
                  <label key={field} className="checkbox-item">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => {
                        setSelectedFields((prev) =>
                          e.target.checked ? [...prev, field] : prev.filter((f) => f !== field),
                        );
                      }}
                    />
                    <span>{PUBLIC_FIELD_LABELS[field] || field}</span>
                  </label>
                );
              })}
            </div>
            <div className="row-actions" style={{ justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn-primary btn-compact"
                disabled={busyAction === 'fields'}
                onClick={() => void handleSavePublicFields()}
              >
                {busyAction === 'fields' ? 'Menyimpan…' : 'Simpan kolom publik'}
              </button>
            </div>
          </div>
        )}

        {confirmRegen && (
          <div className="alert-box alert-box--error" role="alert">
            <span className="alert-icon" aria-hidden="true">!</span>
            <div style={{ display: 'grid', gap: 10 }}>
              <div>
                <strong>Buat ulang token QR pohon ini?</strong>
                <p className="text-sm" style={{ marginTop: 4 }}>
                  Kode QR lama akan langsung berhenti berlaku dan tidak dapat menjadi rujukan lagi.
                  Pastikan label fisik pada pohon diganti dengan cetakan baru.
                </p>
              </div>
              <div className="row-actions">
                <button
                  type="button"
                  className="btn btn-secondary btn-compact"
                  disabled={busyAction === 'regen'}
                  onClick={() => setConfirmRegen(false)}
                >
                  Batal
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-compact"
                  disabled={busyAction === 'regen'}
                  onClick={() => void handleRegenerate()}
                >
                  {busyAction === 'regen' ? 'Membuat ulang…' : 'Ya, buat ulang QR'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
