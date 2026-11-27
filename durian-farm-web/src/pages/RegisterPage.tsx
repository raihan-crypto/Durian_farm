import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { apiClient, ApiError } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { LeafMarkIcon } from '../components/Icons';
import { ThemeSwitcher } from '../components/ThemeSwitcher';
import { env } from '../config/env';
import { ROUTES } from '../router';
import type {
  RegisterRequestPayload,
  RegistrationOptionsPayload,
  SelfRegisterRole,
} from '../types/api';

interface RegisterPageProps {
  onNavigate: (path: string) => void;
}

export const JUST_REGISTERED_SESSION_KEY = 'df_just_registered_account';

const DEFAULT_ROLES: RegistrationOptionsPayload['roles'] = [
  {
    value: 'owner',
    label: 'Pemilik Kebun',
    description: 'Buat akun terlebih dahulu, lalu daftarkan kebun pertama Anda dari Dashboard.',
  },
  {
    value: 'tenaga_kerja',
    label: 'Tenaga Kerja Lapangan',
    description: 'Catat aktivitas kebun pada area penugasan melalui aplikasi mobile.',
  },
  {
    value: 'pemerintah_desa',
    label: 'Pemerintah Desa',
    description: 'Pantau ringkasan wilayah desa dan ajukan penambahan blok.',
  },
];

