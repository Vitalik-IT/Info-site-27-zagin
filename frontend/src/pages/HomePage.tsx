import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/layout/Header';
import PageWrapper from '../components/layout/PageWrapper';
import { subdivisionsApi } from '../api/subdivisions';
import type { SubdivisionListItem } from '../api/subdivisions';

export default function HomePage() {
  const [subdivisions, setSubdivisions] = useState<SubdivisionListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchData = async () => {
    try {
      const data = await subdivisionsApi.getAll();
      setSubdivisions(data);
    } catch (err) {
      console.error('Failed to fetch subdivisions', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const totalInspectors = subdivisions.reduce((sum, s) => sum + s.inspectorCount, 0);
  const totalVacant = subdivisions.reduce((sum, s) => sum + s.vacantCount, 0);
  const avgStaffing = subdivisions.length > 0
    ? subdivisions.reduce((sum, s) => {
        const totalAuth = s.staffings.reduce((a, st) => a + st.authorized, 0);
        const totalAct = s.staffings.reduce((a, st) => a + st.actual, 0);
        return sum + (totalAuth > 0 ? (totalAct / totalAuth) * 100 : 0);
      }, 0) / subdivisions.length
    : 0;

  const getBarColor = (pct: number) => {
    if (pct >= 100) return 'bg-accent-green';
    if (pct >= 50) return 'bg-accent-yellow';
    return 'bg-accent-red';
  };

  const getTextColor = (pct: number) => {
    if (pct >= 100) return 'text-accent-green';
    if (pct >= 50) return 'text-accent-yellow';
    return 'text-accent-red';
  };

  if (loading) {
    return (
      <PageWrapper pageName="home">
        <Header />
        <main className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center text-text-secondary py-20">Завантаження...</div>
        </main>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper pageName="home">
      <Header />
      <main className="max-w-7xl mx-auto px-4 py-8 animate-fade-in-up">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-text-primary mb-2">
              <span className="text-6xl font-bold text-text-secondary/10 mr-3">01</span>
              Підрозділи
            </h2>
            <p className="text-text-secondary">Відділи прикордонної служби 27 прикордонного загону імені Карпатської січі</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-bg-card border border-border-card rounded-xl p-5 text-center">
            <div className="text-3xl font-bold text-accent-green">{subdivisions.length}</div>
            <div className="text-sm text-text-secondary mt-1">ВПС</div>
          </div>
          <div className="bg-bg-card border border-border-card rounded-xl p-5 text-center">
            <div className="text-3xl font-bold text-accent-green">{totalInspectors}</div>
            <div className="text-sm text-text-secondary mt-1">Інспекторів</div>
          </div>
          <div className="bg-bg-card border border-border-card rounded-xl p-5 text-center">
            <div className={`text-3xl font-bold ${getTextColor(avgStaffing)}`}>{Math.round(avgStaffing)}%</div>
            <div className="text-sm text-text-secondary mt-1">Укомплектованість</div>
          </div>
          <div className="bg-bg-card border border-border-card rounded-xl p-5 text-center">
            <div className="text-3xl font-bold text-accent-yellow">{totalVacant}</div>
            <div className="text-sm text-text-secondary mt-1">Вакантних</div>
          </div>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {subdivisions.map((sub) => {
            const totalAuth = sub.staffings.reduce((a, st) => a + st.authorized, 0);
            const totalAct = sub.staffings.reduce((a, st) => a + st.actual, 0);
            const pct = totalAuth > 0 ? (totalAct / totalAuth) * 100 : 0;

            return (
              <div
                key={sub.id}
                onClick={() => navigate(`/subdivisions/${sub.id}`)}
                className="bg-bg-card border border-border-card rounded-xl p-5 cursor-pointer hover:border-accent-green/50 transition-all duration-300 hover:shadow-lg hover:shadow-accent-green/5"
              >
                <div className="mb-3">
                  <span className="inline-block px-2 py-0.5 text-xs font-medium rounded bg-accent-green/20 text-accent-green mb-2">
                    Тип {sub.type}
                  </span>
                  <h3 className="text-lg font-semibold text-text-primary">{sub.name}</h3>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-text-secondary">Особовий склад</span>
                    <span className="text-text-primary">{totalAct} / {totalAuth}</span>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-text-secondary">Укомплектованість</span>
                      <span className={`font-semibold ${getTextColor(pct)}`}>{Math.round(pct)}%</span>
                    </div>
                    <div className="w-full h-2 bg-border-card rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all duration-500 ${getBarColor(pct)}`} style={{ width: `${Math.min(100, pct)}%` }} />
                    </div>
                  </div>
                  <div className="flex justify-between text-sm pt-1">
                    <span className="text-text-secondary">Інспекторів</span>
                    <span className="text-text-primary">{sub.inspectorCount}</span>
                  </div>
                  {sub.vacantCount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-text-secondary">Вакантних</span>
                      <span className="text-accent-yellow">{sub.vacantCount}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </PageWrapper>
  );
}
