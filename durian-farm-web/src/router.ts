export type AppRoute =
  | { page: 'landing'; qrToken: string | null }
  | { page: 'login' }
  | { page: 'register' }
  | { page: 'dashboard' }
  | { page: 'villages' }
  | { page: 'villageDetail'; villageId: string }
  | { page: 'blocks' }
  | { page: 'blockDetail'; blockId: string }
  | { page: 'gardens' }
  | { page: 'gardenDetail'; gardenId: string }
  | { page: 'trees' }
  | { page: 'treeDetail'; treeId: string }
  | { page: 'qrCodes' }
  | { page: 'varieties' }
  | { page: 'products' }
  | { page: 'activities' }
  | { page: 'harvest' }
  | { page: 'actors' }
  | { page: 'admin' }
  | { page: 'monitoring' };

export const ROUTES = {
  landing: '/',
  login: '/login',
  register: '/register',
  dashboard: '/dashboard',
  villages: '/villages',
  villageDetail: (id: string) => `/villages/${encodeURIComponent(id)}`,
  blocks: '/blocks',
  blockDetail: (id: string) => `/blocks/${encodeURIComponent(id)}`,
  gardens: '/gardens',
  gardenDetail: (id: string) => `/gardens/${encodeURIComponent(id)}`,
  trees: '/trees',
  treeDetail: (id: string) => `/trees/${encodeURIComponent(id)}`,
  qrCodes: '/qr-codes',
  varieties: '/varieties',
  products: '/products',
  activities: '/activities',
  harvest: '/harvest',
  actors: '/actors',
  admin: '/admin',
  monitoring: '/monitoring',
} as const;

const PROTECTED_PAGES = new Set<AppRoute['page']>([
  'dashboard',
  'villages',
  'villageDetail',
  'blocks',
  'blockDetail',
  'gardens',
  'gardenDetail',
  'trees',
  'treeDetail',
  'qrCodes',
  'varieties',
  'products',
  'activities',
  'harvest',
  'actors',
  'admin',
  'monitoring',
]);
const GUEST_ONLY_PAGES = new Set<AppRoute['page']>(['login', 'register']);

export function parseRoute(pathname: string, search = ''): AppRoute {
  const normalized = pathname.replace(/\/+$/, '') || '/';

  if (normalized === '/login') return { page: 'login' };
  if (normalized === '/register') return { page: 'register' };
  if (normalized === '/dashboard') return { page: 'dashboard' };
  if (normalized === '/villages') return { page: 'villages' };
  if (normalized === '/blocks') return { page: 'blocks' };
  if (normalized === '/gardens') return { page: 'gardens' };
  if (normalized === '/trees') return { page: 'trees' };
  if (normalized === '/qr-codes') return { page: 'qrCodes' };
  if (normalized === '/varieties') return { page: 'varieties' };
  if (normalized === '/products') return { page: 'products' };
  if (normalized === '/activities') return { page: 'activities' };
  if (normalized === '/harvest') return { page: 'harvest' };
  if (normalized === '/actors') return { page: 'actors' };
  if (normalized === '/admin') return { page: 'admin' };
  if (normalized === '/monitoring') return { page: 'monitoring' };

  const villageDetailMatch = normalized.match(/^\/villages\/([^/]+)$/);
  if (villageDetailMatch?.[1]) {
    return { page: 'villageDetail', villageId: decodeURIComponent(villageDetailMatch[1]) };
  }

  const blockDetailMatch = normalized.match(/^\/blocks\/([^/]+)$/);
  if (blockDetailMatch?.[1]) {
    return { page: 'blockDetail', blockId: decodeURIComponent(blockDetailMatch[1]) };
  }

  const gardenDetailMatch = normalized.match(/^\/gardens\/([^/]+)$/);
  if (gardenDetailMatch?.[1]) {
    return { page: 'gardenDetail', gardenId: decodeURIComponent(gardenDetailMatch[1]) };
  }

  const treeDetailMatch = normalized.match(/^\/trees\/([^/]+)$/);
  if (treeDetailMatch?.[1]) {
    return { page: 'treeDetail', treeId: decodeURIComponent(treeDetailMatch[1]) };
  }

  const publicTreeMatch = normalized.match(/^\/t\/([A-Za-z0-9]+)$/);
  if (publicTreeMatch?.[1]) {
    return { page: 'landing', qrToken: publicTreeMatch[1] };
  }

  const params = new URLSearchParams(search);
  const queryToken = params.get('token')?.trim() || null;
  return { page: 'landing', qrToken: queryToken };
}

export function routeToPath(route: AppRoute): string {
  switch (route.page) {
    case 'login':
      return ROUTES.login;
    case 'register':
      return ROUTES.register;
    case 'dashboard':
      return ROUTES.dashboard;
    case 'villages':
      return ROUTES.villages;
    case 'villageDetail':
      return ROUTES.villageDetail(route.villageId);
    case 'blocks':
      return ROUTES.blocks;
    case 'blockDetail':
      return ROUTES.blockDetail(route.blockId);
    case 'gardens':
      return ROUTES.gardens;
    case 'gardenDetail':
      return ROUTES.gardenDetail(route.gardenId);
    case 'trees':
      return ROUTES.trees;
    case 'treeDetail':
      return ROUTES.treeDetail(route.treeId);
    case 'qrCodes':
      return ROUTES.qrCodes;
    case 'varieties':
      return ROUTES.varieties;
    case 'products':
      return ROUTES.products;
    case 'activities':
      return ROUTES.activities;
    case 'harvest':
      return ROUTES.harvest;
    case 'actors':
      return ROUTES.actors;
    case 'admin':
      return ROUTES.admin;
    case 'monitoring':
      return ROUTES.monitoring;
    case 'landing':
      return route.qrToken ? `/t/${encodeURIComponent(route.qrToken)}` : ROUTES.landing;
  }
}

export function resolveEffectiveRoute(route: AppRoute, isAuthenticated: boolean): AppRoute {
  if (PROTECTED_PAGES.has(route.page) && !isAuthenticated) {
    return { page: 'login' };
  }
  if (GUEST_ONLY_PAGES.has(route.page) && isAuthenticated) {
    return { page: 'dashboard' };
  }
  return route;
}
