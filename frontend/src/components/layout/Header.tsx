import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

const menuItems = [
  { number: '01', label: 'Підрозділи', path: '/', roles: ['Admin', 'Chief', 'Inspector'] },
  { number: '02', label: 'Звіти', path: '/reports', roles: ['Admin', 'Chief'] },
  { number: '03', label: 'Персональний кабінет', path: '/personal', roles: ['Admin', 'Chief', 'Inspector'] },
  { number: '04', label: 'Бібліотека', path: '/library', roles: ['Admin', 'Chief', 'Inspector'] },
  { number: '05', label: 'Адмін-панель', path: '/admin', roles: ['Admin'] },
];

export default function Header() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();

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
          <h1 className="text-lg font-bold text-accent-green">
            ПМО 27 прикордонного загону
          </h1>
        </Link>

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

        {isAuthenticated && user && (
          <div className="flex items-center gap-4">
            <span className="text-sm text-text-secondary">
              {user.login} ({user.role})
            </span>
            <button
              onClick={handleLogout}
              className="text-sm text-text-secondary hover:text-accent-red transition-colors"
            >
              Вийти
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
