import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { useAuth } from '../auth/AuthContext';
import { env } from '../config/env';
import { ROUTES } from '../router';
import { formatRoleLabel } from '../utils/format';
import {
  CalendarRangeIcon,
  ChevronDownIcon,
  ClipboardLeafIcon,
  CloseXIcon,
  CloudSunIcon,
  DashboardIcon,
  DropletSprayIcon,
  FileAuditIcon,
  FlowerFruitIcon,
  GardenPlotIcon,
  GlobeHomeIcon,
  HarvestScaleIcon,
  LayersIcon,
  LeafMarkIcon,
  LogOutIcon,
  MapPinIcon,
  MenuBarsIcon,
  PackageBoxIcon,
  QrGridIcon,
  RefreshIcon,
  RulerIcon,
  ShieldCheckIcon,
  SidebarCollapseIcon,
  TagIcon,
  TrashArchiveIcon,
  TreeCanopyIcon,
  UserCheckIcon,
  UsersIcon,
} from './Icons';
import { ModalDialog } from './ModalDialog';
import { ThemeSwitcher } from './ThemeSwitcher';

export type AdminNavKey =
  | 'dashboard'
  | 'villages'
  | 'blocks'
  | 'gardens'
  | 'actors'
  | 'actors-petani'
  | 'actors-tenaga-kerja'
  | 'varieties'
  | 'trees'
  | 'tree-measurements'
  | 'products'
  | 'activities'
  | 'act-fertilization'
  | 'act-spraying'
  | 'act-flowering-fruit'
  | 'harvest'
  | 'harvest-seasons'
  | 'harvest-sessions'
  | 'admin'
  | 'admin-users'
  | 'admin-roles'
  | 'qrCodes'
  | 'admin-audit'
  | 'admin-sync'
  | 'admin-trash'
  | 'monitoring';

interface AdminLayoutProps {
  activePage: AdminNavKey;
  breadcrumbTitle: string;
  onNavigate: (path: string) => void;
  children: ReactNode;
}

type SidebarGroupId = 'territory' | 'trees' | 'activities' | 'harvest' | 'system';

interface SidebarLeafItem {
  key: AdminNavKey;
  matchKeys?: AdminNavKey[];
  label: string;
  path: string;
}

interface SidebarGroup {
  id: SidebarGroupId;
  title: string;
  items: SidebarLeafItem[];
}

interface WorkspaceShellContextValue {
  syncPageChrome: (activePage: AdminNavKey, breadcrumbTitle: string) => void;
}

const WorkspaceShellContext = createContext<WorkspaceShellContextValue | null>(null);

const SIDEBAR_COLLAPSE_STORAGE_KEY = 'durian_farm_sidebar_collapsed';
const SIDEBAR_ACCORDION_STORAGE_KEY = 'durian_farm_sidebar_open_groups_v1';
const SIDEBAR_SCROLL_STORAGE_KEY = 'durian_farm_sidebar_scroll_v1';

