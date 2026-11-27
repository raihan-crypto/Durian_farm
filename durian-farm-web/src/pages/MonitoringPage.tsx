import { useCallback, useEffect, useState } from 'react';
import { apiClient, ApiError } from '../api/client';
import { AdminLayout } from '../components/AdminLayout';
import type { GardenItem, IotDeviceItem, WeatherRecordItem } from '../types/api';
import { formatDateId, formatDecimalId, formatNumberId } from '../utils/format';

interface MonitoringPageProps {
  onNavigate: (path: string) => void;
}

export function MonitoringPage({ onNavigate }: MonitoringPageProps) {
  const [tab, setTab] = useState<'weather' | 'iot'>('weather');
  const [gardens, setGardens] = useState<GardenItem[]>([]);
  const [selectedGardenId, setSelectedGardenId] = useState('');
  const [weather, setWeather] = useState<WeatherRecordItem | null>(null);
  const [devices, setDevices] = useState<IotDeviceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    apiClient
      .gardens({ per_page: 50 }, controller.signal)
      .then((res) => {
        if (controller.signal.aborted) return;
        const list = res?.items ?? [];
        setGardens(list);
        if (list.length === 1) {
          setSelectedGardenId(list[0].id);
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const loadData = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      try {
        if (tab === 'weather') {
          if (!selectedGardenId) {
            setWeather(null);
            setLoading(false);
            return;
          }
          const w = await apiClient.weatherLatest(selectedGardenId, signal);
          if (!signal?.aborted) setWeather(w ?? null);
        } else {
          const res = await apiClient.iotDevices({ per_page: 50 }, signal);
          if (!signal?.aborted) setDevices(res?.items ?? []);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (err instanceof ApiError && err.status === 404 && tab === 'weather') {
          if (!signal?.aborted) setWeather(null);
        } else if (!signal?.aborted) {
          setError(err instanceof ApiError ? err.message : 'Data pemantauan gagal dimuat.');
        }
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [tab, selectedGardenId],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadData(controller.signal);
    return () => controller.abort();
  }, [loadData]);

  const conditionText = weather?.weather_condition || weather?.condition || null;
  const humidityVal = weather?.humidity_percent ?? weather?.humidity_pct ?? null;
  const updatedTime = weather?.recorded_at || weather?.fetched_at || weather?.created_at || null;

  return (
    <AdminLayout
      activePage="monitoring"
      breadcrumbTitle="Cuaca & IoT"
      onNavigate={onNavigate}
    >
      <section className="card">
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Cuaca &amp; Perangkat IoT</h1>
            <p className="text-body text-secondary">
              Pemantauan cuaca lokasi kebun dan status telemetri sensor tanpa kontrol perangkat
              fisik.
            </p>
          </div>
          {tab === 'weather' && gardens.length > 1 && (
            <select
              aria-label="Pilih lokasi kebun"
              className="field-input filter-select"
              value={selectedGardenId}
              onChange={(e) => setSelectedGardenId(e.target.value)}
            >
              <option value="">Pilih kebun ({formatNumberId(gardens.length)})…</option>
              {gardens.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="tab-strip" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'weather'}
            className={tab === 'weather' ? 'tab-btn is-active' : 'tab-btn'}
            onClick={() => setTab('weather')}
          >
            Cuaca Terkini
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'iot'}
            className={tab === 'iot' ? 'tab-btn is-active' : 'tab-btn'}
            onClick={() => setTab('iot')}
          >
            Perangkat IoT
          </button>
        </div>

        {error && (
          <div className="alert-box alert-box--error" role="alert" style={{ marginTop: 16 }}>
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <p className="text-body text-secondary" style={{ marginTop: 20 }}>
            Memuat data pemantauan…
          </p>
        ) : tab === 'weather' ? (
          !selectedGardenId ? (
            <div className="empty-state" style={{ marginTop: 20 }}>
              <strong>Pilih lokasi kebun terlebih dahulu</strong>
              <p>
                {gardens.length === 0
                  ? 'Belum ada kebun dalam cakupan akun Anda.'
                  : 'Gunakan pilihan kebun di atas untuk melihat cuaca lokasi yang sesuai.'}
              </p>
            </div>
          ) : !weather ? (
            <div className="empty-state" style={{ marginTop: 20 }}>
              <strong>Data cuaca belum tersedia</strong>
              <p>Belum ada rekaman cuaca dari penyedia untuk kebun ini.</p>
            </div>
          ) : (
            <div className="meta-grid" style={{ marginTop: 20 }}>
              <div className="meta-tile">
                <span className="meta-tile-label">Kondisi</span>
                <span className="meta-tile-value">{conditionText || 'Belum tersedia'}</span>
                {weather.source && <span className="meta-tile-sub">Sumber: {weather.source}</span>}
              </div>
              <div className="meta-tile">
                <span className="meta-tile-label">Suhu</span>
                <span className="meta-tile-value">
                  {weather.temperature_c != null
                    ? `${formatDecimalId(weather.temperature_c)} °C`
                    : 'Belum tersedia'}
                </span>
              </div>
              <div className="meta-tile">
                <span className="meta-tile-label">Kelembapan</span>
                <span className="meta-tile-value">
                  {humidityVal != null ? `${formatDecimalId(humidityVal)} %` : 'Belum tersedia'}
                </span>
              </div>
              <div className="meta-tile">
                <span className="meta-tile-label">Diperbarui</span>
                <span className="meta-tile-value">
                  {updatedTime ? formatDateId(updatedTime) : 'Belum tersedia'}
                </span>
              </div>
            </div>
          )
        ) : devices.length === 0 ? (
          <div className="empty-state" style={{ marginTop: 20 }}>
            <strong>Belum ada perangkat IoT terdaftar</strong>
            <p>Perangkat sensor yang didaftarkan pada area pemantauan akan muncul di sini.</p>
          </div>
        ) : (
          <div className="table-wrap" style={{ marginTop: 20 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Perangkat</th>
                  <th>Area Pemantauan</th>
                  <th>Status</th>
                  <th>Terakhir Terlihat</th>
                </tr>
              </thead>
              <tbody>
                {devices.map((d) => (
                  <tr key={d.id}>
                    <td>
                      <strong>{d.name}</strong>
                      {d.device_code && (
                        <div className="text-sm text-secondary">Kode: {d.device_code}</div>
                      )}
                    </td>
                    <td>{d.monitoring_area?.name ?? 'Belum tersedia'}</td>
                    <td>
                      <span
                        className={
                          d.status === 'active'
                            ? 'status-badge status-badge--success'
                            : 'status-badge'
                        }
                      >
                        <span>{d.status === 'active' ? 'Aktif' : 'Tidak aktif'}</span>
                      </span>
                    </td>
                    <td>{d.last_seen_at ? formatDateId(d.last_seen_at) : 'Belum tersedia'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </AdminLayout>
  );
}
