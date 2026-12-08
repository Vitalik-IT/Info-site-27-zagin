import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

const menuItems = [
  { number: '01', label: 'Підрозділи', path: '/', roles: ['Admin', 'Chief', 'Inspector'] },
  { number: '02', label: 'Звіти', path: '/reports', roles: ['Admin', 'Chief'] },
  { number: '03', label: 'Результати діяльності', path: '/personal', roles: ['Admin', 'Chief', 'Inspector'] },
  { number: '04', label: 'Бібліотека', path: '/library', roles: ['Admin', 'Chief', 'Inspector'] },
  { number: '05', label: 'Адмін-панель', path: '/admin', roles: ['Admin'] },
];

export default function Header() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const visibleItems = menuItems.filter(
    (item) => user && item.roles.includes(user.role)
  );

  return (
    <header className="bg-bg-card border-b border-border-card">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <img src="/images/logo-dpsu.png" alt="Логотип ДПСУ" className="h-10 w-10 object-contain" />
          <h1 className="text-lg font-bold text-accent-green">
            ГМО 27 прикордонного загону
          </h1>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-6">
          {visibleItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`relative group flex items-center gap-2 transition-colors ${
                  isActive ? 'text-text-primary' : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                <span
                  className={`text-2xl font-bold transition-colors ${
                    isActive
                      ? 'text-accent-green/30'
                      : 'text-text-secondary/20 group-hover:text-accent-green/30'
                  }`}
                >
                  {item.number}
                </span>
                <span className="text-sm">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-4">
          {isAuthenticated && user && (
            <>
              <Link to="/profile" className="text-sm text-text-secondary hidden sm:inline hover:text-accent-green transition-colors">
                {user.login} ({user.role})
              </Link>
              <button
                onClick={handleLogout}
                className="text-sm text-text-secondary hover:text-accent-red transition-colors hidden md:inline"
              >
                Вийти
              </button>
            </>
          )}

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden flex flex-col gap-1.5 p-1"
            aria-label="Меню"
          >
            <span className={`block w-6 h-0.5 bg-text-primary transition-transform ${mobileOpen ? 'rotate-45 translate-y-2' : ''}`} />
            <span className={`block w-6 h-0.5 bg-text-primary transition-opacity ${mobileOpen ? 'opacity-0' : ''}`} />
            <span className={`block w-6 h-0.5 bg-text-primary transition-transform ${mobileOpen ? '-rotate-45 -translate-y-2' : ''}`} />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <nav className="md:hidden border-t border-border-card animate-slide-down">
          <div className="max-w-7xl mx-auto px-4 py-3 space-y-2">
            {visibleItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 py-2 px-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-accent-green/10 text-text-primary'
                      : 'text-text-secondary hover:bg-bg-primary hover:text-text-primary'
                  }`}
                >
                  <span className="text-xl font-bold text-accent-green/30">{item.number}</span>
                  <span className="text-sm">{item.label}</span>
                </Link>
              );
            })}
            {isAuthenticated && (
              <button
                onClick={() => { setMobileOpen(false); handleLogout(); }}
                className="w-full text-left py-2 px-3 text-sm text-accent-red hover:bg-bg-primary rounded-lg transition-colors"
              >
                Вийти
              </button>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