function loadStoredOpenGroups(): Record<SidebarGroupId, boolean> {
  const defaults: Record<SidebarGroupId, boolean> = {
    territory: true,
    trees: true,
    activities: false,
    harvest: false,
    system: false,
  };
  if (typeof window === 'undefined') {
    return defaults;
  }
  try {
    const raw = window.localStorage.getItem(SIDEBAR_ACCORDION_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<Record<SidebarGroupId, boolean>>;
    return { ...defaults, ...parsed };
  } catch {
    return defaults;
  }
}

function renderNavIcon(key: AdminNavKey) {
  switch (key) {
    case 'dashboard':
      return <DashboardIcon size={17} />;
    case 'monitoring':
      return <CloudSunIcon size={17} />;
    case 'villages':
      return <MapPinIcon size={17} />;
    case 'blocks':
      return <LayersIcon size={17} />;
    case 'gardens':
      return <GardenPlotIcon size={17} />;
    case 'actors':
    case 'actors-petani':
      return <UserCheckIcon size={17} />;
    case 'actors-tenaga-kerja':
      return <UsersIcon size={17} />;
    case 'varieties':
      return <TagIcon size={17} />;
    case 'trees':
      return <TreeCanopyIcon size={17} />;
    case 'tree-measurements':
      return <RulerIcon size={17} />;
    case 'products':
      return <PackageBoxIcon size={17} />;
    case 'activities':
    case 'act-fertilization':
      return <ClipboardLeafIcon size={17} />;
    case 'act-spraying':
      return <DropletSprayIcon size={17} />;
    case 'act-flowering-fruit':
      return <FlowerFruitIcon size={17} />;
    case 'harvest-seasons':
      return <CalendarRangeIcon size={17} />;
    case 'harvest':
    case 'harvest-sessions':
      return <HarvestScaleIcon size={17} />;
    case 'admin':
    case 'admin-users':
    case 'admin-roles':
      return <ShieldCheckIcon size={17} />;
    case 'qrCodes':
      return <QrGridIcon size={17} />;
    case 'admin-audit':
      return <FileAuditIcon size={17} />;
    case 'admin-sync':
      return <RefreshIcon size={17} />;
    case 'admin-trash':
      return <TrashArchiveIcon size={17} />;
  }
}

function isItemActive(item: SidebarLeafItem, activePage: AdminNavKey): boolean {
  if (item.key === activePage) return true;
  return Boolean(item.matchKeys?.includes(activePage));
}

function isPlainLeftClick(e: MouseEvent<HTMLAnchorElement>): boolean {
  return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
}

interface WorkspaceShellProps {
  initialActivePage?: AdminNavKey;
  initialBreadcrumbTitle?: string;
  onNavigate: (path: string) => void;
  children: ReactNode;
}

/**
 * Persistent Authenticated Shell per PRD_WEB_UI_NAVIGATION_AND_MINOR_IMPROVEMENTS (FR-NAV-01..FR-NAV-15):
 * - Mounted once across authenticated route transitions so the sidebar never remounts or resets scroll.
 * - Independent scroll container on .sidebar-nav with scrollIntoView({ block: 'nearest', behavior: 'instant' })
 *   applied ONLY when an activated route item lies outside the visible sidebar viewport.
 * - Route destinations use semantic <a href> links; group accordions use <button aria-expanded>.
 * - Global topbar holds ONLY mobile drawer toggle, Breadcrumb, and ThemeSwitcher (never entity create buttons).
 */
export function WorkspaceShell({
  initialActivePage = 'dashboard',
  initialBreadcrumbTitle = 'Dashboard',
  onNavigate,
  children,
}: WorkspaceShellProps) {
  const { user, roles, permissions, logout } = useAuth();
  const baseAccordionId = useId();

  const [activePage, setActivePage] = useState<AdminNavKey>(initialActivePage);
  const [breadcrumbTitle, setBreadcrumbTitle] = useState<string>(initialBreadcrumbTitle);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(SIDEBAR_COLLAPSE_STORAGE_KEY) === '1';
  });
  const [openGroups, setOpenGroups] = useState<Record<SidebarGroupId, boolean>>(
    loadStoredOpenGroups,
  );
  const sidebarNavRef = useRef<HTMLElement | null>(null);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const syncPageChrome = useCallback((nextPage: AdminNavKey, nextBreadcrumb: string) => {
    setActivePage((prev) => (prev === nextPage ? prev : nextPage));
    setBreadcrumbTitle((prev) => (prev === nextBreadcrumb ? prev : nextBreadcrumb));
  }, []);

  const contextValue = useMemo<WorkspaceShellContextValue>(
    () => ({ syncPageChrome }),
    [syncPageChrome],
  );

  // Update SPA document title on route/breadcrumb change
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = `${breadcrumbTitle} | ${env.appName}`;
    }
  }, [breadcrumbTitle]);

  const isSuperAdmin = roles.includes('super_admin');
  const isAdmin = isSuperAdmin || roles.includes('admin');
  const isOwner = !isAdmin && (roles.includes('petani') || roles.includes('owner'));
  const isVillageGov = !isAdmin && roles.includes('pemerintah_desa');
  const isFieldWorker =
    !isAdmin &&
    !isOwner &&
    !isVillageGov &&
    (roles.includes('tenaga_kerja') || roles.includes('farmer'));

  const hasPermission = useCallback(
    (perm: string) => isSuperAdmin || permissions.includes(perm),
    [isSuperAdmin, permissions],
  );

  // Target 5-group sidebar mapping per PRD_WEB_UI_NAVIGATION_AND_MINOR_IMPROVEMENTS §6
  const sidebarGroups: SidebarGroup[] = useMemo(() => {
    const groups: SidebarGroup[] = [];

    // 1. Wilayah & Kepemilikan: Desa; Blok; Kebun; Petani (memuat pilihan Petani & Tenaga Kerja)
    const territoryItems: SidebarLeafItem[] = [];
    if (hasPermission('territory.view')) {
      territoryItems.push(
        { key: 'villages', label: 'Desa', path: ROUTES.villages },
        { key: 'blocks', label: 'Blok', path: ROUTES.blocks },
        { key: 'gardens', label: 'Kebun', path: ROUTES.gardens },
      );
    }
    if (hasPermission('ownership.view')) {
      territoryItems.push({
        key: 'actors-petani',
        matchKeys: ['actors', 'actors-tenaga-kerja'],
        label: 'Petani',
        path: ROUTES.actors,
      });
    }
    if (territoryItems.length > 0) {
      groups.push({
        id: 'territory',
        title: 'Wilayah & Kepemilikan',
        items: territoryItems,
      });
    }

    // 2. Pohon & Varietas: Varietas Durian; Pohon Durian; Pengukuran Pohon
    const treeItems: SidebarLeafItem[] = [];
    if (hasPermission('trees.view')) {
      treeItems.push(
        { key: 'varieties', label: 'Varietas Durian', path: ROUTES.varieties },
        { key: 'trees', label: 'Pohon Durian', path: ROUTES.trees },
      );
    }
    if (hasPermission('trees.view') || hasPermission('trees.measure')) {
      treeItems.push({
        key: 'tree-measurements',
        label: 'Pengukuran Pohon',
        path: ROUTES.treeMeasurements,
      });
    }
    if (treeItems.length > 0) {
      groups.push({
        id: 'trees',
        title: 'Pohon & Varietas',
        items: treeItems,
      });
    }

    // 3. Produk & Aktivitas: Produk Pertanian; Pemupukan; Penyemprotan; Pembungaan & Perkembangan Buah
    const activityItems: SidebarLeafItem[] = [];
    if (hasPermission('products.view')) {
      activityItems.push({
        key: 'products',
        label: 'Produk Pertanian',
        path: ROUTES.products,
      });
    }
    if (hasPermission('activities.view')) {
      activityItems.push(
        {
          key: 'act-fertilization',
          matchKeys: ['activities'],
          label: 'Pemupukan',
          path: ROUTES.activityFertilization,
        },
        {
          key: 'act-spraying',
          label: 'Penyemprotan',
          path: ROUTES.activitySpraying,
        },
        {
          key: 'act-flowering-fruit',
          label: 'Pembungaan & Perkembangan Buah',
          path: ROUTES.activityFloweringFruit,
        },
      );
    }
    if (activityItems.length > 0) {
      groups.push({
        id: 'activities',
        title: 'Produk & Aktivitas',
        items: activityItems,
      });
    }

    // 4. Panen: Musim Panen; Sesi Panen
    if (hasPermission('harvest.view') || hasPermission('reports.view')) {
      const harvestItems: SidebarLeafItem[] = [];
      if (hasPermission('harvest.view')) {
        harvestItems.push({
          key: 'harvest-seasons',
          label: 'Musim Panen',
          path: ROUTES.harvestSeasons,
        });
      }
      harvestItems.push({
        key: 'harvest-sessions',
        matchKeys: ['harvest'],
        label: 'Sesi Panen',
        path: ROUTES.harvestSessions,
      });
      groups.push({
        id: 'harvest',
        title: 'Panen',
        items: harvestItems,
      });
    }

    // 5. Sistem & Audit: Role & Permission; Pusat QR Code; Audit Log; Log Sinkronisasi; Pusat Data Terhapus
    const systemItems: SidebarLeafItem[] = [];
    if (
      hasPermission('users.view') ||
      hasPermission('users.manage') ||
      hasPermission('organizations.view') ||
      hasPermission('roles.view')
    ) {
      systemItems.push({
        key: 'admin-roles',
        matchKeys: ['admin', 'admin-users'],
        label: 'Role & Permission',
        path: ROUTES.adminRoles,
      });
    }
    if (hasPermission('trees.view')) {
      systemItems.push({
        key: 'qrCodes',
        label: 'Pusat QR Code',
        path: ROUTES.qrCodes,
      });
    }
    if (hasPermission('audit.view')) {
      systemItems.push({
        key: 'admin-audit',
        label: 'Audit Log',
        path: ROUTES.adminAudit,
      });
    }
    if (hasPermission('audit.view') || (isAdmin && hasPermission('sync.access'))) {
      systemItems.push({
        key: 'admin-sync',
        label: 'Log Sinkronisasi',
        path: ROUTES.adminSync,
      });
    }
    if (isSuperAdmin) {
      systemItems.push({
        key: 'admin-trash',
        label: 'Pusat Data Terhapus',
        path: ROUTES.adminTrash,
      });
    }
    if (systemItems.length > 0) {
      groups.push({
        id: 'system',
        title: 'Sistem & Audit',
        items: systemItems,
      });
    }

    return groups;
  }, [hasPermission, isAdmin, isSuperAdmin]);

  // Restore saved sidebar scroll position once on initial shell mount
  useLayoutEffect(() => {
    const nav = sidebarNavRef.current;
    if (!nav || typeof window === 'undefined') return;
    try {
      const saved = Number(window.sessionStorage.getItem(SIDEBAR_SCROLL_STORAGE_KEY) || 0);
      if (Number.isFinite(saved) && saved > 0) {
        nav.scrollTop = saved;
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  function persistSidebarScroll() {
    const nav = sidebarNavRef.current;
    if (!nav || typeof window === 'undefined') return;
    try {
      window.sessionStorage.setItem(SIDEBAR_SCROLL_STORAGE_KEY, String(nav.scrollTop));
    } catch {
      // Ignore storage errors
    }
  }

  // Auto-open parent accordion group on direct link / Back / Forward, and bring active item into view ONLY if clipped
  useLayoutEffect(() => {
    const activeGroup = sidebarGroups.find((g) =>
      g.items.some((it) => isItemActive(it, activePage)),
    );
    if (activeGroup && !openGroups[activeGroup.id]) {
      setOpenGroups((prev) => {
        if (prev[activeGroup.id]) return prev;
        const next = { ...prev, [activeGroup.id]: true };
        if (typeof window !== 'undefined') {
          try {
            window.localStorage.setItem(SIDEBAR_ACCORDION_STORAGE_KEY, JSON.stringify(next));
          } catch {
            // Ignore storage errors
          }
        }
        return next;
      });
      return;
    }

    const nav = sidebarNavRef.current;
    if (!nav) return;
    const activeLink = nav.querySelector<HTMLElement>('[aria-current="page"]');
    if (!activeLink) return;

    const navRect = nav.getBoundingClientRect();
    const itemRect = activeLink.getBoundingClientRect();
    if (navRect.height > 0 && (itemRect.top < navRect.top || itemRect.bottom > navRect.bottom)) {
      activeLink.scrollIntoView({ block: 'nearest', behavior: 'instant' as ScrollBehavior });
      persistSidebarScroll();
    }
  }, [activePage, sidebarGroups, openGroups]);

  function toggleGroup(id: SidebarGroupId) {
    setOpenGroups((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(SIDEBAR_ACCORDION_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
      }
      return next;
    });
  }

  function toggleDesktopCollapse() {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(SIDEBAR_COLLAPSE_STORAGE_KEY, next ? '1' : '0');
        } catch {
          // Ignore storage errors
        }
      }
      return next;
    });
  }

  function handleRouteLinkClick(e: MouseEvent<HTMLAnchorElement>, path: string) {
    if (!isPlainLeftClick(e)) {
      return;
    }
    e.preventDefault();
    persistSidebarScroll();
    setSidebarOpen(false);
    onNavigate(path);
  }

  // Escape closes mobile drawer
  useEffect(() => {
    if (!sidebarOpen) {
      return;
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setSidebarOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sidebarOpen]);

  async function confirmLogout() {
    setLoggingOut(true);
    try {
      await logout();
      onNavigate(ROUTES.login);
    } finally {
      setLoggingOut(false);
      setShowLogoutDialog(false);
    }
  }

  const portalSubtitle = isOwner
    ? 'Petani / Pengelola Kebun'
    : isVillageGov
      ? 'Pemerintah Desa'
      : isFieldWorker
        ? 'Tenaga Kerja'
        : 'Pengelola';

  const primaryRoleLabel = roles[0] ? formatRoleLabel(roles[0]) : portalSubtitle;
  const userInitial = (user?.name?.trim()?.[0] ?? 'D').toUpperCase();
  const layoutClassName = sidebarCollapsed ? 'admin-layout is-collapsed' : 'admin-layout';
  const isDashboardActive = activePage === 'dashboard';

  return (
    <WorkspaceShellContext.Provider value={contextValue}>
      <div className={layoutClassName}>
        <a href="#workspace-main" className="skip-link">
          Langsung ke konten utama
        </a>

        <div
          className={sidebarOpen ? 'sidebar-scrim is-open' : 'sidebar-scrim'}
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />

        <aside
          className={sidebarOpen ? 'admin-sidebar is-open' : 'admin-sidebar'}
          aria-label="Portal perkebunan"
        >
          <div className="sidebar-header">
            <a
              href={ROUTES.landing}
              className="brand"
              onClick={(e) => handleRouteLinkClick(e, ROUTES.landing)}
            >
              <span className="brand-mark">
                <LeafMarkIcon size={18} />
              </span>
              {!sidebarCollapsed && (
                <span className="brand-copy">
                  <span className="brand-name">{env.appName}</span>
                  <span className="brand-sub">{portalSubtitle}</span>
                </span>
              )}
              {sidebarCollapsed && <span className="sr-only">{env.appName}</span>}
            </a>
            <button
              type="button"
              className="sidebar-icon-btn sidebar-collapse-btn"
              aria-label={sidebarCollapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
              onClick={toggleDesktopCollapse}
            >
              <SidebarCollapseIcon size={17} collapsed={sidebarCollapsed} />
            </button>
            <button
              type="button"
              className="sidebar-icon-btn sidebar-close"
              aria-label="Tutup menu"
              onClick={() => setSidebarOpen(false)}
            >
              <CloseXIcon size={18} />
            </button>
          </div>

          <nav
            ref={sidebarNavRef}
            className="sidebar-nav"
            aria-label="Menu utama"
            onScroll={persistSidebarScroll}
          >
            {/* Direct top-level link: Dashboard */}
            <div className="sidebar-direct-top">
              <a
                href={ROUTES.dashboard}
                className={isDashboardActive ? 'sidebar-item is-active' : 'sidebar-item'}
                aria-current={isDashboardActive ? 'page' : undefined}
                onClick={(e) => handleRouteLinkClick(e, ROUTES.dashboard)}
              >
                <span className="sidebar-item-icon">
                  <DashboardIcon size={17} />
                </span>
                {!sidebarCollapsed && <span className="sidebar-item-label">Dashboard</span>}
                {sidebarCollapsed && <span className="sr-only">Dashboard</span>}
              </a>
            </div>

            {/* 5 Accessible Accordion Groups */}
            {sidebarGroups.map((group) => {
              const isExpanded = openGroups[group.id];
              const hasActiveChild = group.items.some((it) => isItemActive(it, activePage));
              const panelId = `${baseAccordionId}-group-${group.id}`;

              if (sidebarCollapsed) {
                return (
                  <div key={group.id} className="sidebar-group sidebar-group--collapsed">
                    <div
                      className="sidebar-collapsed-sep"
                      role="separator"
                      aria-label={group.title}
                    />
                    <ul className="sidebar-list">
                      {group.items.map((item) => {
                        const isActive = isItemActive(item, activePage);
                        return (
                          <li key={item.key}>
                            <a
                              href={item.path}
                              className={isActive ? 'sidebar-item is-active' : 'sidebar-item'}
                              aria-current={isActive ? 'page' : undefined}
                              aria-label={item.label}
                              onClick={(e) => handleRouteLinkClick(e, item.path)}
                            >
                              <span className="sidebar-item-icon">{renderNavIcon(item.key)}</span>
                              <span className="sr-only">{item.label}</span>
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              }

              return (
                <div key={group.id} className="sidebar-group">
                  <button
                    type="button"
                    className={
                      hasActiveChild && !isExpanded
                        ? 'sidebar-accordion-trigger has-active-child'
                        : 'sidebar-accordion-trigger'
                    }
                    aria-expanded={isExpanded}
                    aria-controls={panelId}
                    onClick={() => toggleGroup(group.id)}
                  >
                    <span className="sidebar-accordion-label">
                      <span>{group.title}</span>
                      {hasActiveChild && !isExpanded && (
                        <>
                          <span className="sidebar-active-dot" aria-hidden="true" />
                          <span className="sr-only">(berisi halaman aktif)</span>
                        </>
                      )}
                    </span>
                    <span
                      className={isExpanded ? 'sidebar-chevron is-open' : 'sidebar-chevron'}
                      aria-hidden="true"
                    >
                      <ChevronDownIcon size={14} />
                    </span>
                  </button>

                  <ul id={panelId} className="sidebar-list sidebar-sublist" hidden={!isExpanded}>
                    {group.items.map((item) => {
                      const isActive = isItemActive(item, activePage);
                      return (
                        <li key={item.key}>
                          <a
                            href={item.path}
                            className={isActive ? 'sidebar-item is-active' : 'sidebar-item'}
                            aria-current={isActive ? 'page' : undefined}
                            onClick={(e) => handleRouteLinkClick(e, item.path)}
                          >
                            <span className="sidebar-item-icon">{renderNavIcon(item.key)}</span>
                            <span className="sidebar-item-label">{item.label}</span>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </nav>

          <div className="sidebar-footer">
            <a
              href={ROUTES.landing}
              className="sidebar-utility-link"
              onClick={(e) => handleRouteLinkClick(e, ROUTES.landing)}
            >
              <GlobeHomeIcon size={16} />
              {!sidebarCollapsed && <span>Halaman Publik</span>}
              {sidebarCollapsed && <span className="sr-only">Halaman Publik</span>}
            </a>

            <div className="sidebar-account">
              {!sidebarCollapsed ? (
                <>
                  <span className="sidebar-avatar" aria-hidden="true">
                    {userInitial}
                  </span>
                  <div className="sidebar-account-meta">
                    <span className="sidebar-account-name">{user?.name || 'Pengguna'}</span>
                    <span className="sidebar-account-role">{primaryRoleLabel}</span>
                  </div>
                  <button
                    type="button"
                    className="sidebar-icon-btn sidebar-logout-btn"
                    aria-label="Keluar dari akun"
                    onClick={() => setShowLogoutDialog(true)}
                  >
                    <LogOutIcon size={16} />
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="sidebar-icon-btn sidebar-logout-btn"
                  aria-label="Keluar dari akun"
                  onClick={() => setShowLogoutDialog(true)}
                >
                  <LogOutIcon size={17} />
                </button>
              )}
            </div>
          </div>
        </aside>

        <div className="admin-main-col">
          <header className="admin-topbar">
            <div className="topbar-left">
              <button
                type="button"
                className="btn btn-secondary sidebar-toggle"
                aria-label="Buka menu"
                aria-expanded={sidebarOpen}
                onClick={() => setSidebarOpen(true)}
              >
                <MenuBarsIcon size={17} />
                <span>Menu</span>
              </button>
              <nav aria-label="Breadcrumb">
                <p className="breadcrumb">
                  <a
                    href={ROUTES.dashboard}
                    className="breadcrumb-root"
                    onClick={(e) => handleRouteLinkClick(e, ROUTES.dashboard)}
                  >
                    Dashboard
                  </a>
                  {breadcrumbTitle !== 'Dashboard' && (
                    <>
                      <span className="breadcrumb-sep" aria-hidden="true">
                        /
                      </span>
                      <strong>{breadcrumbTitle}</strong>
                    </>
                  )}
                </p>
              </nav>
            </div>

            <div className="topbar-right">
              <ThemeSwitcher />
            </div>
          </header>

          <main id="workspace-main" className="admin-content" tabIndex={-1}>
            {children}
          </main>
        </div>

        <ModalDialog
          open={showLogoutDialog}
          titleId="logout-dialog-title"
          onClose={() => setShowLogoutDialog(false)}
          busy={loggingOut}
        >
          <h2 id="logout-dialog-title">Keluar dari {env.appName}?</h2>
          <p className="text-body text-secondary">
            Sesi akses Anda pada perangkat ini akan diakhiri. Anda dapat masuk kembali kapan saja.
          </p>
          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              autoFocus
              disabled={loggingOut}
              onClick={() => setShowLogoutDialog(false)}
            >
              Batal
            </button>
            <button
              type="button"
              className="btn btn-danger"
              disabled={loggingOut}
              onClick={() => void confirmLogout()}
            >
              {loggingOut ? 'Keluar…' : 'Keluar'}
            </button>
          </div>
        </ModalDialog>
      </div>
    </WorkspaceShellContext.Provider>
  );
}

/**
 * Page wrapper that syncs active sidebar key & breadcrumb title to the persistent
 * <WorkspaceShell> without remounting the sidebar or placing create buttons in the global topbar.
 */
export function AdminLayout({
  activePage,
  breadcrumbTitle,
  onNavigate,
  children,
}: AdminLayoutProps) {
  const shell = useContext(WorkspaceShellContext);

  useLayoutEffect(() => {
    shell?.syncPageChrome(activePage, breadcrumbTitle);
  }, [shell, activePage, breadcrumbTitle]);

  if (shell) {
    return <>{children}</>;
  }

  return (
    <WorkspaceShell
      initialActivePage={activePage}
      initialBreadcrumbTitle={breadcrumbTitle}
      onNavigate={onNavigate}
    >
      {children}
    </WorkspaceShell>
  );
}
