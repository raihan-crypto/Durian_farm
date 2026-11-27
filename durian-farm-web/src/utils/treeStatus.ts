export type TreeDomainStatus =
  | 'active'
  | 'inactive'
  | 'unproductive'
  | 'sick'
  | 'monitoring'
  | 'dead'
  | 'removed';

export interface TreeStatusDescriptor {
  status: TreeDomainStatus;
  label: string;
  tokenRole:
    | 'success'
    | 'neutral-raised'
    | 'warning'
    | 'error'
    | 'info'
    | 'neutral-outline'
    | 'neutral-divider';
  iconName: 'check' | 'pause' | 'attention' | 'condition' | 'eye' | 'cross' | 'archive';
}

/**
 * Canonical Tree Status mapping per WEB_UI_NAVIGATION_AND_MINOR_IMPROVEMENTS_DESIGN_SPEC.md §6.
 */
export const TREE_STATUS_META: Record<TreeDomainStatus, TreeStatusDescriptor> = {
  active: {
    status: 'active',
    label: 'Aktif',
    tokenRole: 'success',
    iconName: 'check',
  },
  inactive: {
    status: 'inactive',
    label: 'Nonaktif',
    tokenRole: 'neutral-raised',
    iconName: 'pause',
  },
  unproductive: {
    status: 'unproductive',
    label: 'Tidak produktif',
    tokenRole: 'warning',
    iconName: 'attention',
  },
  sick: {
    status: 'sick',
    label: 'Sakit',
    tokenRole: 'error',
    iconName: 'condition',
  },
  monitoring: {
    status: 'monitoring',
    label: 'Dipantau',
    tokenRole: 'info',
    iconName: 'eye',
  },
  dead: {
    status: 'dead',
    label: 'Mati',
    tokenRole: 'neutral-outline',
    iconName: 'cross',
  },
  removed: {
    status: 'removed',
    label: 'Dikeluarkan',
    tokenRole: 'neutral-divider',
    iconName: 'archive',
  },
};

export const TREE_STATUS_OPTIONS: Array<{ value: TreeDomainStatus; label: string }> = [
  { value: 'active', label: TREE_STATUS_META.active.label },
  { value: 'monitoring', label: TREE_STATUS_META.monitoring.label },
  { value: 'unproductive', label: TREE_STATUS_META.unproductive.label },
  { value: 'sick', label: TREE_STATUS_META.sick.label },
  { value: 'inactive', label: TREE_STATUS_META.inactive.label },
  { value: 'dead', label: TREE_STATUS_META.dead.label },
  { value: 'removed', label: TREE_STATUS_META.removed.label },
];

export function resolveTreeStatusMeta(rawStatus: string | null | undefined): {
  label: string;
  tokenRole: TreeStatusDescriptor['tokenRole'];
  iconName: TreeStatusDescriptor['iconName'];
} {
  const key = (rawStatus ?? '').trim().toLowerCase() as TreeDomainStatus;
  if (key in TREE_STATUS_META) {
    return TREE_STATUS_META[key];
  }
  return {
    label: rawStatus?.trim() || 'Belum diketahui',
    tokenRole: 'neutral-raised',
    iconName: 'pause',
  };
}
