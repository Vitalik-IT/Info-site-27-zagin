import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

export default function LoginPage() {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const { login: doLogin, isLoading, error, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await doLogin(login, password);
    if (success) {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center px-4 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-1/4 -right-1/4 w-1/2 h-1/2 bg-accent-green/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-1/4 -left-1/4 w-1/2 h-1/2 bg-accent-green/3 rounded-full blur-3xl" />
      </div>

      <div className="bg-bg-card border border-border-card rounded-xl p-8 w-full max-w-md relative animate-fade-in-up">
        {/* Green accent line */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-accent-green rounded-b-full" />

        <h1 className="text-2xl font-bold text-accent-green text-center mb-2 mt-2">
          Підрозділи моніторингу облстановки 27 ПРИКЗ імені героїв карпатської січі 

        </h1>
        <p className="text-text-secondary text-center mb-8">
          Вхід в систему
        </p>

        {error && (
          <div className="mb-4 p-3 bg-accent-red/10 border border-accent-red/30 rounded-lg text-accent-red text-sm text-center animate-slide-down">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-text-secondary mb-1">Логін</label>
            <input
              type="text"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              className="w-full px-4 py-2.5 bg-bg-primary border border-border-card rounded-lg text-text-primary focus:border-accent-green focus:outline-none transition-colors"
              placeholder="Введіть логін"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-text-secondary mb-1">Пароль</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 bg-bg-primary border border-border-card rounded-lg text-text-primary focus:border-accent-green focus:outline-none transition-colors"
              placeholder="Введіть пароль"
              required
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 bg-accent-green text-bg-primary font-semibold rounded-lg hover:bg-accent-green/90 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed animate-pulse-green"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-bg-primary border-t-transparent rounded-full animate-spin-slow" />
                Вхід...
              </span>
            ) : (
              'Увійти'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
