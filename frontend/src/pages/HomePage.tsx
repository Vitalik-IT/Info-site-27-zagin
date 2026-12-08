import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/layout/Header';
import PageWrapper from '../components/layout/PageWrapper';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useToastStore } from '../store/toastStore';
import { getBarColor, getTextColor } from '../utils/formatting';
import { subdivisionsApi } from '../api/subdivisions';
import { inspectorsApi } from '../api/inspectors';
import type { SubdivisionListItem, InspectorListItem } from '../api/subdivisions';

type ActiveView = 'cards' | 'inspectors' | 'staffing' | 'vacant';

export default function HomePage() {
  const [subdivisions, setSubdivisions] = useState<SubdivisionListItem[]>([]);
  const [inspectors, setInspectors] = useState<InspectorListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<ActiveView>('cards');
  const navigate = useNavigate();
  const addToast = useToastStore((s) => s.addToast);

  const fetchData = async () => {
    setError(null);
    try {
      const [subsData, inspData] = await Promise.all([
        subdivisionsApi.getAll(),
        inspectorsApi.getAll(),
      ]);
      setSubdivisions(subsData);
      setInspectors(inspData);
    } catch (err: any) {
      const msg = err?.userMessage || 'Не вдалося завантажити дані';
      setError(msg);
      addToast('error', msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const totalInspectors = useMemo(() => subdivisions.reduce((sum, s) => sum + s.inspectorCount, 0), [subdivisions]);
  const totalVacant = useMemo(() => subdivisions.reduce((sum, s) => sum + s.vacantCount, 0), [subdivisions]);
  const avgStaffing = useMemo(() => subdivisions.length > 0
    ? subdivisions.reduce((sum, s) => {
        const totalAuth = s.staffings.reduce((a, st) => a + st.authorized, 0);
        const totalAct = s.staffings.reduce((a, st) => a + st.actual, 0);
        return sum + (totalAuth > 0 ? (totalAct / totalAuth) * 100 : 0);
      }, 0) / subdivisions.length
    : 0, [subdivisions]);

  const handleStatClick = (view: ActiveView) => {
    setActiveView(prev => prev === view ? 'cards' : view);
  };

  const statBlockClass = (view: ActiveView) =>
    `bg-bg-card border rounded-xl p-5 text-center cursor-pointer transition-all duration-300 hover:shadow-lg hover:shadow-accent-green/5 ${
      activeView === view
        ? 'border-accent-green shadow-lg shadow-accent-green/10'
        : 'border-border-card hover:border-accent-green/50'
    }`;

  const staffingRows = useMemo(() => {
    const rows: { id: number; name: string; authorized: number; actual: number; pct: number }[] = [];
    for (const sub of subdivisions) {
      const auth = sub.staffings.reduce((a, st) => a + st.authorized, 0);
      const act = sub.staffings.reduce((a, st) => a + st.actual, 0);
      rows.push({ id: sub.id, name: sub.name, authorized: auth, actual: act, pct: auth > 0 ? (act / auth) * 100 : 0 });
      for (const child of sub.children) {
        const cAuth = child.staffings.reduce((a, st) => a + st.authorized, 0);
        const cAct = child.staffings.reduce((a, st) => a + st.actual, 0);
        rows.push({ id: child.id, name: `  └ ${child.name}`, authorized: cAuth, actual: cAct, pct: cAuth > 0 ? (cAct / cAuth) * 100 : 0 });
      }
    }
    return rows;
  }, [subdivisions]);

  const activeInspectors = useMemo(() => inspectors.filter(i => !i.isVacant), [inspectors]);
  const vacantInspectors = useMemo(() => inspectors.filter(i => i.isVacant), [inspectors]);

  if (loading) {
    return (
      <PageWrapper pageName="home">
        <Header />
        <main className="max-w-7xl mx-auto px-4 py-8">
          <div className="py-20"><LoadingSpinner size="lg" text="Завантаження..." /></div>
        </main>
      </PageWrapper>
    );
  }

  if (error) {
    return (
      <PageWrapper pageName="home">
        <Header />
        <main className="max-w-7xl mx-auto px-4 py-8">
          <div className="bg-bg-card border border-border-card rounded-xl p-8 text-center">
            <p className="text-accent-red mb-4">{error}</p>
            <button onClick={fetchData} className="px-4 py-2 bg-accent-green text-bg-primary rounded-lg text-sm font-semibold hover:bg-accent-green/90 transition-colors">
              Спробувати знову
            </button>
          </div>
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
          <div className={statBlockClass('cards')} onClick={() => handleStatClick('cards')}>
            <div className="text-3xl font-bold text-accent-green">{subdivisions.length}</div>
            <div className="text-sm text-text-secondary mt-1">ВПС</div>
          </div>
          <div className={statBlockClass('inspectors')} onClick={() => handleStatClick('inspectors')}>
            <div className="text-3xl font-bold text-accent-green">{totalInspectors}</div>
            <div className="text-sm text-text-secondary mt-1">Інспекторів</div>
          </div>
          <div className={statBlockClass('staffing')} onClick={() => handleStatClick('staffing')}>
            <div className={`text-3xl font-bold ${getTextColor(avgStaffing)}`}>{Math.round(avgStaffing)}%</div>
            <div className="text-sm text-text-secondary mt-1">Укомплектованість</div>
          </div>
          <div className={statBlockClass('vacant')} onClick={() => handleStatClick('vacant')}>
            <div className="text-3xl font-bold text-accent-yellow">{totalVacant}</div>
            <div className="text-sm text-text-secondary mt-1">Вакантних</div>
          </div>
        </div>

        {/* Content based on active view */}
        {activeView === 'cards' && (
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
        )}

        {activeView === 'inspectors' && (
          <div className="bg-bg-card border border-border-card rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border-card text-text-secondary">
                  <th className="text-left p-4 font-medium">ПІБ</th>
                  <th className="text-left p-4 font-medium">Підрозділ</th>
                  <th className="text-left p-4 font-medium">Посада</th>
                  <th className="text-left p-4 font-medium">Звання</th>
                </tr>
              </thead>
              <tbody>
                {activeInspectors.map((insp) => (
                  <tr key={insp.id} className="border-b border-border-card/50 hover:bg-accent-green/5 transition-colors">
                    <td className="p-4 text-text-primary font-medium">{insp.fullName}</td>
                    <td className="p-4 text-text-secondary">{insp.subdivisionName}</td>
                    <td className="p-4 text-text-secondary">{insp.positionTitle}</td>
                    <td className="p-4 text-text-secondary">{insp.militaryRank}</td>
                  </tr>
                ))}
                {activeInspectors.length === 0 && (
                  <tr><td colSpan={4} className="p-8 text-center text-text-secondary">Немає даних</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeView === 'staffing' && (
          <div className="bg-bg-card border border-border-card rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border-card text-text-secondary">
                  <th className="text-left p-4 font-medium">Підрозділ</th>
                  <th className="text-center p-4 font-medium">Штат</th>
                  <th className="text-center p-4 font-medium">Факт</th>
                  <th className="text-center p-4 font-medium">%</th>
                  <th className="text-left p-4 font-medium w-40">Прогрес</th>
                </tr>
              </thead>
              <tbody>
                {staffingRows.map((row) => (
                  <tr key={row.id} className="border-b border-border-card/50 hover:bg-accent-green/5 transition-colors">
                    <td className="p-4 text-text-primary font-medium whitespace-pre">{row.name}</td>
                    <td className="p-4 text-text-secondary text-center">{row.authorized}</td>
                    <td className="p-4 text-text-secondary text-center">{row.actual}</td>
                    <td className={`p-4 text-center font-semibold ${getTextColor(row.pct)}`}>{Math.round(row.pct)}%</td>
                    <td className="p-4">
                      <div className="w-full h-2 bg-border-card rounded-full overflow-hidden">
                        <div className={`h-full rounded-full transition-all duration-500 ${getBarColor(row.pct)}`} style={{ width: `${Math.min(100, row.pct)}%` }} />
                      </div>
                    </td>
                  </tr>
                ))}
                {staffingRows.length === 0 && (
                  <tr><td colSpan={5} className="p-8 text-center text-text-secondary">Немає даних</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeView === 'vacant' && (
          <div className="bg-bg-card border border-border-card rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border-card text-text-secondary">
                  <th className="text-left p-4 font-medium">Підрозділ</th>
                  <th className="text-left p-4 font-medium">Посада</th>
                </tr>
              </thead>
              <tbody>
                {vacantInspectors.map((insp) => (
                  <tr key={insp.id} className="border-b border-border-card/50 hover:bg-accent-green/5 transition-colors">
                    <td className="p-4 text-text-secondary">{insp.subdivisionName}</td>
                    <td className="p-4 text-text-primary font-medium">{insp.positionTitle}</td>
                  </tr>
                ))}
                {vacantInspectors.length === 0 && (
                  <tr><td colSpan={2} className="p-8 text-center text-text-secondary">Немає вакантних посад</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </PageWrapper>
  );
}
