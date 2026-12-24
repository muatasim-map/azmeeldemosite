import React, { Suspense } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { PublicShell } from './components/PublicShell';
import { CmsShell } from './components/CmsShell';
import { CmsDemoGate } from './components/CmsDemoGate';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ToastStack } from './components/StatusText';

import { HomeScreen } from './screens/public/HomeScreen';

// Lazy-load secondary public screens to keep initial homepage bundle lean
const PackagesListingScreen = React.lazy(() =>
  import('./screens/public/PackagesListingScreen').then((m) => ({ default: m.PackagesListingScreen }))
);
const PackageDetailScreen = React.lazy(() =>
  import('./screens/public/PackageDetailScreen').then((m) => ({ default: m.PackageDetailScreen }))
);
const ServiceDetailScreen = React.lazy(() =>
  import('./screens/public/ServiceDetailScreen').then((m) => ({ default: m.ServiceDetailScreen }))
);
const CustomizedHolidaysScreen = React.lazy(() =>
  import('./screens/public/CustomizedHolidaysScreen').then((m) => ({ default: m.CustomizedHolidaysScreen }))
);
const DestinationDiscoveryScreen = React.lazy(() =>
  import('./screens/public/DestinationDiscoveryScreen').then((m) => ({ default: m.DestinationDiscoveryScreen }))
);
const DestinationDetailScreen = React.lazy(() =>
  import('./screens/public/DestinationDetailScreen').then((m) => ({ default: m.DestinationDetailScreen }))
);

// Lazy-load CMS screens so public visitors never download editor bundles
const CmsDashboardScreen = React.lazy(() =>
  import('./screens/cms/CmsDashboardScreen').then((m) => ({ default: m.CmsDashboardScreen }))
);
const CmsHomepageManagerScreen = React.lazy(() =>
  import('./screens/cms/CmsHomepageManagerScreen').then((m) => ({ default: m.CmsHomepageManagerScreen }))
);
const CmsHeroManagerScreen = React.lazy(() =>
  import('./screens/cms/CmsHeroManagerScreen').then((m) => ({ default: m.CmsHeroManagerScreen }))
);
const CmsContentManagerScreen = React.lazy(() =>
  import('./screens/cms/CmsContentManagerScreen').then((m) => ({ default: m.CmsContentManagerScreen }))
);
const CmsPackageEditorScreen = React.lazy(() =>
  import('./screens/cms/CmsPackageEditorScreen').then((m) => ({ default: m.CmsPackageEditorScreen }))
);
const CmsPageEditorScreen = React.lazy(() =>
  import('./screens/cms/CmsPageEditorScreen').then((m) => ({ default: m.CmsPageEditorScreen }))
);
const CmsSettingsScreen = React.lazy(() =>
  import('./screens/cms/CmsSettingsScreen').then((m) => ({ default: m.CmsSettingsScreen }))
);

function CmsLoadingFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center p-8 bg-[#F4F6FA]">
      <div className="flex items-center gap-3 text-sm font-semibold text-[#475569]">
        <span className="w-4 h-4 rounded-full border-2 border-[#1A438B] border-t-transparent animate-spin" />
        Loading CMS workspace...
      </div>
    </div>
  );
}

function PageLoadingFallback() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center p-8 bg-[#F4F6FA]">
      <div className="flex items-center gap-2.5 text-sm font-semibold text-[#475569]">
        <span className="w-4 h-4 rounded-full border-2 border-[#1A438B] border-t-transparent animate-spin" />
        Loading...
      </div>
    </div>
  );
}

function AppRouter() {
  const { nav } = useStore();
  const isCms = nav.screen.startsWith('cms-');

  if (isCms) {
    return (
      <CmsDemoGate>
        <CmsShell>
          <ErrorBoundary
            fallbackTitle="CMS view could not be displayed"
            fallbackMessage="An error occurred inside this editor screen. Try reloading or navigating back to the CMS dashboard."
          >
            <Suspense fallback={<CmsLoadingFallback />}>
              {nav.screen === 'cms-dashboard' && <CmsDashboardScreen />}
              {nav.screen === 'cms-homepage' && <CmsHomepageManagerScreen />}
              {nav.screen === 'cms-hero' && <CmsHeroManagerScreen />}
              {nav.screen === 'cms-content' && <CmsContentManagerScreen />}
              {nav.screen === 'cms-package-editor' && <CmsPackageEditorScreen packageId={nav.param} />}
              {nav.screen === 'cms-page-editor' && <CmsPageEditorScreen serviceId={nav.param} />}
              {nav.screen === 'cms-settings' && <CmsSettingsScreen initialTab={nav.param} />}
            </Suspense>
          </ErrorBoundary>
        </CmsShell>
      </CmsDemoGate>
    );
  }

  return (
    <PublicShell>
      <ErrorBoundary
        fallbackTitle="Page could not be displayed"
        fallbackMessage="Something interrupted this page. You can retry or reload safely."
      >
        <Suspense fallback={<PageLoadingFallback />}>
          {nav.screen === 'home' && <HomeScreen />}
          {nav.screen === 'packages' && <PackagesListingScreen initialRegion={nav.param} />}
          {nav.screen === 'package-detail' && <PackageDetailScreen slug={nav.param} />}
          {nav.screen === 'service' && <ServiceDetailScreen slug={nav.param} />}
          {nav.screen === 'customized' && <CustomizedHolidaysScreen />}
          {nav.screen === 'destinations' && <DestinationDiscoveryScreen />}
          {nav.screen === 'destination' && <DestinationDetailScreen slug={nav.param} />}
        </Suspense>
      </ErrorBoundary>
    </PublicShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <AppRouter />
        <ToastStack />
      </StoreProvider>
    </ErrorBoundary>
  );
}
