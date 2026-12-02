import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Header from '../components/layout/Header';
import PageWrapper from '../components/layout/PageWrapper';
import Modal from '../components/common/Modal';
import { useAuthStore } from '../store/authStore';
import { subdivisionsApi } from '../api/subdivisions';
import { inspectorsApi, positionsApi } from '../api/inspectors';
import type { SubdivisionDetail } from '../api/subdivisions';
import type { InspectorListItem } from '../api/subdivisions';
import type { PositionItem, InspectorCreateData } from '../api/inspectors';

const emptyForm: InspectorCreateData = {
  subdivisionId: 0,
  positionId: 0,
  militaryRank: '',
  lastName: '',
  firstName: '',
  patronymic: '',
  appointmentDate: undefined,
  isVacant: false,
};

export default function SubdivisionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [subdivision, setSubdivision] = useState<SubdivisionDetail | null>(null);
  const [positions, setPositions] = useState<PositionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<InspectorCreateData>(emptyForm);
  const { user } = useAuthStore();
  const canEdit = user?.role === 'Admin' || user?.role === 'Chief';

  const fetchData = async () => {
    if (!id) return;
    try {
      const [subData, posData] = await Promise.all([
        subdivisionsApi.getById(Number(id)),
        positionsApi.getAll(),
      ]);
      setSubdivision(subData);
      setPositions(posData);
    } catch (err) {
      console.error('Failed to fetch', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [id]);

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...emptyForm, subdivisionId: Number(id), positionId: positions[0]?.id || 0 });
    setShowModal(true);
  };

  const openEdit = (insp: InspectorListItem) => {
    setEditingId(insp.id);
    setForm({
      subdivisionId: insp.subdivisionId,
      positionId: insp.positionId,
      militaryRank: insp.militaryRank,
      lastName: insp.lastName,
      firstName: insp.firstName,
      patronymic: insp.patronymic,
      appointmentDate: insp.appointmentDate?.split('T')[0],
      isVacant: insp.isVacant,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      await inspectorsApi.update(editingId, form);
    } else {
      await inspectorsApi.create(form);
    }
    setShowModal(false);
    fetchData();
  };

  const handleDelete = async (inspId: number) => {
    if (!confirm('Видалити інспектора?')) return;
    await inspectorsApi.delete(inspId);
    fetchData();
  };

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
      <PageWrapper pageName="home"><Header />
        <main className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center text-text-secondary py-20">Завантаження...</div>
        </main>
      </PageWrapper>
    );
  }

  if (!subdivision) {
    return (
      <PageWrapper pageName="home"><Header />
        <main className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center text-text-secondary py-20">Підрозділ не знайдено</div>
        </main>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper pageName="home">
      <Header />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <Link to="/" className="text-accent-green hover:underline text-sm mb-4 inline-block">&larr; Назад до підрозділів</Link>

        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <span className="inline-block px-2 py-0.5 text-xs font-medium rounded bg-accent-green/20 text-accent-green mb-2">Тип {subdivision.type}</span>
            <h2 className="text-2xl font-bold text-text-primary">{subdivision.name}</h2>
          </div>
          {canEdit && (
            <button onClick={openAdd} className="px-4 py-2 bg-accent-green text-bg-primary font-semibold rounded-lg hover:bg-accent-green/90 transition-colors">
              + Додати інспектора
            </button>
          )}
        </div>

        {/* Staffing */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {subdivision.staffings.map((st) => (
            <div key={st.id} className="bg-bg-card border border-border-card rounded-xl p-4">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-text-secondary">{st.resourceType}</span>
                <span className="text-text-primary">{st.actual} / {st.authorized}</span>
              </div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-text-secondary">Укомплектованість</span>
                <span className={`font-semibold ${getTextColor(st.percentage)}`}>{Math.round(st.percentage)}%</span>
              </div>
              <div className="w-full h-2 bg-border-card rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${getBarColor(st.percentage)}`} style={{ width: `${Math.min(100, st.percentage)}%` }} />
              </div>
            </div>
          ))}
        </div>

        {/* Inspectors Table */}
        <div className="bg-bg-card border border-border-card rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-border-card">
            <h3 className="text-lg font-semibold text-text-primary">Особовий склад ({subdivision.inspectors.length})</h3>
          </div>
          {subdivision.inspectors.length === 0 ? (
            <div className="p-8 text-center text-text-secondary">Немає інспекторів</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border-card text-text-secondary">
                    <th className="text-left px-5 py-3 font-medium">Посада</th>
                    <th className="text-left px-5 py-3 font-medium">Звання</th>
                    <th className="text-left px-5 py-3 font-medium">ПІБ</th>
                    <th className="text-left px-5 py-3 font-medium">Дата призначення</th>
                    <th className="text-left px-5 py-3 font-medium">Статус</th>
                    {canEdit && <th className="text-right px-5 py-3 font-medium">Дії</th>}
                  </tr>
                </thead>
                <tbody>
                  {subdivision.inspectors.map((insp) => (
                    <tr key={insp.id} className={`border-b border-border-card last:border-0 ${insp.isVacant ? 'bg-accent-yellow/5' : ''}`}>
                      <td className="px-5 py-3 text-text-primary">{insp.positionTitle}</td>
                      <td className="px-5 py-3 text-text-primary">{insp.militaryRank || '—'}</td>
                      <td className="px-5 py-3">
                        {insp.isVacant
                          ? <span className="text-accent-yellow font-medium">ВАКАНСІЯ</span>
                          : <span className="text-text-primary">{insp.lastName} {insp.firstName} {insp.patronymic}</span>
                        }
                      </td>
                      <td className="px-5 py-3 text-text-secondary">{insp.appointmentDate ? new Date(insp.appointmentDate).toLocaleDateString('uk-UA') : '—'}</td>
                      <td className="px-5 py-3">
                        {insp.isVacant
                          ? <span className="px-2 py-0.5 text-xs rounded bg-accent-yellow/20 text-accent-yellow">Вакантна</span>
                          : <span className="px-2 py-0.5 text-xs rounded bg-accent-green/20 text-accent-green">Зайнята</span>
                        }
                      </td>
                      {canEdit && (
                        <td className="px-5 py-3 text-right space-x-2">
                          <button onClick={() => openEdit(insp)} className="text-accent-green hover:underline text-xs">Редагувати</button>
                          {user?.role === 'Admin' && (
                            <button onClick={() => handleDelete(insp.id)} className="text-accent-red hover:underline text-xs">Видалити</button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Add/Edit Modal */}
        <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editingId ? 'Редагувати інспектора' : 'Додати інспектора'}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-text-secondary mb-1">Посада</label>
              <select value={form.positionId} onChange={(e) => setForm({ ...form, positionId: Number(e.target.value) })} className="w-full px-4 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary focus:border-accent-green focus:outline-none">
                {positions.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-1">Військове звання</label>
              <input type="text" value={form.militaryRank} onChange={(e) => setForm({ ...form, militaryRank: e.target.value })} className="w-full px-4 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary focus:border-accent-green focus:outline-none" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-sm text-text-secondary mb-1">Прізвище</label>
                <input type="text" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} className="w-full px-4 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary focus:border-accent-green focus:outline-none" required={!form.isVacant} />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1">Ім'я</label>
                <input type="text" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} className="w-full px-4 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary focus:border-accent-green focus:outline-none" required={!form.isVacant} />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1">По батькові</label>
                <input type="text" value={form.patronymic} onChange={(e) => setForm({ ...form, patronymic: e.target.value })} className="w-full px-4 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary focus:border-accent-green focus:outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-1">Дата призначення</label>
              <input type="date" value={form.appointmentDate || ''} onChange={(e) => setForm({ ...form, appointmentDate: e.target.value || undefined })} className="w-full px-4 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary focus:border-accent-green focus:outline-none" />
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="isVacant" checked={form.isVacant} onChange={(e) => setForm({ ...form, isVacant: e.target.checked })} className="rounded" />
              <label htmlFor="isVacant" className="text-sm text-text-secondary">Вакантна посада</label>
            </div>
            <button type="submit" className="w-full py-2 bg-accent-green text-bg-primary font-semibold rounded-lg hover:bg-accent-green/90 transition-colors">
              {editingId ? 'Зберегти' : 'Створити'}
            </button>
          </form>
        </Modal>
      </main>
    </PageWrapper>
  );
}
