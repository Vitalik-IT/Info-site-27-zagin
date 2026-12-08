import { useState, useEffect, useCallback, useRef, Fragment } from 'react';
import Header from '../components/layout/Header';
import PageWrapper from '../components/layout/PageWrapper';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Pagination from '../components/common/Pagination';
import { useConfirm } from '../hooks/useConfirm';
import { useToastStore } from '../store/toastStore';
import { useAuthStore } from '../store/authStore';
import { activityResultsApi, articlesApi } from '../api/activityResults';
import type { ActivityResultListItem, ActivityResultCreateData, ArticleItem } from '../api/activityResults';
import type { ActivityResultDetail } from '../api/activityResults';
import { inspectorsApi } from '../api/inspectors';
import type { InspectorListItem } from '../api/subdivisions';
import { subdivisionsApi } from '../api/subdivisions';
import type { SubdivisionFlatItem } from '../api/subdivisions';

const emptyForm: ActivityResultCreateData = {
  inspectorId: 0,
  subdivisionId: 0,
  periodStart: '',
  periodEnd: '',
  receivedInfoCount: 0,
  verifiedInfoCount: 0,
  realizedInfoCount: 0,
  nonRealizationReasons: '',
  otherWork: '',
  preventiveWork: '',
  detentionResults: [],
};

