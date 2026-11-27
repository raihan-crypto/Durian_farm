const MONTH_NAMES_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

const numberFormatter = new Intl.NumberFormat('id-ID');
const weightFormatter = new Intl.NumberFormat('id-ID', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatNumberId(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) {
    return '0';
  }
  return numberFormatter.format(value);
}

export function formatDecimalId(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) {
    return '0';
  }
  return weightFormatter.format(value);
}

/**
 * Formats an ISO date string (YYYY-MM-DD or ISO timestamp) to `dd MMM yyyy`
 * per DESIGN_SPEC.md §6.
 */
export function formatDateId(isoDate: string | null | undefined): string {
  if (!isoDate) {
    return 'Belum tercatat';
  }
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) {
    return isoDate;
  }
  const year = match[1];
  const monthIndex = Number(match[2]) - 1;
  const day = match[3];
  const monthLabel = MONTH_NAMES_ID[monthIndex];
  if (!monthLabel) {
    return isoDate;
  }
  return `${day} ${monthLabel} ${year}`;
}

const ROLE_LABELS_ID: Record<string, string> = {
  super_admin: 'Super Administrator',
  admin: 'Administrator',
  petani: 'Petani / Pengelola Kebun',
  owner: 'Pemilik Kebun',
  tenaga_kerja: 'Tenaga Kerja Lapangan',
  farmer: 'Tenaga Kerja Lapangan',
  pemerintah_desa: 'Pemerintah Desa',
  plantation_manager: 'Pengelola Perkebunan',
};

export function formatRoleLabel(role: string): string {
  return ROLE_LABELS_ID[role] ?? role;
}

export function describeRoleScope(roles: string[]): string {
  if (roles.includes('super_admin') || roles.includes('admin')) {
    return 'Cakupan seluruh wilayah organisasi yang terdaftar.';
  }
  if (roles.includes('pemerintah_desa')) {
    return 'Cakupan wilayah desa yang ditetapkan pada akun Anda.';
  }
  if (roles.includes('petani') || roles.includes('owner')) {
    return 'Cakupan kebun milik Anda beserta data pohon dan laporan terkait.';
  }
  if (roles.includes('tenaga_kerja') || roles.includes('farmer')) {
    return 'Cakupan blok dan kebun yang ditugaskan kepada Anda.';
  }
  return 'Cakupan data mengikuti izin akun Anda di server.';
}
