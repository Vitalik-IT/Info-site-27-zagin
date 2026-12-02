import { useAuthStore } from '../../store/authStore';

const menuItems = [
  { number: '01', label: 'Підрозділи', path: '/' },
  { number: '02', label: 'Звіти', path: '/reports' },
  { number: '03', label: 'Персональний кабінет', path: '/personal' },
  { number: '04', label: 'Бібліотека', path: '/library' },
  { number: '05', label: 'Адмін-панель', path: '/admin' },
];

export default function Header() {
  const { isAuthenticated, logout } = useAuthStore();

  return (
    <header className="bg-bg-card border-b border-border-card">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-bold text-accent-green">
            ПМО 27 прикордонного загону
          </h1>
        </div>

        <nav className="hidden md:flex items-center gap-6">
          {menuItems.map((item) => (
            <a
              key={item.path}
              href={item.path}
              className="relative group flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors"
            >
              <span className="text-2xl font-bold text-text-secondary/20 group-hover:text-accent-green/30 transition-colors">
                {item.number}
              </span>
              <span className="text-sm">{item.label}</span>
            </a>
          ))}
        </nav>

        {isAuthenticated && (
          <button
            onClick={logout}
            className="text-sm text-text-secondary hover:text-accent-red transition-colors"
          >
            Вийти
          </button>
        )}
      </div>
    </header>
  );
}
