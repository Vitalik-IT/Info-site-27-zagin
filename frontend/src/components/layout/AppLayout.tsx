import { useState, useEffect, useCallback, useRef } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Header from './Header';
import PageWrapper from './PageWrapper';
import LoadingSpinner from '../common/LoadingSpinner';
import { useAuthStore } from '../../store/authStore';
import { useToastStore } from '../../store/toastStore';
import { subdivisionsApi } from '../../api/subdivisions';
import type { SubdivisionListItem } from '../../api/subdivisions';

const pageNameMap: Record<string, string> = {
  '/27prikz': '27prikz',
  '/reports': 'reports',
  '/personal': 'personal',
  '/library': 'library',
  '/admin': 'admin',
  '/profile': 'personal',
};

function getPageName(pathname: string): string {
  if (pathname.startsWith('/subdivisions/') || pathname === '/') return 'home';
  return pageNameMap[pathname] || 'home';
}

export interface AppLayoutContext {
  subdivisions: SubdivisionListItem[];
  refreshSubdivisions: () => Promise<void>;
  openSidebar: () => void;
}

export default function AppLayout() {
  const [subdivisions, setSubdivisions] = useState<SubdivisionListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedVps, setExpandedVps] = useState<Set<number>>(new Set());
  const [subdivisionsExpanded, setSubdivisionsExpanded] = useState(true);
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false); // mobile
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const addToast = useToastStore((s) => s.addToast);
  const { user } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();

  const pageName = getPageName(location.pathname);

  const currentSubId = (() => {
    const match = location.pathname.match(/^\/subdivisions\/(\d+)/);
    return match ? Number(match[1]) : null;
  })();

  const isOnSubdivisions = location.pathname === '/' || location.pathname.startsWith('/subdivisions');

  const fetchSubdivisions = useCallback(async () => {
    setError(null);
    try {
      const subsData = await subdivisionsApi.getAll();
      setSubdivisions(subsData);
    } catch (err: any) {
      const msg = err?.userMessage || 'Не вдалося завантажити дані';
      setError(msg);
      addToast('error', msg);
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => { fetchSubdivisions(); }, [fetchSubdivisions]);

  useEffect(() => {
    if (currentSubId && subdivisions.length > 0) {
      setSubdivisionsExpanded(true);
      for (const vps of subdivisions) {
        if (vps.id === currentSubId) {
          setExpandedVps(prev => { const next = new Set(prev); next.add(vps.id); return next; });
          break;
        }
        const child = vps.children.find(c => c.id === currentSubId);
        if (child) {
          setExpandedVps(prev => { const next = new Set(prev); next.add(vps.id); return next; });
          break;
        }
      }
    }
  }, [currentSubId, subdivisions]);

  // Desktop: hover to show, leave to hide with delay
  const showSidebar = () => {
    if (hideTimerRef.current) { clearTimeout(hideTimerRef.current); hideTimerRef.current = null; }
    setSidebarVisible(true);
  };

  const startHideSidebar = () => {
    hideTimerRef.current = setTimeout(() => {
      setSidebarVisible(false);
    }, 300);
  };

  const hideSidebar = () => {
    if (hideTimerRef.current) { clearTimeout(hideTimerRef.current); hideTimerRef.current = null; }
    setSidebarVisible(false);
  };

  const toggleVps = (vpsId: number) => {
    setExpandedVps(prev => {
      const next = new Set(prev);
      if (next.has(vpsId)) next.delete(vpsId); else next.add(vpsId);
      return next;
    });
  };

  const navItems = [
    { label: 'Звіти', path: '/reports', roles: ['Admin', 'Chief'] },
    { label: 'Персональний кабінет', path: '/personal', roles: ['Admin', 'Chief', 'Inspector'] },
    { label: 'Бібліотека', path: '/library', roles: ['Admin', 'Chief', 'Inspector'] },
    { label: 'Адмін-панель', path: '/admin', roles: ['Admin'] },
  ].filter((item) => user && item.roles.includes(user.role));

  const handleNavClick = (path: string) => {
    navigate(path);
    hideSidebar();
    setSidebarOpen(false);
  };

  const handleSubdivisionClick = (subId: number) => {
    navigate(`/subdivisions/${subId}`);
    hideSidebar();
    setSidebarOpen(false);
  };

  const handleSubdivisionsToggle = () => {
    setSubdivisionsExpanded(prev => !prev);
    if (!isOnSubdivisions && subdivisions.length > 0) {
      navigate(`/subdivisions/${subdivisions[0].id}`);
      hideSidebar();
      setSidebarOpen(false);
    }
  };

  const outletContext: AppLayoutContext = {
    subdivisions,
    refreshSubdivisions: fetchSubdivisions,
    openSidebar: showSidebar,
  };

  return (
    <PageWrapper pageName={pageName}>
      <Header />

      {/* Mobile sidebar toggle */}
      <div className="lg:hidden px-4 pt-4">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="flex items-center gap-2 px-3 py-2 bg-bg-card border border-border-card rounded-lg text-sm text-text-primary hover:border-accent-green/50 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
          Меню
        </button>
      </div>

      <div className="relative flex max-w-[1400px] mx-auto" style={{ minHeight: 'calc(100vh - 64px)' }}>

        {/* Desktop: invisible hover trigger zone on the left edge */}
        <div
          ref={triggerRef}
          className="hidden lg:block fixed left-0 top-16 bottom-0 w-3 z-40"
          onMouseEnter={showSidebar}
        />

        {/* Sidebar */}
        <aside
          ref={sidebarRef}
          onMouseEnter={showSidebar}
          onMouseLeave={startHideSidebar}
          className={`
            fixed inset-y-0 left-0 z-50
            w-72 flex-shrink-0
            bg-bg-card/5 backdrop-blur-none
            border-r border-border-card/90
            shadow-2xl
            overflow-y-auto
            pt-16
            transition-transform duration-300 ease-in-out
            ${sidebarOpen ? 'translate-x-0' : (sidebarVisible ? 'lg:translate-x-0' : '-translate-x-full')}
          `}
        >
          {/* Mobile backdrop */}
          {sidebarOpen && (
            <div className="fixed inset-0 bg-black/40 lg:hidden -z-10" onClick={() => setSidebarOpen(false)} />
          )}

          <div className="p-4 space-y-0.5">

            {/* 01 Підрозділи */}
            <button
              onClick={handleSubdivisionsToggle}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                isOnSubdivisions
                  ? 'bg-accent-green/10 text-text-primary'
                  : 'text-text-secondary hover:bg-bg-primary hover:text-text-primary'
              }`}
            >
              <span className="text-sm font-medium flex-1 text-left">Підрозділи</span>
              <svg
                className={`w-4 h-4 transition-transform duration-200 ${subdivisionsExpanded ? 'rotate-180' : ''}`}
                fill="none" stroke="currentColor" viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {/* Subdivisions tree */}
            {subdivisionsExpanded && (
              <div className="ml-3 pl-3 border-l border-border-card">
                {loading ? (
                  <div className="py-3"><LoadingSpinner size="sm" text="Завантаження..." /></div>
                ) : error ? (
                  <div className="py-3 text-center">
                    <p className="text-accent-red text-sm mb-2">{error}</p>
                    <button onClick={fetchSubdivisions} className="text-sm text-accent-green hover:underline">
                      Спробувати знову
                    </button>
                  </div>
                ) : (
                  <nav className="space-y-0.5 py-1">
                    {subdivisions.map((vps) => (
                      <div key={vps.id}>
                        <div className="flex items-center">
                          <button
                            onClick={() => toggleVps(vps.id)}
                            className="p-1 text-text-secondary hover:text-text-primary transition-colors"
                          >
                            <svg
                              className={`w-3.5 h-3.5 transition-transform duration-200 ${expandedVps.has(vps.id) ? 'rotate-90' : ''}`}
                              fill="none" stroke="currentColor" viewBox="0 0 24 24"
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                          </button>
                          <button
                            onClick={() => handleSubdivisionClick(vps.id)}
                            className={`flex-1 text-left px-2 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                              currentSubId === vps.id
                                ? 'bg-accent-green/10 text-accent-green'
                                : 'text-text-primary hover:bg-bg-primary'
                            }`}
                          >
                            {vps.name}
                          </button>
                        </div>

                        {expandedVps.has(vps.id) && vps.children.length > 0 && (
                          <div className="ml-5 mt-0.5 space-y-0.5 border-l border-border-card pl-2">
                            {vps.children.map((child) => (
                              <button
                                key={child.id}
                                onClick={() => handleSubdivisionClick(child.id)}
                                className={`w-full text-left px-2 py-1.5 rounded-lg text-sm transition-colors ${
                                  currentSubId === child.id
                                    ? 'bg-accent-green/10 text-accent-green font-medium'
                                    : 'text-text-secondary hover:text-text-primary hover:bg-bg-primary'
                                }`}
                              >
                                {child.name}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </nav>
                )}
              </div>
            )}

            {/* 27 ПРИКЗ button — visible for Admin and Chief */}
            {user && ['Admin', 'Chief'].includes(user.role) && (
              <button
                onClick={() => handleNavClick('/27prikz')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                  location.pathname === '/27prikz'
                    ? 'bg-accent-green/10 text-text-primary'
                    : 'text-text-secondary hover:bg-bg-primary hover:text-text-primary'
                }`}
              >
                <span className="text-sm font-medium">27 ПРИКЗ</span>
              </button>
            )}

            {/* Other nav items */}
            {navItems.map((item) => {
              const active = location.pathname === item.path;
              return (
                <button
                  key={item.path}
                  onClick={() => handleNavClick(item.path)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                    active
                      ? 'bg-accent-green/10 text-text-primary'
                      : 'text-text-secondary hover:bg-bg-primary hover:text-text-primary'
                  }`}
                >
                  <span className="text-sm font-medium">{item.label}</span>
                </button>
              );
            })}

          </div>
        </aside>

        {/* Desktop backdrop when sidebar visible */}
        {sidebarVisible && (
          <div
            className="hidden lg:block fixed inset-0 z-40"
            onClick={hideSidebar}
            onMouseEnter={startHideSidebar}
          />
        )}

        {/* Content */}
        <main
          className="flex-1 min-w-0 px-4 lg:px-6 py-6 transition-[margin] duration-300 ease-in-out"
          style={{ marginLeft: sidebarVisible || sidebarOpen ? '18rem' : '0' }}
        >
          <Outlet context={outletContext} />
        </main>
      </div>
    </PageWrapper>
  );
}