export default function PersonalPage() {
  const { user } = useAuthStore();
  const canEdit = user?.role === 'Admin' || user?.role === 'Chief';
  const addToast = useToastStore((s) => s.addToast);
  const { confirm, confirmProps } = useConfirm();
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const pageSize = 20;

  // Data state
  const [results, setResults] = useState<ActivityResultListItem[]>([]);
  const [allSubdivisions, setAllSubdivisions] = useState<SubdivisionFlatItem[]>([]);
  const [inspectors, setInspectors] = useState<InspectorListItem[]>([]);
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter state — default to logged-in user's subdivision and inspector
  const [filterSubdivisionId, setFilterSubdivisionId] = useState<number | undefined>(user?.subdivisionId || undefined);
  const [filterInspectorId, setFilterInspectorId] = useState<number | undefined>(user?.inspectorId || undefined);
  const [filtersInitialized, setFiltersInitialized] = useState(!!user?.subdivisionId);

  // Set filters when user data becomes available (e.g. after page refresh)
  useEffect(() => {
    if (!filtersInitialized && user) {
      if (user.subdivisionId) setFilterSubdivisionId(user.subdivisionId);
      if (user.inspectorId) setFilterInspectorId(user.inspectorId);
      setFiltersInitialized(true);
    }
  }, [user, filtersInitialized]);

  // Modal state
  const [showFormModal, setShowFormModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [viewDetail, setViewDetail] = useState<ActivityResultDetail | null>(null);
  const [form, setForm] = useState<ActivityResultCreateData>({ ...emptyForm });
  const [formInspectors, setFormInspectors] = useState<InspectorListItem[]>([]);
  const [detentionCounts, setDetentionCounts] = useState<Record<number, number>>({});
  const [submitting, setSubmitting] = useState(false);

  // Load subdivisions and articles on mount
  useEffect(() => {
    const loadInitial = async () => {
      try {
        const [subData, artData] = await Promise.all([
          subdivisionsApi.getAllFlat(),
          articlesApi.getAll(),
        ]);
        setAllSubdivisions(subData);
        setArticles(artData.filter((a) => a.isActive));
      } catch (err: any) {
        addToast('error', err?.userMessage || 'Не вдалося завантажити початкові дані');
      }
    };
    loadInitial();
  }, []);

  // Load inspectors when filter subdivision changes
  useEffect(() => {
    const loadInspectors = async () => {
      try {
        const data = await inspectorsApi.getAll(filterSubdivisionId);
        setInspectors(data.filter((i) => !i.isVacant));
      } catch (err: any) {
        addToast('error', err?.userMessage || 'Не вдалося завантажити інспекторів');
      }
    };
    loadInspectors();
  }, [filterSubdivisionId]);

  // Reset inspector filter when subdivision changes (but not on initial mount)
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setFilterInspectorId(undefined);
    setCurrentPage(1);
  }, [filterSubdivisionId]);

  // Load results based on filters
  const fetchResults = useCallback(async (page = currentPage) => {
    setLoading(true);
    try {
      const data = await activityResultsApi.getAllPaginated({
        subdivisionId: filterSubdivisionId,
        inspectorId: filterInspectorId,
        page,
        pageSize,
      });
      setResults(data.items);
      setTotalCount(data.totalCount);
      setTotalPages(data.totalPages);
      setCurrentPage(data.page);
      setFetchError(null);
    } catch (err: any) {
      const msg = err?.userMessage || 'Не вдалося завантажити результати';
      setFetchError(msg);
      addToast('error', msg);
    } finally {
      setLoading(false);
    }
  }, [filterSubdivisionId, filterInspectorId, currentPage]);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  // Load form inspectors when form subdivision changes
  useEffect(() => {
    if (!showFormModal || !form.subdivisionId) {
      setFormInspectors([]);
      return;
    }
    const loadFormInspectors = async () => {
      try {
        const data = await inspectorsApi.getAll(form.subdivisionId);
        setFormInspectors(data.filter((i) => !i.isVacant));
      } catch (err: any) {
        addToast('error', err?.userMessage || 'Не вдалося завантажити інспекторів форми');
      }
    };
    loadFormInspectors();
  }, [form.subdivisionId, showFormModal]);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('uk-UA');
  };

  const openAdd = () => {
    setEditingId(null);
    const defaultSubId = user?.subdivisionId || allSubdivisions[0]?.id || 0;
    const defaultInspId = user?.inspectorId || 0;
    setForm({ ...emptyForm, subdivisionId: defaultSubId, inspectorId: defaultInspId });
    setDetentionCounts({});
    setShowFormModal(true);
  };

  const openEdit = async (id: number) => {
    try {
      const detail = await activityResultsApi.getById(id);
      setEditingId(id);
      const counts: Record<number, number> = {};
      detail.detentionResults.forEach((d) => {
        counts[d.articleId] = d.count;
      });
      setForm({
        inspectorId: detail.inspectorId,
        subdivisionId: detail.subdivisionId,
        periodStart: detail.periodStart.split('T')[0],
        periodEnd: detail.periodEnd.split('T')[0],
        receivedInfoCount: detail.receivedInfoCount,
        verifiedInfoCount: detail.verifiedInfoCount,
        realizedInfoCount: detail.realizedInfoCount,
        nonRealizationReasons: detail.nonRealizationReasons || '',
        otherWork: detail.otherWork || '',
        preventiveWork: detail.preventiveWork || '',
        detentionResults: [],
      });
      setDetentionCounts(counts);
      setShowFormModal(true);
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося завантажити деталі для редагування');
    }
  };

  const openView = async (id: number) => {
    try {
      const detail = await activityResultsApi.getById(id);
      setViewDetail(detail);
      setShowViewModal(true);
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося завантажити деталі');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const detentionResults = Object.entries(detentionCounts)
        .filter(([, count]) => count > 0)
        .map(([articleId, count]) => ({ articleId: Number(articleId), count }));

      const payload: ActivityResultCreateData = {
        ...form,
        detentionResults,
      };

      if (editingId) {
        await activityResultsApi.update(editingId, payload);
      } else {
        await activityResultsApi.create(payload);
      }
      setShowFormModal(false);
      addToast('success', editingId ? 'Результат оновлено' : 'Результат створено');
      fetchResults();
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося зберегти');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    const ok = await confirm('Видалити результат діяльності?', 'Цю дію неможливо скасувати.', 'danger');
    if (!ok) return;
    try {
      await activityResultsApi.delete(id);
      addToast('success', 'Результат видалено');
      fetchResults();
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося видалити');
    }
  };

  return (
    <PageWrapper pageName="personal">
      <Header />
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Page header */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-text-primary mb-2">
            <span className="text-6xl font-bold text-text-secondary/10 mr-3">03</span>
            Результати діяльності
          </h2>
          <p className="text-text-secondary">Результати діяльності інспекторів</p>
        </div>

        {/* Filters and Add button */}
        <div className="flex flex-wrap items-end gap-4 mb-6">
          {/* Subdivision filter */}
          <div>
            <label className="block text-sm text-text-secondary mb-1">Підрозділ</label>
            <select
              value={filterSubdivisionId ?? ''}
              onChange={(e) => setFilterSubdivisionId(e.target.value ? Number(e.target.value) : undefined)}
              className="px-4 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary focus:border-accent-green focus:outline-none min-w-[200px]"
            >
              <option value="">Всі підрозділи</option>
              {allSubdivisions.filter(s => s.parentId === null).map((vps) => {
                const children = allSubdivisions.filter(s => s.parentId === vps.id);
                return (
                  <Fragment key={vps.id}>
                    <option value={vps.id} style={{ fontWeight: 'bold' }}>{vps.name}</option>
                    {children.map((child) => (
                      <option key={child.id} value={child.id}>{'— ' + child.name}</option>
                    ))}
                  </Fragment>
                );
              })}
            </select>
          </div>

          {/* Inspector filter */}
          <div>
            <label className="block text-sm text-text-secondary mb-1">Інспектор</label>
            <select
              value={filterInspectorId ?? ''}
              onChange={(e) => setFilterInspectorId(e.target.value ? Number(e.target.value) : undefined)}
              className="px-4 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary focus:border-accent-green focus:outline-none min-w-[200px]"
            >
              <option value="">Всі інспектори</option>
              {inspectors.map((i) => (
                <option key={i.id} value={i.id}>{i.fullName}</option>
              ))}
            </select>
          </div>

          {/* Add button */}
          <button
            onClick={openAdd}
            className="ml-auto px-4 py-2 bg-accent-green text-bg-primary font-semibold rounded-lg hover:bg-accent-green/90 transition-colors"
          >
            + Додати результат
          </button>
        </div>

        {/* Results table */}
        <div className="bg-bg-card border border-border-card rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-border-card">
            <h3 className="text-lg font-semibold text-text-primary">
              Результати діяльності ({totalCount})
            </h3>
          </div>

          {loading ? (
            <div className="p-8"><LoadingSpinner size="lg" text="Завантаження..." /></div>
          ) : fetchError ? (
            <div className="p-8 text-center">
              <p className="text-accent-red mb-4">{fetchError}</p>
              <button onClick={() => fetchResults()} className="px-4 py-2 bg-accent-green text-bg-primary rounded-lg text-sm font-semibold hover:bg-accent-green/90 transition-colors">
                Спробувати знову
              </button>
            </div>
          ) : results.length === 0 ? (
            <div className="p-8 text-center text-text-secondary">Немає результатів</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border-card text-text-secondary">
                    <th className="text-left px-5 py-3 font-medium">Період</th>
                    <th className="text-left px-5 py-3 font-medium">Підрозділ</th>
                    <th className="text-left px-5 py-3 font-medium">Інспектор</th>
                    <th className="text-right px-5 py-3 font-medium">Отримано інф.</th>
                    <th className="text-right px-5 py-3 font-medium">Перевірено</th>
                    <th className="text-right px-5 py-3 font-medium">Реалізовано</th>
                    <th className="text-right px-5 py-3 font-medium">Затримання</th>
                    <th className="text-right px-5 py-3 font-medium">Дії</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r) => (
                    <tr key={r.id} className="border-b border-border-card last:border-0">
                      <td className="px-5 py-3 text-text-primary whitespace-nowrap">
                        {formatDate(r.periodStart)} — {formatDate(r.periodEnd)}
                      </td>
                      <td className="px-5 py-3 text-text-primary">{r.subdivisionName}</td>
                      <td className="px-5 py-3 text-text-primary">{r.inspectorFullName}</td>
                      <td className="px-5 py-3 text-text-primary text-right">{r.receivedInfoCount}</td>
                      <td className="px-5 py-3 text-text-primary text-right">{r.verifiedInfoCount}</td>
                      <td className="px-5 py-3 text-text-primary text-right">{r.realizedInfoCount}</td>
                      <td className="px-5 py-3 text-text-primary text-right">{r.totalDetentions}</td>
                      <td className="px-5 py-3 text-right space-x-2 whitespace-nowrap">
                        <button
                          onClick={() => openView(r.id)}
                          className="text-accent-green hover:underline text-xs"
                        >
                          Деталі
                        </button>
                        {canEdit && (
                          <>
                            <button
                              onClick={() => openEdit(r.id)}
                              className="text-accent-green hover:underline text-xs"
                            >
                              Редагувати
                            </button>
                            <button
                              onClick={() => handleDelete(r.id)}
                              className="text-accent-red hover:underline text-xs"
                            >
                              Видалити
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            totalCount={totalCount}
            pageSize={pageSize}
            onPageChange={(p) => { setCurrentPage(p); fetchResults(p); }}
          />
        </div>

        {/* Add/Edit Modal */}
        <Modal
          isOpen={showFormModal}
          onClose={() => setShowFormModal(false)}
          title={editingId ? 'Редагувати результат' : 'Додати результат'}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-text-secondary mb-1">Підрозділ</label>
              <select
                value={form.subdivisionId}
                onChange={(e) => setForm({ ...form, subdivisionId: Number(e.target.value), inspectorId: 0 })}
                className="w-full px-4 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary focus:border-accent-green focus:outline-none"
                required
              >
                <option value={0} disabled>Оберіть підрозділ</option>
                {allSubdivisions.filter(s => s.parentId === null).map((vps) => {
                  const children = allSubdivisions.filter(s => s.parentId === vps.id);
                  return (
                    <Fragment key={vps.id}>
                      <option value={vps.id} style={{ fontWeight: 'bold' }}>{vps.name}</option>
                      {children.map((child) => (
                        <option key={child.id} value={child.id}>{'— ' + child.name}</option>
                      ))}
                    </Fragment>
                  );
                })}
              </select>
            </div>

            <div>
              <label className="block text-sm text-text-secondary mb-1">Інспектор</label>
              {user?.inspectorId && !editingId ? (
                <input
                  type="text"
                  value={formInspectors.find(i => i.id === form.inspectorId)?.fullName || user.login}
                  readOnly
                  className="w-full px-4 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary opacity-70 cursor-not-allowed"
                />
              ) : (
                <select
                  value={form.inspectorId}
                  onChange={(e) => setForm({ ...form, inspectorId: Number(e.target.value) })}
                  className="w-full px-4 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary focus:border-accent-green focus:outline-none"
                  required
                >
                  <option value={0} disabled>Оберіть інспектора</option>
                  {formInspectors.map((i) => (
                    <option key={i.id} value={i.id}>{i.fullName}</option>
                  ))}
                </select>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-text-secondary mb-1">Початок періоду</label>
                <input
                  type="date"
                  value={form.periodStart}
                  onChange={(e) => setForm({ ...form, periodStart: e.target.value })}
                  className="w-full px-4 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary focus:border-accent-green focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1">Кінець періоду</label>
                <input
                  type="date"
                  value={form.periodEnd}
                  onChange={(e) => setForm({ ...form, periodEnd: e.target.value })}
                  className="w-full px-4 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary focus:border-accent-green focus:outline-none"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-sm text-text-secondary mb-1">Отримано інф.</label>
                <input
                  type="number"
                  min={0}
                  value={form.receivedInfoCount}
                  onChange={(e) => setForm({ ...form, receivedInfoCount: Number(e.target.value) })}
                  className="w-full px-4 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary focus:border-accent-green focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1">Перевірено</label>
                <input
                  type="number"
                  min={0}
                  value={form.verifiedInfoCount}
                  onChange={(e) => setForm({ ...form, verifiedInfoCount: Number(e.target.value) })}
                  className="w-full px-4 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary focus:border-accent-green focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1">Реалізовано</label>
                <input
                  type="number"
                  min={0}
                  value={form.realizedInfoCount}
                  onChange={(e) => setForm({ ...form, realizedInfoCount: Number(e.target.value) })}
                  className="w-full px-4 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary focus:border-accent-green focus:outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-text-secondary mb-1">Причини нереалізації</label>
              <textarea
                value={form.nonRealizationReasons}
                onChange={(e) => setForm({ ...form, nonRealizationReasons: e.target.value })}
                rows={2}
                className="w-full px-4 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary focus:border-accent-green focus:outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-sm text-text-secondary mb-1">Інша робота</label>
              <textarea
                value={form.otherWork}
                onChange={(e) => setForm({ ...form, otherWork: e.target.value })}
                rows={2}
                className="w-full px-4 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary focus:border-accent-green focus:outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-sm text-text-secondary mb-1">Профілактична робота</label>
              <textarea
                value={form.preventiveWork}
                onChange={(e) => setForm({ ...form, preventiveWork: e.target.value })}
                rows={2}
                className="w-full px-4 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary focus:border-accent-green focus:outline-none resize-none"
              />
            </div>

            {/* Detention results by article */}
            {articles.length > 0 && (
              <div>
                <label className="block text-sm text-text-secondary mb-2">Результати затримань за статтями</label>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {articles.map((art) => (
                    <div key={art.id} className="flex items-center gap-3">
                      <span className="text-text-primary text-sm min-w-[80px] font-medium">{art.code}</span>
                      <span className="text-text-secondary text-xs flex-1 truncate" title={art.description}>{art.description}</span>
                      <input
                        type="number"
                        min={0}
                        value={detentionCounts[art.id] || 0}
                        onChange={(e) => setDetentionCounts({ ...detentionCounts, [art.id]: Number(e.target.value) })}
                        className="w-20 px-3 py-1 bg-bg-primary border border-border-card rounded-lg text-text-primary text-sm focus:border-accent-green focus:outline-none text-right"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2 bg-accent-green text-bg-primary font-semibold rounded-lg hover:bg-accent-green/90 transition-colors disabled:opacity-50"
            >
              {submitting ? 'Збереження...' : editingId ? 'Зберегти' : 'Створити'}
            </button>
          </form>
        </Modal>

        {/* View Detail Modal */}
        <Modal
          isOpen={showViewModal}
          onClose={() => setShowViewModal(false)}
          title="Деталі результату діяльності"
        >
          {viewDetail && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                <div>
                  <span className="text-text-secondary">Підрозділ:</span>
                  <p className="text-text-primary font-medium">{viewDetail.subdivisionName}</p>
                </div>
                <div>
                  <span className="text-text-secondary">Інспектор:</span>
                  <p className="text-text-primary font-medium">{viewDetail.inspectorFullName}</p>
                </div>
                <div>
                  <span className="text-text-secondary">Період:</span>
                  <p className="text-text-primary font-medium">
                    {formatDate(viewDetail.periodStart)} — {formatDate(viewDetail.periodEnd)}
                  </p>
                </div>
                <div>
                  <span className="text-text-secondary">Оновлено:</span>
                  <p className="text-text-primary font-medium">{formatDate(viewDetail.updatedAt)}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="bg-bg-primary border border-border-card rounded-lg p-3 text-center">
                  <p className="text-text-secondary text-xs mb-1">Отримано інф.</p>
                  <p className="text-text-primary text-lg font-bold">{viewDetail.receivedInfoCount}</p>
                </div>
                <div className="bg-bg-primary border border-border-card rounded-lg p-3 text-center">
                  <p className="text-text-secondary text-xs mb-1">Перевірено</p>
                  <p className="text-text-primary text-lg font-bold">{viewDetail.verifiedInfoCount}</p>
                </div>
                <div className="bg-bg-primary border border-border-card rounded-lg p-3 text-center">
                  <p className="text-text-secondary text-xs mb-1">Реалізовано</p>
                  <p className="text-text-primary text-lg font-bold">{viewDetail.realizedInfoCount}</p>
                </div>
              </div>

              {viewDetail.nonRealizationReasons && (
                <div>
                  <p className="text-text-secondary text-sm mb-1">Причини нереалізації</p>
                  <p className="text-text-primary text-sm bg-bg-primary border border-border-card rounded-lg p-3">
                    {viewDetail.nonRealizationReasons}
                  </p>
                </div>
              )}

              {viewDetail.otherWork && (
                <div>
                  <p className="text-text-secondary text-sm mb-1">Інша робота</p>
                  <p className="text-text-primary text-sm bg-bg-primary border border-border-card rounded-lg p-3">
                    {viewDetail.otherWork}
                  </p>
                </div>
              )}

              {viewDetail.preventiveWork && (
                <div>
                  <p className="text-text-secondary text-sm mb-1">Профілактична робота</p>
                  <p className="text-text-primary text-sm bg-bg-primary border border-border-card rounded-lg p-3">
                    {viewDetail.preventiveWork}
                  </p>
                </div>
              )}

              {viewDetail.detentionResults.length > 0 && (
                <div>
                  <p className="text-text-secondary text-sm mb-2">Результати затримань ({viewDetail.totalDetentions})</p>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border-card text-text-secondary">
                          <th className="text-left px-3 py-2 font-medium">Стаття</th>
                          <th className="text-left px-3 py-2 font-medium">Опис</th>
                          <th className="text-right px-3 py-2 font-medium">Кількість</th>
                        </tr>
                      </thead>
                      <tbody>
                        {viewDetail.detentionResults.map((d) => (
                          <tr key={d.id} className="border-b border-border-card last:border-0">
                            <td className="px-3 py-2 text-text-primary font-medium">{d.articleCode}</td>
                            <td className="px-3 py-2 text-text-secondary">{d.articleDescription}</td>
                            <td className="px-3 py-2 text-text-primary text-right font-medium">{d.count}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </Modal>
        <ConfirmDialog {...confirmProps} />
      </main>
    </PageWrapper>
  );
}
