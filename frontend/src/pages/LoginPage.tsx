import { useState } from 'react';

export default function LoginPage() {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Implement in Step 2
    console.log('Login:', login, password);
  };

  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center px-4">
      <div className="bg-bg-card border border-border-card rounded-xl p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold text-accent-green text-center mb-2">
          ПМО 27 прикордонного загону
        </h1>
        <p className="text-text-secondary text-center mb-8">
          Вхід в систему
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-text-secondary mb-1">Логін</label>
            <input
              type="text"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              className="w-full px-4 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary focus:border-accent-green focus:outline-none transition-colors"
              placeholder="Введіть логін"
            />
          </div>
          <div>
            <label className="block text-sm text-text-secondary mb-1">Пароль</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary focus:border-accent-green focus:outline-none transition-colors"
              placeholder="Введіть пароль"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2 bg-accent-green text-bg-primary font-semibold rounded-lg hover:bg-accent-green/90 transition-colors"
          >
            Увійти
          </button>
        </form>
      </div>
    </div>
  );
}
