import {
  resolveTreeStatusMeta,
  TREE_STATUS_META,
  TREE_STATUS_OPTIONS,
  type TreeDomainStatus,
  type TreeStatusDescriptor,
} from '../utils/treeStatus';

export { TREE_STATUS_META, TREE_STATUS_OPTIONS, resolveTreeStatusMeta };
export type { TreeDomainStatus, TreeStatusDescriptor };

function renderStatusShape(iconName: TreeStatusDescriptor['iconName']) {
  switch (iconName) {
    case 'check':
      return (
        <svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M5.2 8.2L7.1 10.1L10.9 6.1"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'pause':
      return (
        <svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.4" />
          <path
            d="M6.5 5.6V10.4M9.5 5.6V10.4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'attention':
      return (
        <svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="none">
          <path
            d="M8 2.3L14.1 13.1H1.9L8 2.3Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M8 6.3V9.3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="8" cy="11.3" r="0.8" fill="currentColor" />
        </svg>
      );
    case 'condition':
      return (
        <svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="none">
          <path
            d="M8 1.8L14.2 8L8 14.2L1.8 8L8 1.8Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M8 5.2V8.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="8" cy="10.9" r="0.8" fill="currentColor" />
        </svg>
      );
    case 'eye':
      return (
        <svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="none">
          <path
            d="M1.6 8C2.9 5.3 5.2 3.9 8 3.9C10.8 3.9 13.1 5.3 14.4 8C13.1 10.7 10.8 12.1 8 12.1C5.2 12.1 2.9 10.7 1.6 8Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <circle cx="8" cy="8" r="1.9" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );
    case 'cross':
      return (
        <svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.4" />
          <path
            d="M5.8 5.8L10.2 10.2M10.2 5.8L5.8 10.2"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'archive':
      return (
        <svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="none">
          <rect x="2.2" y="3" width="11.6" height="2.8" rx="0.8" stroke="currentColor" strokeWidth="1.4" />
          <path
            d="M3.2 5.8V12.2C3.2 12.75 3.65 13.2 4.2 13.2H11.8C12.35 13.2 12.8 12.75 12.8 12.2V5.8"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <path d="M6.4 8.6H9.6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
  }
}

interface TreeStatusBadgeProps {
  status: string | null | undefined;
}

export function TreeStatusBadge({ status }: TreeStatusBadgeProps) {
  const meta = resolveTreeStatusMeta(status);
  return (
    <span className={`tree-status-badge tree-status-badge--${meta.tokenRole}`}>
      {renderStatusShape(meta.iconName)}
      <span>{meta.label}</span>
    </span>
  );
}