export function RegisterPage({ onNavigate }: RegisterPageProps) {
  const { register } = useAuth();
  const baseId = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const [options, setOptions] = useState<RegistrationOptionsPayload>({
    villages: [],
    blocks: [],
    roles: DEFAULT_ROLES,
  });
  const [loadingOptions, setLoadingOptions] = useState(true);

  const [role, setRole] = useState<SelfRegisterRole>('owner');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedVillageId, setSelectedVillageId] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  useEffect(() => {
    let active = true;
    apiClient
      .registrationOptions()
      .then((data) => {
        if (!active || !data) {
          return;
        }
        setOptions({
          villages: data.villages ?? [],
          blocks: data.blocks ?? [],
          roles: data.roles?.length ? data.roles : DEFAULT_ROLES,
        });
      })
      .catch(() => {
        // Default role list remains usable
      })
      .finally(() => {
        if (active) {
          setLoadingOptions(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  function getError(key: string): string | undefined {
    return fieldErrors[key]?.[0];
  }

  function validate(): boolean {
    const nextErrors: Record<string, string[]> = {};

    if (!name.trim()) {
      nextErrors.name = ['Nama lengkap wajib diisi.'];
    }
    if (!email.trim() || !email.includes('@')) {
      nextErrors.email = ['Masukkan alamat email yang valid.'];
    }
    if (password.length < 8) {
      nextErrors.password = ['Kata sandi minimal 8 karakter.'];
    }
    if (password !== passwordConfirmation) {
      nextErrors.password_confirmation = ['Konfirmasi kata sandi tidak cocok.'];
    }
    if (role === 'pemerintah_desa' && !selectedVillageId) {
      nextErrors.village_id = ['Pilih desa wilayah kerja Anda.'];
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setError('Periksa kembali isian wajib sebelum mendaftar.');
      if (nextErrors.name) {
        nameRef.current?.focus();
      } else if (nextErrors.email) {
        emailRef.current?.focus();
      } else if (nextErrors.password) {
        passwordRef.current?.focus();
      }
      return false;
    }

    setFieldErrors({});
    setError(null);
    return true;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) {
      return;
    }

    const payload: RegisterRequestPayload = {
      name: name.trim(),
      email: email.trim(),
      password,
      password_confirmation: passwordConfirmation,
      role,
    };

    if (role === 'pemerintah_desa') {
      payload.village_id = selectedVillageId;
    }

    setSubmitting(true);
    setError(null);

    try {
      await register(payload);
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem(JUST_REGISTERED_SESSION_KEY, role);
      }
      onNavigate(ROUTES.dashboard);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.validationErrors) {
          setFieldErrors(err.validationErrors);
        }
        if (err.status === 429) {
          setError('Terlalu banyak percobaan pendaftaran. Tunggu sebentar lalu coba lagi.');
        } else if (err.status === 0) {
          setError(
            'Akun belum tersimpan karena server tidak dapat dihubungi. Isian Anda tetap aman; tekan Coba lagi.',
          );
        } else {
          setError(`Akun belum tersimpan. ${err.message}`);
        }
      } else {
        setError('Akun belum tersimpan karena kendala teknis. Silakan coba lagi.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <a href="#register-form-card" className="skip-link">
        Langsung ke formulir pendaftaran
      </a>

      <header className="auth-topbar">
        <div className="container auth-topbar-inner">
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
            <span>{env.appName}</span>
          </a>

          <div className="header-actions">
            <ThemeSwitcher />
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onNavigate(ROUTES.login)}
            >
              Masuk
            </button>
          </div>
        </div>
      </header>

      <main className="auth-main">
        <section
          id="register-form-card"
          className="card auth-card auth-card--register"
          aria-labelledby="register-title"
        >
          <div className="auth-heading">
            <p className="section-kicker">Pendaftaran Akun</p>
            <h1 id="register-title">Buat akun {env.appName}</h1>
            <p className="text-sm text-secondary">
              Pilih peran dan lengkapi identitas dasar. Kebun baru dapat didaftarkan sesudah akun
              aktif.
            </p>
          </div>

          {error && (
            <div className="alert-box alert-box--error" role="alert">
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <fieldset style={{ border: 'none', padding: 0, margin: 0 }} className="field">
              <div className="field-label-row">
                <legend className="field-label">Peran akun</legend>
                <span className="field-required">Wajib</span>
              </div>
              <div className="role-selector-grid">
                {options.roles.map((r) => {
                  const selected = role === r.value;
                  const desc =
                    r.value === 'owner'
                      ? 'Buat akun lebih dulu; pendaftaran kebun dilakukan dari Dashboard.'
                      : r.description;
                  return (
                    <label
                      key={r.value}
                      className={selected ? 'role-choice is-selected' : 'role-choice'}
                    >
                      <input
                        type="radio"
                        name="role"
                        value={r.value}
                        checked={selected}
                        onChange={() => {
                          setRole(r.value as SelfRegisterRole);
                          setError(null);
                          setFieldErrors({});
                        }}
                      />
                      <span>
                        <strong>{r.label}</strong>
                        {desc && <span className="text-sm text-secondary">{desc}</span>}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="field">
              <div className="field-label-row">
                <label htmlFor={`${baseId}-name`} className="field-label">
                  Nama lengkap
                </label>
                <span className="field-required">Wajib</span>
              </div>
              <input
                ref={nameRef}
                id={`${baseId}-name`}
                type="text"
                className="field-input"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: H. Rahmat Hidayat"
                aria-invalid={Boolean(getError('name'))}
              />
              {getError('name') && <p className="field-error">{getError('name')}</p>}
            </div>

            <div className="field">
              <div className="field-label-row">
                <label htmlFor={`${baseId}-email`} className="field-label">
                  Alamat email
                </label>
                <span className="field-required">Wajib</span>
              </div>
              <input
                ref={emailRef}
                id={`${baseId}-email`}
                type="email"
                className="field-input"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@contoh.id"
                aria-invalid={Boolean(getError('email'))}
              />
              {getError('email') && <p className="field-error">{getError('email')}</p>}
            </div>

            <div className="field">
              <div className="field-label-row">
                <label htmlFor={`${baseId}-password`} className="field-label">
                  Kata sandi
                </label>
                <span className="field-required">Wajib</span>
              </div>
              <div className="password-row">
                <input
                  ref={passwordRef}
                  id={`${baseId}-password`}
                  type={showPassword ? 'text' : 'password'}
                  className="field-input"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                  aria-invalid={Boolean(getError('password'))}
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? 'Tutup' : 'Lihat'}
                </button>
              </div>
              {getError('password') && <p className="field-error">{getError('password')}</p>}
            </div>

            <div className="field">
              <div className="field-label-row">
                <label htmlFor={`${baseId}-confirm`} className="field-label">
                  Konfirmasi kata sandi
                </label>
                <span className="field-required">Wajib</span>
              </div>
              <input
                id={`${baseId}-confirm`}
                type={showPassword ? 'text' : 'password'}
                className="field-input"
                autoComplete="new-password"
                value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
                placeholder="Ulangi kata sandi"
                aria-invalid={Boolean(getError('password_confirmation'))}
              />
              {getError('password_confirmation') && (
                <p className="field-error">{getError('password_confirmation')}</p>
              )}
            </div>

            {role === 'pemerintah_desa' && (
              <div className="field">
                <div className="field-label-row">
                  <label htmlFor={`${baseId}-gov-village`} className="field-label">
                    Desa wilayah kerja
                  </label>
                  <span className="field-required">Wajib</span>
                </div>
                <select
                  id={`${baseId}-gov-village`}
                  className="field-input"
                  value={selectedVillageId}
                  onChange={(e) => setSelectedVillageId(e.target.value)}
                  disabled={loadingOptions}
                >
                  <option value="">
                    {loadingOptions ? 'Memuat daftar desa…' : 'Pilih desa'}
                  </option>
                  {options.villages.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                      {v.district ? ` — Kec. ${v.district}` : ''}
                    </option>
                  ))}
                </select>
                {getError('village_id') && <p className="field-error">{getError('village_id')}</p>}
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
              {submitting ? 'Membuat akun…' : error ? 'Coba lagi' : 'Buat akun'}
            </button>
          </form>

          <div className="auth-divider-links">
            <p className="text-sm text-secondary">
              Sudah memiliki akun?{' '}
              <a
                href={ROUTES.login}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(ROUTES.login);
                }}
              >
                Masuk ke ruang kerja
              </a>
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
