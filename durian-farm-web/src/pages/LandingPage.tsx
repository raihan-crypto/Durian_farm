import { useEffect, useId, useState, type FormEvent } from 'react';
import { apiClient, ApiError, extractPublicTreeToken } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { LeafMarkIcon, QrGridIcon } from '../components/Icons';
import { ThemeSwitcher } from '../components/ThemeSwitcher';
import { env } from '../config/env';
import { ROUTES } from '../router';
import type { PublicTreePayload } from '../types/api';
import { formatDateId, formatDecimalId } from '../utils/format';

interface LandingPageProps {
  initialQrToken?: string | null;
  isFocusedQrView?: boolean;
  onNavigate: (path: string) => void;
}

const WORKFLOW_COLUMNS = [
  {
    index: '01',
    title: 'Kebun dan pohon',
    description:
      'Kelola susunan wilayah desa, blok, kebun, varietas, dan ukuran pertumbuhan setiap pohon durian dalam satu alur rapi.',
  },
  {
    index: '02',
    title: 'Kegiatan dan panen',
    description:
      'Simpan histori pemupukan, penyemprotan, pembungaan, perkembangan buah, serta pencatatan sesi dan berat panen tanpa menimpa arsip lama.',
  },
  {
    index: '03',
    title: 'Pencatatan lapangan',
    description:
      'Catat pekerjaan melalui aplikasi mobile saat sinyal terbatas; perubahan disinkronkan ketika koneksi tersedia.',
  },
];

const SPECIMEN_HIERARCHY = [
  {
    level: 'Wilayah',
    label: 'Desa',
    note: 'Unit wilayah administrasi perkebunan',
    segment: '06.05',
  },
  {
    level: 'Area',
    label: 'Blok',
    note: 'Pembagian hamparan dalam satu desa',
    segment: '06.05.01',
  },
  {
    level: 'Lahan',
    label: 'Kebun',
    note: 'Kebun terkelola sesuai kepemilikan & penugasan',
    segment: '06.05.01.02',
  },
  {
    level: 'Individu',
    label: 'Pohon',
    note: 'Varietas, histori perawatan, ukuran, dan QR publik',
    segment: 'BWR-0001',
  },
];

function formatGeneralLocation(loc: PublicTreePayload['general_location']): string {
  if (!loc) {
    return 'Tidak ditampilkan';
  }
  return (
    [loc.village, loc.district, loc.regency, loc.province].filter(Boolean).join(', ') ||
    'Tidak ditampilkan'
  );
}

