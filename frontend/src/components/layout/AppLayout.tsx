
import { useState, useEffect, useCallback } from 'react';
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

const SIDEBAR_WIDTH = 180; // px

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
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 1024);
  const addToast = useToastStore((s) => s.addToast);
  const { user } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();

  const pageName = getPageName(location.pathname);

  // Track desktop/mobile
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener('change', handler);
    setIsDesktop(mq.matches);
    return () => mq.removeEventListener('change', handler);
  }, []);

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

  const showSidebar = () => {
    setSidebarOpen(true);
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
    if (!isDesktop) setSidebarOpen(false);
  };

  const handleSubdivisionClick = (subId: number) => {
    navigate(`/subdivisions/${subId}`);
    if (!isDesktop) setSidebarOpen(false);
  };

  const handleSubdivisionsToggle = () => {
    setSubdivisionsExpanded(prev => !prev);
    if (!isOnSubdivisions && subdivisions.length > 0) {
      navigate(`/subdivisions/${subdivisions[0].id}`);
      if (!isDesktop) setSidebarOpen(false);
    }
  };

  const outletContext: AppLayoutContext = {
    subdivisions,
    refreshSubdivisions: fetchSubdivisions,
    openSidebar: showSidebar,
  };

  // Sidebar visible: always on desktop, by toggle on mobile
  const sidebarVisible = isDesktop || sidebarOpen;

  return (
    <PageWrapper pageName={pageName}>
      <Header />

      {/* Mobile sidebar toggle */}
      {!isDesktop && (
        <div className="px-4 pt-4">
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
      )}

      <div className="relative flex" style={{ minHeight: 'calc(100vh - 64px)', overflow: 'hidden' }}>

        {/* Mobile backdrop */}
        {!isDesktop && sidebarOpen && (
          <div
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 40 }}
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            bottom: 0,
            width: SIDEBAR_WIDTH,
            zIndex: 50,
            paddingTop: 80,
            overflowY: 'auto',
            background: 'transparent',
            borderRight: '1px solid #2A2A2A',
            transform: sidebarVisible ? 'translateX(0)' : 'translateX(-100%)',
            transition: 'transform 0.3s ease-in-out',
          }}
        >
          <div className="p-4 space-y-0.5">

            {/* Підрозділи */}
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

            {/* 27 ПРИКЗ */}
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

        {/* Content */}
        <main
          className="min-w-0 px-4 py-6 overflow-x-hidden"
          style={{
            marginLeft: isDesktop ? SIDEBAR_WIDTH : 0,
            width: isDesktop ? `calc(100vw - ${SIDEBAR_WIDTH}px)` : '100vw',
            maxWidth: '100%',
          }}
        >
          <Outlet context={outletContext} />
        </main>
      </div>
    </PageWrapper>
  );
}
