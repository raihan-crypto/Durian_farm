import { useEffect, useMemo, useState } from 'react';

interface TerritoryLocationCardProps {
  heading?: string;
  administrativeText: string;
  addressText?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
  fallbackLatitude?: number | string | null;
  fallbackLongitude?: number | string | null;
  fallbackLabel?: string;
}

interface ValidCoordinates {
  lat: number;
  lng: number;
  isFallback: boolean;
  badgeLabel: string;
}

export function parseCoordinatePair(
  lat: number | string | null | undefined,
  lng: number | string | null | undefined,
): { lat: number; lng: number } | null {
  if (lat === null || lat === undefined || lat === '') {
    return null;
  }
  if (lng === null || lng === undefined || lng === '') {
    return null;
  }
  const latNum = typeof lat === 'number' ? lat : Number(String(lat).trim());
  const lngNum = typeof lng === 'number' ? lng : Number(String(lng).trim());
  if (!Number.isFinite(latNum) || !Number.isFinite(lngNum)) {
    return null;
  }
  if (latNum < -90 || latNum > 90 || lngNum < -180 || lngNum > 180) {
    return null;
  }
  return { lat: latNum, lng: lngNum };
}

/**
 * Honest Location & Map section per TERRITORY_GARDEN_DARKMODE_DESIGN_SPEC §4 & §7:
 * - Renders an interactive OpenStreetMap embed + attribution when valid coordinates exist.
 * - Clearly labels parent fallback coordinates (e.g. "Perkiraan lokasi Desa").
 * - Never fabricates coordinates: shows "Lokasi belum ditambahkan." alongside textual hierarchy when absent.
 * - Preserves textual location & coordinates for keyboard/screen-reader users and tile-load failures.
 */
export function TerritoryLocationCard({
  heading = 'Lokasi & Peta',
  administrativeText,
  addressText,
  latitude,
  longitude,
  fallbackLatitude,
  fallbackLongitude,
  fallbackLabel = 'Perkiraan lokasi Desa',
}: TerritoryLocationCardProps) {
  const resolved = useMemo<ValidCoordinates | null>(() => {
    const direct = parseCoordinatePair(latitude, longitude);
    if (direct) {
      return {
        ...direct,
        isFallback: false,
        badgeLabel: 'Titik koordinat tercatat',
      };
    }
    const fallback = parseCoordinatePair(fallbackLatitude, fallbackLongitude);
    if (fallback) {
      return {
        ...fallback,
        isFallback: true,
        badgeLabel: fallbackLabel,
      };
    }
    return null;
  }, [latitude, longitude, fallbackLatitude, fallbackLongitude, fallbackLabel]);

  const [mapLoadFailed, setMapLoadFailed] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    setMapLoadFailed(false);
  }, [resolved?.lat, resolved?.lng, resolved?.isFallback]);

  const mapUrls = useMemo(() => {
    if (!resolved) {
      return null;
    }
    const delta = resolved.isFallback ? 0.02 : 0.006;
    const minLng = Math.max(-180, resolved.lng - delta).toFixed(6);
    const minLat = Math.max(-90, resolved.lat - delta).toFixed(6);
    const maxLng = Math.min(180, resolved.lng + delta).toFixed(6);
    const maxLat = Math.min(90, resolved.lat + delta).toFixed(6);
    const marker = `${resolved.lat.toFixed(6)},${resolved.lng.toFixed(6)}`;
    const zoom = resolved.isFallback ? 14 : 16;

    return {
      embedUrl: `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(
        `${minLng},${minLat},${maxLng},${maxLat}`,
      )}&layer=mapnik&marker=${encodeURIComponent(marker)}${reloadNonce > 0 ? `&r=${reloadNonce}` : ''}`,
      externalUrl: `https://www.openstreetmap.org/?mlat=${resolved.lat.toFixed(
        6,
      )}&mlon=${resolved.lng.toFixed(6)}#map=${zoom}/${resolved.lat.toFixed(6)}/${resolved.lng.toFixed(6)}`,
    };
  }, [resolved, reloadNonce]);

  return (
    <div className="location-panel" aria-label={heading}>
      <div className="page-header-row">
        <div>
          <h2 className="panel-heading">{heading}</h2>
          <p className="text-sm text-secondary" style={{ marginTop: 2 }}>
            {administrativeText || 'Wilayah administratif belum tersedia'}
          </p>
        </div>

        {resolved ? (
          <span
            className={
              resolved.isFallback
                ? 'status-badge status-badge--info'
                : 'status-badge status-badge--success'
            }
          >
            <span aria-hidden="true">{resolved.isFallback ? 'i' : '✓'}</span>
            <span>{resolved.badgeLabel}</span>
          </span>
        ) : (
          <span className="status-badge">
            <span aria-hidden="true">○</span>
            <span>Tanpa titik koordinat</span>
          </span>
        )}
      </div>

      {addressText && (
        <p className="text-sm text-secondary">
          <strong>Alamat / Catatan Lokasi:</strong> {addressText}
        </p>
      )}

      {resolved && mapUrls ? (
        <div className="location-map-wrap">
          {mapLoadFailed ? (
            <div className="card-raised" role="status" style={{ margin: 12, display: 'grid', gap: 10 }}>
              <p className="text-sm text-secondary">
                Peta tidak dapat dimuat. Informasi lokasi tetap tersedia di bawah.
              </p>
              <div>
                <button
                  type="button"
                  className="btn btn-secondary btn-compact"
                  onClick={() => {
                    setMapLoadFailed(false);
                    setReloadNonce((n) => n + 1);
                  }}
                >
                  Coba lagi
                </button>
              </div>
            </div>
          ) : (
            <iframe
              key={`${resolved.lat}-${resolved.lng}-${reloadNonce}`}
              title={`Peta lokasi ${administrativeText}`}
              src={mapUrls.embedUrl}
              className="location-map-iframe"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              onError={() => setMapLoadFailed(true)}
            />
          )}

          <div className="location-map-footer">
            <span style={{ fontVariantNumeric: 'tabular-nums' }}>
              Koordinat: {resolved.lat.toFixed(6)}, {resolved.lng.toFixed(6)}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <a
                href={mapUrls.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="breadcrumb-link"
              >
                Buka peta penuh ↗
              </a>
              <span>© Kontributor OpenStreetMap</span>
            </span>
          </div>
        </div>
      ) : (
        <div className="card-raised" role="status">
          <p className="text-sm text-secondary">Lokasi belum ditambahkan.</p>
        </div>
      )}
    </div>
  );
}
