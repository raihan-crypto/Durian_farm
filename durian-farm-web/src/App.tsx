import { useCallback, useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { ActivitiesPage } from './pages/ActivitiesPage';
import { ActorsPage } from './pages/ActorsPage';
import { AdminPage } from './pages/AdminPage';
import { BlockDetailPage } from './pages/BlockDetailPage';
import { BlocksPage } from './pages/BlocksPage';
import { DashboardPage } from './pages/DashboardPage';
import { GardenDetailPage } from './pages/GardenDetailPage';
import { GardensPage } from './pages/GardensPage';
import { HarvestPage } from './pages/HarvestPage';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { MonitoringPage } from './pages/MonitoringPage';
import { ProductsPage } from './pages/ProductsPage';
import { QrCodesPage } from './pages/QrCodesPage';
import { RegisterPage } from './pages/RegisterPage';
import { TreeDetailPage } from './pages/TreeDetailPage';
import { TreesPage } from './pages/TreesPage';
import { VarietiesPage } from './pages/VarietiesPage';
import { VillageDetailPage } from './pages/VillageDetailPage';
import { VillagesPage } from './pages/VillagesPage';
import {
  parseRoute,
  resolveEffectiveRoute,
  routeToPath,
  type AppRoute,
} from './router';
import { ThemeProvider } from './theme/ThemeContext';

function readCurrentRoute(): AppRoute {
  if (typeof window === 'undefined') {
    return { page: 'landing', qrToken: null };
  }
  return parseRoute(window.location.pathname, window.location.search);
}

function readCurrentSearch(): string {
  if (typeof window === 'undefined') {
    return '';
  }
  return window.location.search;
}

function AppRouter() {
  const { user, loading } = useAuth();
  const [route, setRoute] = useState<AppRoute>(readCurrentRoute);
  const [searchQuery, setSearchQuery] = useState<string>(readCurrentSearch);

  const navigate = useCallback((path: string, replace = false) => {
    if (typeof window === 'undefined') {
      return;
    }
    const targetUrl = new URL(path, window.location.origin);
    const nextPathWithSearch = `${targetUrl.pathname}${targetUrl.search}`;
    const currentPathWithSearch = `${window.location.pathname}${window.location.search}`;

    if (nextPathWithSearch !== currentPathWithSearch) {
      if (replace) {
        window.history.replaceState(null, '', nextPathWithSearch);
      } else {
        window.history.pushState(null, '', nextPathWithSearch);
      }
    }
    setRoute(parseRoute(targetUrl.pathname, targetUrl.search));
    setSearchQuery(targetUrl.search);
  }, []);

  useEffect(() => {
    function handlePopState() {
      setRoute(readCurrentRoute());
      setSearchQuery(readCurrentSearch());
    }
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const effectiveRoute = resolveEffectiveRoute(route, Boolean(user));

  useEffect(() => {
    if (loading) {
      return;
    }
    const desiredPath = routeToPath(effectiveRoute);
    const currentPath = routeToPath(route);
    if (desiredPath !== currentPath) {
      navigate(desiredPath, true);
    }
  }, [effectiveRoute, route, loading, navigate]);

  if (loading && route.page !== 'landing') {
    return (
      <main className="auth-page">
        <div className="auth-main">
          <div className="card auth-card" role="status" aria-live="polite">
            <p className="text-body text-secondary">Memeriksa sesi masuk Anda…</p>
          </div>
        </div>
      </main>
    );
  }

  switch (effectiveRoute.page) {
    case 'dashboard':
      return <DashboardPage onNavigate={navigate} />;
    case 'villages':
      return <VillagesPage onNavigate={navigate} />;
    case 'villageDetail':
      return <VillageDetailPage villageId={effectiveRoute.villageId} onNavigate={navigate} />;
    case 'blocks':
      return <BlocksPage onNavigate={navigate} />;
    case 'blockDetail':
      return <BlockDetailPage blockId={effectiveRoute.blockId} onNavigate={navigate} />;
    case 'gardens':
      return <GardensPage onNavigate={navigate} />;
    case 'gardenDetail':
      return <GardenDetailPage gardenId={effectiveRoute.gardenId} onNavigate={navigate} />;
    case 'trees':
      return <TreesPage searchQuery={searchQuery} onNavigate={navigate} />;
    case 'treeDetail':
      return <TreeDetailPage treeId={effectiveRoute.treeId} onNavigate={navigate} />;
    case 'qrCodes':
      return <QrCodesPage onNavigate={navigate} />;
    case 'varieties':
      return <VarietiesPage onNavigate={navigate} />;
    case 'products':
      return <ProductsPage onNavigate={navigate} />;
    case 'activities':
      return <ActivitiesPage searchQuery={searchQuery} onNavigate={navigate} />;
    case 'harvest':
      return <HarvestPage searchQuery={searchQuery} onNavigate={navigate} />;
    case 'actors':
      return <ActorsPage searchQuery={searchQuery} onNavigate={navigate} />;
    case 'admin':
      return <AdminPage searchQuery={searchQuery} onNavigate={navigate} />;
    case 'monitoring':
      return <MonitoringPage onNavigate={navigate} />;
    case 'login':
      return <LoginPage onNavigate={navigate} />;
    case 'register':
      return <RegisterPage onNavigate={navigate} />;
    case 'landing':
      return (
        <LandingPage
          initialQrToken={effectiveRoute.qrToken}
          isFocusedQrView={Boolean(effectiveRoute.qrToken)}
          onNavigate={navigate}
        />
      );
  }
}

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppRouter />
      </AuthProvider>
    </ThemeProvider>
  );
}
