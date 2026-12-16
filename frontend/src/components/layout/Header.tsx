import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

export default function Header() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-bg-card border-b border-border-card sticky top-0 z-[60]">
      <div className="w-full px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <img src="/images/logo-dpsu.png" alt="Логотип ДПСУ" className="h-10 w-10 flex-shrink-0 object-contain" />
          <h1 className="text-xl font-bold text-accent-green whitespace-nowrap">
           Підрозділи моніторингу облстановки 27 ПРИКЗ імені героїв карпатської січі
          </h1>
        </Link>

        <div className="flex items-center gap-4 flex-shrink-0">
          {isAuthenticated && user && (
            <>
              <Link to="/profile" className="text-sm text-text-secondary hover:text-accent-green transition-colors">
                {user.login} ({user.role})
              </Link>
              <button
                onClick={handleLogout}
                className="text-sm text-text-secondary hover:text-accent-red transition-colors"
              >
                Вийти
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
