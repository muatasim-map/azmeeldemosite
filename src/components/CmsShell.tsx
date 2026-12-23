import React, { useState } from 'react';
import {
  LayoutDashboard,
  LayoutTemplate,
  Images,
  Menu as MenuIcon,
  Luggage,
  Ship,
  PlaneTakeoff,
  Globe,
  Building2,
  Tag,
  Bookmark,
  BookOpen,
  Image as ImageIcon,
  Settings,
  ExternalLink,
  PanelLeftClose,
  PanelLeftOpen,
  FileEdit,
  X,
  Inbox,
  Loader2,
  AlertCircle,
  Database,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CmsModuleId, ScreenId } from '../types';

interface NavGroup {
  heading: string;
  items: {
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    screen: ScreenId;
    module?: CmsModuleId;
    param?: string;
    badge?: string;
  }[];
}

export function CmsShell({ children }: { children: React.ReactNode }) {
  const { nav, cmsModule, setCmsModule, navigate, state, pendingChangesCount, saving, storageError } = useStore();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawer, setMobileDrawer] = useState(false);

  const firstPkgId = state.packages[0]?.id;
  const firstVisaId = state.services.find((s) => s.slug === 'visa-assistance')?.id || state.services[0]?.id;

  const groups: NavGroup[] = [
    {
      heading: 'Overview',
      items: [
        {
          id: 'dash',
          label: 'Dashboard',
          icon: LayoutDashboard,
          screen: 'cms-dashboard',
          badge: pendingChangesCount > 0 ? String(pendingChangesCount) : undefined,
        },
      ],
    },
    {
      heading: 'Website Structure',
      items: [
        { id: 'home-mgr', label: 'Homepage Manager', icon: LayoutTemplate, screen: 'cms-homepage' },
        { id: 'hero-mgr', label: 'Hero Banners', icon: Images, screen: 'cms-hero' },
        { id: 'nav-mgr', label: 'Navigation', icon: MenuIcon, screen: 'cms-settings', param: 'navigation' },
      ],
    },
    {
      heading: 'Content Management',
      items: [
        { id: 'mod-packages', label: 'Holiday Packages', icon: Luggage, screen: 'cms-content', module: 'packages' },
        { id: 'mod-pkg-edit', label: 'Itinerary Editor', icon: FileEdit, screen: 'cms-package-editor', param: firstPkgId },
        { id: 'mod-cruises', label: 'Cruises', icon: Ship, screen: 'cms-content', module: 'cruises' },
        { id: 'mod-services', label: 'Travel Services', icon: PlaneTakeoff, screen: 'cms-content', module: 'services' },
        { id: 'mod-visa-edit', label: 'Page Editor', icon: BookOpen, screen: 'cms-page-editor', param: firstVisaId },
        { id: 'mod-dest', label: 'Countries & Cities', icon: Globe, screen: 'cms-content', module: 'destinations' },
        { id: 'mod-top', label: 'Top 10 Cities', icon: Building2, screen: 'cms-content', module: 'top-cities' },
        { id: 'mod-offers', label: 'Seasonal Offers', icon: Tag, screen: 'cms-content', module: 'offers' },
        { id: 'mod-collections', label: 'Collections', icon: Bookmark, screen: 'cms-content', module: 'collections' },
        { id: 'mod-guides', label: 'Travel Guides', icon: BookOpen, screen: 'cms-content', module: 'guides' },
        { id: 'mod-media', label: 'Media Library', icon: ImageIcon, screen: 'cms-content', module: 'media' },
        {
          id: 'mod-inquiries',
          label: 'Customer Inquiries',
          icon: Inbox,
          screen: 'cms-content',
          module: 'inquiries',
          badge: (() => {
            const newCount = state.inquiries.filter((i) => !i.status || i.status === 'New').length;
            return newCount > 0 ? String(newCount) : undefined;
          })(),
        },
      ],
    },
    {
      heading: 'System',
      items: [
        { id: 'settings', label: 'Website Settings', icon: Settings, screen: 'cms-settings', param: 'general' },
      ],
    },
  ];

  const isItemActive = (item: NavGroup['items'][0]) => {
    if (item.module) {
      return nav.screen === 'cms-content' && cmsModule === item.module;
    }
    if (item.id === 'nav-mgr') {
      return nav.screen === 'cms-settings' && (nav.param === 'navigation' || !nav.param);
    }
    if (item.id === 'settings') {
      return nav.screen === 'cms-settings' && nav.param === 'general';
    }
    return nav.screen === item.screen;
  };

  const handleClick = (item: NavGroup['items'][0]) => {
    if (item.module) {
      setCmsModule(item.module);
      navigate('cms-content', item.module);
    } else {
      navigate(item.screen, item.param);
    }
    setMobileDrawer(false);
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#0E2247] text-white">
      <div className="h-14 px-3.5 flex items-center justify-between border-b border-white/10 shrink-0">
        <button
          onClick={() => navigate('cms-dashboard')}
          className="flex items-center gap-2 min-w-0 cursor-pointer"
        >
          {!collapsed ? (
            <img src="/azmeel-logo-white.svg" alt="Azmeel CMS" className="h-7 w-auto object-contain" />
          ) : (
            <span className="w-8 h-8 rounded-lg bg-[#1A438B] text-[#F58A27] font-extrabold text-sm flex items-center justify-center mx-auto">
              A
            </span>
          )}
        </button>
        <button
          onClick={() => setMobileDrawer(false)}
          className="lg:hidden p-1.5 text-white/70 hover:text-white cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5" aria-label="CMS Navigation">
        {groups.map((group) => (
          <div key={group.heading}>
            {!collapsed && (
              <div className="px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/45">
                {group.heading}
              </div>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isItemActive(item);
                return (
                  <button
                    key={item.id}
                    onClick={() => handleClick(item)}
                    title={collapsed ? item.label : undefined}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1A438B] text-white'
                        : 'text-white/75 hover:bg-white/8 hover:text-white'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#F58A27]' : 'text-white/65'}`} />
                    {!collapsed && (
                      <>
                        <span className="flex-1 text-left truncate">{item.label}</span>
                        {item.badge && (
                          <span className="px-1.5 py-0.5 rounded-full bg-[#F58A27] text-white text-[10px] font-bold font-mono tabular-nums">
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-2.5 border-t border-white/10 space-y-2 shrink-0">
        <button
          onClick={() => navigate('home')}
          className="w-full flex items-center justify-center gap-2 px-2.5 py-2 rounded-lg bg-white/10 hover:bg-white/18 text-xs font-semibold text-white transition-colors cursor-pointer"
        >
          <ExternalLink className="w-3.5 h-3.5 text-[#F58A27] shrink-0" />
          {!collapsed && <span>View Live Website</span>}
        </button>

        {!collapsed && (
          <div className="px-2 py-1.5 space-y-2">
            {(saving || storageError) && (
              <div
                className={`flex items-center gap-1.5 text-[10px] font-medium px-2 py-1 rounded ${
                  storageError ? 'bg-[#7F1D1D]/60 text-[#FECACA]' : 'bg-white/8 text-white/75'
                }`}
                title={storageError || undefined}
              >
                {saving ? (
                  <>
                    <Loader2 className="w-3 h-3 animate-spin text-[#F58A27]" />
                    <span>Saving locally...</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    <span className="truncate">Storage warning</span>
                  </>
                )}
              </div>
            )}
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-full bg-[#F58A27] text-white text-xs font-bold flex items-center justify-center shrink-0">
                DA
              </div>
              <div className="flex-1 min-w-0 leading-tight">
                <div className="text-xs font-semibold text-white truncate">Demo Admin</div>
                <div className="text-[10px] text-white/60 truncate inline-flex items-center gap-1">
                  <Database className="w-2.5 h-2.5 text-[#F58A27]" />
                  Local Browser (IndexedDB)
                </div>
              </div>
            </div>
          </div>
        )}

        <button
          onClick={() => setCollapsed((v) => !v)}
          className="hidden lg:flex w-full items-center justify-center gap-1.5 py-1.5 text-[11px] text-white/55 hover:text-white transition-colors cursor-pointer"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          {!collapsed && <span>Collapse rail</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F4F6FA] text-[#0F172A]">
      {/* Desktop Fixed Rail */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen transition-all duration-200 ${
          collapsed ? 'w-[64px]' : 'w-[240px]'
        }`}
      >
        {SidebarContent}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileDrawer && (
        <div className="fixed inset-0 z-50 lg:hidden flex animate-fade-in">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileDrawer(false)} />
          <div className="relative w-[260px] max-w-[85vw] h-full shadow-2xl z-10 animate-drawer-in">
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile CMS Header Bar */}
        <div className="lg:hidden sticky top-0 z-30 h-12 bg-[#0E2247] text-white px-4 flex items-center justify-between gap-3">
          <button
            onClick={() => setMobileDrawer(true)}
            className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
            aria-label="Open CMS menu"
          >
            <MenuIcon className="w-5 h-5" />
          </button>
          <span className="text-sm font-bold truncate">Azmeel CMS</span>
          <button
            onClick={() => navigate('home')}
            className="text-xs font-semibold text-[#F58A27] whitespace-nowrap cursor-pointer"
          >
            Live Site
          </button>
        </div>
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}