export function LandingPage({
  initialQrToken = null,
  isFocusedQrView = false,
  onNavigate,
}: LandingPageProps) {
  const { user } = useAuth();
  const qrInputId = useId();
  const qrHintId = useId();
  const qrErrorId = useId();

  const [tokenInput, setTokenInput] = useState(initialQrToken ?? '');
  const [treeData, setTreeData] = useState<PublicTreePayload | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lastQueriedToken, setLastQueriedToken] = useState<string | null>(null);

  async function lookupPublicTree(rawInput: string) {
    const token = extractPublicTreeToken(rawInput);
    if (!token) {
      setLookupError('Masukkan kode QR pohon atau tempel tautan QR terlebih dahulu.');
      setTreeData(null);
      return;
    }

    setLookupLoading(true);
    setLookupError(null);
    setLastQueriedToken(token);

    try {
      const data = await apiClient.publicTree(token);
      setTreeData(data);
    } catch (err) {
      setTreeData(null);
      if (err instanceof ApiError) {
        if (err.status === 404) {
          setLookupError(
            'Informasi pohon tidak ditemukan atau kode QR tidak aktif. Periksa kembali kode yang dimasukkan.',
          );
        } else if (err.status === 429) {
          setLookupError(
            'Terlalu banyak permintaan pengecekan dalam waktu singkat. Silakan tunggu sebentar lalu coba lagi.',
          );
        } else {
          setLookupError(err.message);
        }
      } else {
        setLookupError('Gagal memeriksa informasi pohon saat ini. Silakan coba lagi.');
      }
    } finally {
      setLookupLoading(false);
    }
  }

  useEffect(() => {
    if (initialQrToken) {
      setTokenInput(initialQrToken);
      void lookupPublicTree(initialQrToken);
    }
  }, [initialQrToken]);

  function handleQrSubmit(e: FormEvent) {
    e.preventDefault();
    void lookupPublicTree(tokenInput);
  }

  const qrResultSection = (
    <>
      {lookupLoading && (
        <div className="alert-box alert-box--info" role="status" aria-live="polite">
          <span>Memeriksa informasi pohon…</span>
        </div>
      )}

      {lookupError && (
        <div id={qrErrorId} className="alert-box alert-box--neutral" role="alert">
          <span>{lookupError}</span>
        </div>
      )}

      {treeData && !lookupLoading && (
        <div className="tree-card-result" aria-live="polite">
          <div className="tree-result-header">
            <div>
              <span className="status-badge status-badge--success">
                <span>{treeData.status || 'Terdaftar'}</span>
              </span>
              <h3>{treeData.tree_name || treeData.tree_code || 'Pohon Durian'}</h3>
              {treeData.tree_code && (
                <p className="text-sm text-secondary">
                  Kode pohon: <strong className="inline-code">{treeData.tree_code}</strong>
                </p>
              )}
            </div>
            {lastQueriedToken && (
              <a
                className="btn btn-secondary"
                href={`${env.apiBaseUrl}/t/${encodeURIComponent(lastQueriedToken)}`}
                target="_blank"
                rel="noreferrer"
              >
                Buka Halaman QR
              </a>
            )}
          </div>

          <div className="meta-grid">
            <div className="meta-tile">
              <span className="meta-tile-label">Varietas durian</span>
              <span className="meta-tile-value">{treeData.variety?.name ?? 'Belum tercatat'}</span>
              {treeData.variety?.origin && (
                <span className="meta-tile-sub">Asal: {treeData.variety.origin}</span>
              )}
            </div>

            <div className="meta-tile">
              <span className="meta-tile-label">Kebun dan wilayah umum</span>
              <span className="meta-tile-value">{treeData.garden?.name ?? 'Tidak ditampilkan'}</span>
              <span className="meta-tile-sub">
                {formatGeneralLocation(treeData.general_location)}
              </span>
            </div>

            <div className="meta-tile">
              <span className="meta-tile-label">Tanggal tanam dan usia</span>
              <span className="meta-tile-value">{treeData.age?.label ?? 'Belum tercatat'}</span>
              <span className="meta-tile-sub">Tanam: {formatDateId(treeData.planted_at)}</span>
            </div>

            <div className="meta-tile">
              <span className="meta-tile-label">Pengukuran terakhir</span>
              <span className="meta-tile-value">
                {treeData.latest_measurement?.height_m != null
                  ? `Tinggi ${formatDecimalId(treeData.latest_measurement.height_m)} m`
                  : 'Belum ada pengukuran'}
              </span>
              <span className="meta-tile-sub">
                {treeData.latest_measurement
                  ? `Diameter ${
                      treeData.latest_measurement.diameter_cm != null
                        ? `${formatDecimalId(treeData.latest_measurement.diameter_cm)} cm`
                        : '-'
                    } • Tajuk ${
                      treeData.latest_measurement.canopy_width_m != null
                        ? `${formatDecimalId(treeData.latest_measurement.canopy_width_m)} m`
                        : '-'
                    } (${formatDateId(treeData.latest_measurement.measured_at)})`
                  : 'Pengukuran pohon belum tersedia'}
              </span>
            </div>
          </div>

          {treeData.variety?.description && (
            <div className="card-raised">
              <p className="text-sm text-secondary">
                <strong>Tentang varietas:</strong> {treeData.variety.description}
              </p>
              {treeData.variety.characteristics && (
                <p className="text-sm text-secondary" style={{ marginTop: 6 }}>
                  <strong>Karakteristik:</strong> {treeData.variety.characteristics}
                </p>
              )}
            </div>
          )}

          {treeData.photos && treeData.photos.length > 0 && (
            <div>
              <p className="field-label" style={{ marginBottom: 10 }}>
                Foto Dokumentasi Pohon
              </p>
              <div className="photo-grid">
                {treeData.photos.map((photo, idx) => (
                  <figure key={`${photo.url}-${idx}`} className="photo-figure">
                    <img
                      src={photo.url}
                      alt={photo.caption || `Foto pohon ${treeData.tree_name || ''}`}
                      loading="lazy"
                    />
                    {photo.caption && <figcaption>{photo.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );

  // Halaman QR publik terfokus (/t/{token}) tanpa navigasi admin
  if (isFocusedQrView) {
    return (
      <div className="public-qr-shell">
        <a href="#main-content" className="skip-link">
          Lewati ke informasi pohon
        </a>

        <header className="landing-header">
          <div className="container header-inner">
            <a
              href={ROUTES.landing}
              className="lp-wordmark"
              onClick={(e) => {
                e.preventDefault();
                onNavigate(ROUTES.landing);
              }}
            >
              <span className="brand-mark">
                <LeafMarkIcon size={17} />
              </span>
              <span>Durian Farm</span>
            </a>

            <div className="header-actions">
              <ThemeSwitcher />
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onNavigate(ROUTES.landing)}
              >
                Beranda
              </button>
            </div>
          </div>
        </header>

        <main id="main-content" className="public-qr-main">
          <div className="container">
            <section className="card qr-panel" aria-labelledby="public-qr-heading">
              <div>
                <p className="lp-eyebrow">Informasi Pohon Publik</p>
                <h1 id="public-qr-heading" className="lp-section-title" style={{ marginBottom: 8 }}>
                  Ringkasan Informasi Pohon
                </h1>
                <p className="text-body text-secondary">
                  Halaman ini menampilkan informasi pohon yang diizinkan bagi publik tanpa data
                  pribadi pemilik atau koordinat presisi kebun.
                </p>
              </div>
              {qrResultSection}
            </section>
          </div>
        </main>

        <footer className="lp-footer">
          <div className="container footer-inner">
            <p className="text-sm text-secondary">
              Durian Farm — Sistem Informasi Manajemen Perkebunan Durian.
            </p>
          </div>
        </footer>
      </div>
    );
  }

  return (
    <div className="lp-shell">
      <a href="#main-content" className="skip-link">
        Lewati ke konten utama
      </a>

      <header className="landing-header">
        <div className="container lp-header-inner">
          <a
            href={ROUTES.landing}
            className="lp-wordmark"
            onClick={(e) => {
              e.preventDefault();
              onNavigate(ROUTES.landing);
            }}
          >
            <span className="brand-mark">
              <LeafMarkIcon size={17} />
            </span>
            <span>Durian Farm</span>
          </a>

          <nav className="lp-nav" aria-label="Navigasi utama">
            <a href="#fitur">Fitur</a>
            <a href="#cek-qr">Cek QR</a>
          </nav>

          <div className="header-actions">
            <ThemeSwitcher />
            {!user && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onNavigate(ROUTES.register)}
              >
                Daftar akun
              </button>
            )}
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate(user ? ROUTES.dashboard : ROUTES.login)}
            >
              {user ? 'Buka Dashboard' : 'Masuk'}
            </button>
          </div>
        </div>
      </header>

      <main id="main-content">
        {/* Bagian 1: Hero dengan Kartu Indeks Hierarki (Field Ledger Specimen) */}
        <section className="lp-hero">
          <div className="container lp-hero-grid">
            <div className="lp-hero-copy">
              <p className="lp-eyebrow">Sistem Informasi Perkebunan Durian</p>
              <h1 className="lp-hero-title">Kelola data kebun durian dengan lebih teratur.</h1>
              <p className="lp-hero-desc">
                Catat susunan kebun, pohon, kegiatan perawatan, dan hasil panen dalam satu buku
                kerja digital yang tenang dan terstruktur.
              </p>

              <div className="lp-hero-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onNavigate(user ? ROUTES.dashboard : ROUTES.login)}
                >
                  {user ? 'Buka Dashboard' : 'Masuk'}
                </button>
                <a href="#cek-qr" className="btn btn-secondary">
                  <QrGridIcon size={16} />
                  <span>Cek informasi pohon</span>
                </a>
              </div>
            </div>

            <aside className="lp-specimen" aria-label="Contoh struktur hierarki data perkebunan">
              <div className="lp-specimen-head">
                <span className="lp-specimen-kicker">Indeks Hierarki Perkebunan</span>
                <span className="lp-specimen-code">06.05.01.02-BWR-0001</span>
              </div>
              <ol className="lp-specimen-list">
                {SPECIMEN_HIERARCHY.map((item) => (
                  <li key={item.label} className="lp-specimen-row">
                    <span className="lp-specimen-level">{item.level}</span>
                    <div>
                      <span className="lp-specimen-name">{item.label}</span>
                      <span className="lp-specimen-desc">{item.note}</span>
                    </div>
                    <span className="lp-specimen-seg">{item.segment}</span>
                  </li>
                ))}
              </ol>
              <div className="lp-specimen-foot">
                Contoh format nomor induk sistem dari tingkat desa hingga individu pohon.
              </div>
            </aside>
          </div>
        </section>

        {/* Bagian 2: Alur kerja editorial 3 kolom tanpa kartu berat */}
        <section id="fitur" className="lp-section lp-section--bordered">
          <div className="container">
            <div className="lp-section-head">
              <h2 className="lp-section-title">Data perkebunan dalam satu alur kerja.</h2>
            </div>

            <div className="lp-editorial-grid">
              {WORKFLOW_COLUMNS.map((col) => (
                <article key={col.title} className="lp-editorial-col">
                  <span className="lp-editorial-num" aria-hidden="true">
                    {col.index}
                  </span>
                  <h3>{col.title}</h3>
                  <p>{col.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Bagian 3: Instrumen lacak informasi publik pohon via QR */}
        <section id="cek-qr" className="lp-section lp-section--tinted">
          <div className="container">
            <div className="lp-section-head">
              <h2 className="lp-section-title">Periksa informasi pohon.</h2>
              <p className="lp-section-desc">
                Masukkan kode atau tautan QR untuk melihat informasi pohon yang tersedia bagi
                publik tanpa perlu masuk ke akun pengelola.
              </p>
            </div>

            <div className="lp-qr-box">
              <form onSubmit={handleQrSubmit} className="qr-form" noValidate>
                <div className="field">
                  <div className="field-label-row">
                    <label htmlFor={qrInputId} className="field-label">
                      Kode QR pohon atau tautan QR
                    </label>
                  </div>
                  <input
                    id={qrInputId}
                    type="text"
                    className="field-input"
                    style={{ fontFamily: 'var(--font-mono)', fontSize: '0.875rem' }}
                    value={tokenInput}
                    onChange={(e) => setTokenInput(e.target.value)}
                    placeholder="Contoh: QSbd89l5nnkXUqSMYOKYvlSCNQfteAhilCGuG45Z"
                    aria-describedby={lookupError ? `${qrHintId} ${qrErrorId}` : qrHintId}
                    aria-invalid={Boolean(lookupError)}
                    autoComplete="off"
                    spellCheck={false}
                  />
                  <p id={qrHintId} className="field-hint">
                    Tempel token 40 karakter atau tautan halaman publik pohon (/t/…).
                  </p>
                </div>

                <button type="submit" className="btn btn-primary" disabled={lookupLoading}>
                  {lookupLoading ? 'Memeriksa…' : 'Cek informasi'}
                </button>
              </form>

              {qrResultSection}
            </div>
          </div>
        </section>
      </main>

      <footer className="lp-footer">
        <div className="container footer-inner">
          <p className="text-sm text-secondary">
            Durian Farm — Sistem Informasi Manajemen Perkebunan Durian.
          </p>
        </div>
      </footer>
    </div>
  );
}
