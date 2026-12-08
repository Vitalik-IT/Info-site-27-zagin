import { useState, useEffect } from 'react';
import Header from '../components/layout/Header';
import PageWrapper from '../components/layout/PageWrapper';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useAuthStore } from '../store/authStore';
import { useToastStore } from '../store/toastStore';
import { formatDate } from '../utils/formatting';
import { inspectorsApi } from '../api/inspectors';
import type { InspectorDetail } from '../api/inspectors';
import { authApi } from '../api/auth';
import type { AvailableInspector } from '../api/auth';
import { activityResultsApi, articlesApi } from '../api/activityResults';
import type { ActivityResultListItem, ArticleItem, ActivityResultCreateData } from '../api/activityResults';

function formatPeriod(start: string, end: string): string {
  return `${formatDate(start)} — ${formatDate(end)}`;
}

const emptyActivityForm: Omit<ActivityResultCreateData, 'inspectorId' | 'subdivisionId'> = {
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

export default function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  const setAuth = useAuthStore((s) => s.setAuth);
  const addToast = useToastStore((s) => s.addToast);
  const [inspector, setInspector] = useState<InspectorDetail | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [activities, setActivities] = useState<ActivityResultListItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Inspector linking state
  const [availableInspectors, setAvailableInspectors] = useState<AvailableInspector[]>([]);
  const [selectedInspectorId, setSelectedInspectorId] = useState<number | ''>('');
  const [linking, setLinking] = useState(false);

  // Credentials change state
  const [showCredentialsModal, setShowCredentialsModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newLogin, setNewLogin] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordConfirm, setNewPasswordConfirm] = useState('');
  const [credentialsError, setCredentialsError] = useState<string | null>(null);
  const [credentialsSuccess, setCredentialsSuccess] = useState<string | null>(null);
  const [savingCredentials, setSavingCredentials] = useState(false);

  // Activity form state
  const [showActivityModal, setShowActivityModal] = useState(false);
  const [activityForm, setActivityForm] = useState(emptyActivityForm);
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = () => {
    if (!user?.inspectorId) return;
    setLoading(true);
    Promise.all([
      inspectorsApi.getById(user.inspectorId),
      activityResultsApi.getAll({ inspectorId: user.inspectorId }),
    ])
      .then(([insp, acts]) => {
        setInspector(insp);
        setActivities(acts);
      })
      .catch((err: any) => { const msg = err?.userMessage || 'Не вдалося завантажити дані профілю'; setFetchError(msg); addToast('error', msg); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [user?.inspectorId]);

  // Load available inspectors if not linked
  useEffect(() => {
    if (user && !user.inspectorId) {
      authApi.getAvailableInspectors()
        .then(setAvailableInspectors)
        .catch(() => addToast('error', 'Не вдалося завантажити список інспекторів'));
    }
  }, [user?.inspectorId]);

  const handleLinkInspector = async () => {
    if (selectedInspectorId === '') return;
    setLinking(true);
    try {
      const updatedUser = await authApi.linkInspector(Number(selectedInspectorId));
      const token = localStorage.getItem('token');
      if (token) {
        setAuth(updatedUser, token);
      }
    } catch (err) {
      addToast('error', (err as any)?.userMessage || 'Не вдалося прив\'язати інспектора');
    } finally {
      setLinking(false);
    }
  };

  const openCredentialsModal = () => {
    setCurrentPassword('');
    setNewLogin(user?.login || '');
    setNewPassword('');
    setNewPasswordConfirm('');
    setCredentialsError(null);
    setCredentialsSuccess(null);
    setShowCredentialsModal(true);
  };

  const handleChangeCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setCredentialsError(null);
    setCredentialsSuccess(null);

    if (!currentPassword) {
      setCredentialsError('Введіть поточний пароль');
      return;
    }

    if (newPassword && newPassword.length < 6) {
      setCredentialsError('Новий пароль повинен містити мінімум 6 символів');
      return;
    }

    if (newPassword && newPassword !== newPasswordConfirm) {
      setCredentialsError('Паролі не співпадають');
      return;
    }

    if (newLogin && newLogin.length < 3) {
      setCredentialsError('Логін повинен містити мінімум 3 символи');
      return;
    }

    const loginChanged = newLogin && newLogin !== user?.login;
    const passwordChanged = !!newPassword;

    if (!loginChanged && !passwordChanged) {
      setCredentialsError('Змініть логін або пароль');
      return;
    }

    setSavingCredentials(true);
    try {
      const result = await authApi.changeCredentials({
        currentPassword,
        newLogin: loginChanged ? newLogin : undefined,
        newPassword: passwordChanged ? newPassword : undefined,
      });
      if (result.token && result.user) {
        setAuth(result.user, result.token);
      }
      setCredentialsSuccess('Дані успішно змінено');
      setTimeout(() => setShowCredentialsModal(false), 1500);
    } catch (err: any) {
      const msg = err?.userMessage || 'Не вдалося змінити дані';
      setCredentialsError(msg);
    } finally {
      setSavingCredentials(false);
    }
  };

  const openActivityForm = async () => {
    setActivityForm({ ...emptyActivityForm, detentionResults: [] });
    try {
      const arts = await articlesApi.getAll();
      setArticles(arts.filter(a => a.isActive));
    } catch (err) {
      addToast('error', 'Не вдалося завантажити статті');
    }
    setShowActivityModal(true);
  };

  const handleAddDetention = () => {
    if (articles.length === 0) return;
    setActivityForm({
      ...activityForm,
      detentionResults: [...activityForm.detentionResults, { articleId: articles[0].id, count: 1 }],
    });
  };

  const handleRemoveDetention = (idx: number) => {
    setActivityForm({
      ...activityForm,
      detentionResults: activityForm.detentionResults.filter((_, i) => i !== idx),
    });
  };

  const handleActivitySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inspector || !user?.subdivisionId) return;
    setSubmitting(true);
    try {
      await activityResultsApi.create({
        inspectorId: inspector.id,
        subdivisionId: user.subdivisionId,
        ...activityForm,
      });
      setShowActivityModal(false);
      fetchData();
    } catch (err) {
      addToast('error', (err as any)?.userMessage || 'Не вдалося створити звіт');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) return null;

  const cardClass = 'bg-bg-card border border-border-card rounded-xl p-6';
  const headingClass = 'text-lg font-semibold text-text-primary mb-4';
  const labelClass = 'text-text-secondary text-sm';
  const valueClass = 'text-text-primary text-sm font-medium';
  const inputClass = 'w-full px-4 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary focus:border-accent-green focus:outline-none';

  return (
    <PageWrapper pageName="personal">
      <Header />
      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-text-primary mb-2">
            <span className="text-6xl font-bold text-text-secondary/10 mr-3">03</span>
            Кабінет користувача
          </h2>
          <p className="text-text-secondary">Ваш профіль та дані</p>
        </div>

        {/* User profile card */}
        <div className={`${cardClass} mb-6`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-text-primary">Профіль користувача</h3>
            <button
              onClick={openCredentialsModal}
              className="px-4 py-2 bg-accent-green text-bg-primary text-sm font-semibold rounded-lg hover:bg-accent-green/90 transition-colors"
            >
              Змінити логін / пароль
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <div className={labelClass}>Логін</div>
              <div className={valueClass}>{user.login}</div>
            </div>
            <div>
              <div className={labelClass}>Роль</div>
              <div className={valueClass}>{user.role}</div>
            </div>
            <div>
              <div className={labelClass}>Підрозділ</div>
              <div className={valueClass}>{user.subdivisionName ?? '---'}</div>
            </div>
          </div>
        </div>

        {loading && (
          <div className={cardClass}>
            <LoadingSpinner size="lg" text="Завантаження даних інспектора..." />
          </div>
        )}

        {!loading && fetchError && (
          <div className={`${cardClass} text-center`}>
            <p className="text-accent-red mb-4">{fetchError}</p>
            <button onClick={() => window.location.reload()} className="px-4 py-2 bg-accent-green text-bg-primary rounded-lg text-sm font-semibold hover:bg-accent-green/90 transition-colors">
              Спробувати знову
            </button>
          </div>
        )}

        {!loading && !user.inspectorId && (
          <div className={`${cardClass}`}>
            <h3 className={headingClass}>Прив'язка до інспектора</h3>
            <p className="text-text-secondary text-sm mb-4">
              Ваш обліковий запис не прив'язаний до інспектора. Оберіть свій профіль зі списку:
            </p>
            {availableInspectors.length === 0 ? (
              <p className="text-text-secondary text-sm">Немає доступних інспекторів для прив'язки. Зверніться до адміністратора.</p>
            ) : (
              <div className="flex items-center gap-3">
                <select
                  value={selectedInspectorId}
                  onChange={(e) => setSelectedInspectorId(e.target.value ? Number(e.target.value) : '')}
                  className={inputClass + ' flex-1'}
                >
                  <option value="">Оберіть інспектора...</option>
                  {availableInspectors.map((insp) => (
                    <option key={insp.id} value={insp.id}>
                      {insp.fullName} — {insp.positionTitle} ({insp.subdivisionName})
                    </option>
                  ))}
                </select>
                <button
                  onClick={handleLinkInspector}
                  disabled={selectedInspectorId === '' || linking}
                  className="px-4 py-2 bg-accent-green text-bg-primary text-sm font-semibold rounded-lg hover:bg-accent-green/90 transition-colors disabled:opacity-50 whitespace-nowrap"
                >
                  {linking ? 'Прив\'язка...' : 'Прив\'язати'}
                </button>
              </div>
            )}
          </div>
        )}

        {!loading && inspector && (
          <>
            {/* Inspector details */}
            <div className={`${cardClass} mb-6`}>
              <h3 className={headingClass}>Дані інспектора</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <div className={labelClass}>ПІБ</div>
                  <div className={valueClass}>
                    {inspector.lastName} {inspector.firstName} {inspector.patronymic}
                  </div>
                </div>
                <div>
                  <div className={labelClass}>Звання</div>
                  <div className={valueClass}>{inspector.militaryRank || '---'}</div>
                </div>
                <div>
                  <div className={labelClass}>Посада</div>
                  <div className={valueClass}>{inspector.positionTitle}</div>
                </div>
                <div>
                  <div className={labelClass}>Підрозділ</div>
                  <div className={valueClass}>{inspector.subdivisionName}</div>
                </div>
                <div>
                  <div className={labelClass}>Дата призначення</div>
                  <div className={valueClass}>{formatDate(inspector.appointmentDate)}</div>
                </div>
                <div>
                  <div className={labelClass}>Статус</div>
                  <div className={valueClass}>
                    {inspector.isVacant
                      ? <span className="text-accent-yellow">Вакантна</span>
                      : <span className="text-accent-green">Зайнята</span>
                    }
                  </div>
                </div>
              </div>
            </div>

            {/* Driver licenses */}
            <div className={`${cardClass} mb-6`}>
              <h3 className={headingClass}>Водійське посвідчення</h3>
              {inspector.driverLicenses.length === 0 ? (
                <p className="text-text-secondary text-sm">Немає категорій водійського посвідчення</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border-card text-text-secondary">
                        <th className="text-left px-4 py-2 font-medium">Категорія</th>
                        <th className="text-left px-4 py-2 font-medium">Дата отримання</th>
                        <th className="text-left px-4 py-2 font-medium">Статус</th>
                        <th className="text-left px-4 py-2 font-medium">Термін дії до</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inspector.driverLicenses.map((dl) => (
                        <tr key={dl.id} className="border-b border-border-card last:border-0">
                          <td className="px-4 py-2 text-text-primary font-medium">{dl.category}</td>
                          <td className="px-4 py-2 text-text-secondary">{formatDate(dl.obtainedDate)}</td>
                          <td className="px-4 py-2 text-text-secondary">{dl.status}</td>
                          <td className="px-4 py-2 text-text-secondary">{formatDate(dl.trainingUntil)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Assigned vehicles */}
            <div className={`${cardClass} mb-6`}>
              <h3 className={headingClass}>Закріплена техніка</h3>
              {inspector.vehicles.length === 0 ? (
                <p className="text-text-secondary text-sm">Немає закріпленої техніки</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border-card text-text-secondary">
                        <th className="text-left px-4 py-2 font-medium">Тип</th>
                        <th className="text-left px-4 py-2 font-medium">Марка / Модель</th>
                        <th className="text-left px-4 py-2 font-medium">Реєстраційний номер</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inspector.vehicles.map((v) => (
                        <tr key={v.id} className="border-b border-border-card last:border-0">
                          <td className="px-4 py-2 text-text-secondary">{v.vehicleTypeName}</td>
                          <td className="px-4 py-2 text-text-primary font-medium">{v.brand} {v.model}</td>
                          <td className="px-4 py-2 text-text-secondary">{v.registrationNumber}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Activity results */}
            <div className={cardClass}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-text-primary">Звіти службової діяльності</h3>
                <button
                  onClick={openActivityForm}
                  className="px-4 py-2 bg-accent-green text-bg-primary text-sm font-semibold rounded-lg hover:bg-accent-green/90 transition-colors"
                >
                  + Додати звіт
                </button>
              </div>
              {activities.length === 0 ? (
                <p className="text-text-secondary text-sm">Немає звітів службової діяльності</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border-card text-text-secondary">
                        <th className="text-left px-4 py-2 font-medium">Період</th>
                        <th className="text-left px-4 py-2 font-medium">Отримано</th>
                        <th className="text-left px-4 py-2 font-medium">Перевірено</th>
                        <th className="text-left px-4 py-2 font-medium">Реалізовано</th>
                        <th className="text-left px-4 py-2 font-medium">Затримань</th>
                        <th className="text-left px-4 py-2 font-medium">Оновлено</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activities.map((a) => (
                        <tr key={a.id} className="border-b border-border-card last:border-0 hover:bg-bg-primary/50">
                          <td className="px-4 py-2 text-text-primary">{formatPeriod(a.periodStart, a.periodEnd)}</td>
                          <td className="px-4 py-2 text-text-secondary">{a.receivedInfoCount}</td>
                          <td className="px-4 py-2 text-text-secondary">{a.verifiedInfoCount}</td>
                          <td className="px-4 py-2 text-text-secondary">{a.realizedInfoCount}</td>
                          <td className="px-4 py-2 text-text-secondary">{a.totalDetentions}</td>
                          <td className="px-4 py-2 text-text-secondary">{formatDate(a.updatedAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}

        {/* Change Credentials Modal */}
        <Modal isOpen={showCredentialsModal} onClose={() => setShowCredentialsModal(false)} title="Змінити логін / пароль">
          <form onSubmit={handleChangeCredentials} className="space-y-4">
            {credentialsError && (
              <div className="p-3 bg-accent-red/10 border border-accent-red/30 rounded-lg text-accent-red text-sm">
                {credentialsError}
              </div>
            )}
            {credentialsSuccess && (
              <div className="p-3 bg-accent-green/10 border border-accent-green/30 rounded-lg text-accent-green text-sm">
                {credentialsSuccess}
              </div>
            )}
            <div>
              <label className="block text-sm text-text-secondary mb-1">Поточний пароль *</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className={inputClass}
                placeholder="Введіть поточний пароль"
                required
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-1">Новий логін</label>
              <input
                type="text"
                value={newLogin}
                onChange={(e) => setNewLogin(e.target.value)}
                className={inputClass}
                placeholder="Залиште без змін або введіть новий"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-1">Новий пароль</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={inputClass}
                placeholder="Залиште порожнім якщо не змінюєте"
              />
            </div>
            {newPassword && (
              <div>
                <label className="block text-sm text-text-secondary mb-1">Підтвердіть новий пароль</label>
                <input
                  type="password"
                  value={newPasswordConfirm}
                  onChange={(e) => setNewPasswordConfirm(e.target.value)}
                  className={inputClass}
                  placeholder="Повторіть новий пароль"
                />
              </div>
            )}
            <button
              type="submit"
              disabled={savingCredentials}
              className="w-full py-2 bg-accent-green text-bg-primary font-semibold rounded-lg hover:bg-accent-green/90 transition-colors disabled:opacity-50"
            >
              {savingCredentials ? 'Збереження...' : 'Зберегти зміни'}
            </button>
          </form>
        </Modal>

        {/* Activity Result Create Modal */}
        <Modal isOpen={showActivityModal} onClose={() => setShowActivityModal(false)} title="Новий звіт службової діяльності">
          <form onSubmit={handleActivitySubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-text-secondary mb-1">Період з</label>
                <input
                  type="date"
                  value={activityForm.periodStart}
                  onChange={(e) => setActivityForm({ ...activityForm, periodStart: e.target.value })}
                  className={inputClass}
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1">Період по</label>
                <input
                  type="date"
                  value={activityForm.periodEnd}
                  onChange={(e) => setActivityForm({ ...activityForm, periodEnd: e.target.value })}
                  className={inputClass}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-sm text-text-secondary mb-1">Отримано інформацій</label>
                <input
                  type="number"
                  min={0}
                  value={activityForm.receivedInfoCount}
                  onChange={(e) => setActivityForm({ ...activityForm, receivedInfoCount: Number(e.target.value) })}
                  className={inputClass}
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1">Перевірено</label>
                <input
                  type="number"
                  min={0}
                  value={activityForm.verifiedInfoCount}
                  onChange={(e) => setActivityForm({ ...activityForm, verifiedInfoCount: Number(e.target.value) })}
                  className={inputClass}
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1">Реалізовано</label>
                <input
                  type="number"
                  min={0}
                  value={activityForm.realizedInfoCount}
                  onChange={(e) => setActivityForm({ ...activityForm, realizedInfoCount: Number(e.target.value) })}
                  className={inputClass}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-text-secondary mb-1">Причини нереалізації</label>
              <textarea
                value={activityForm.nonRealizationReasons}
                onChange={(e) => setActivityForm({ ...activityForm, nonRealizationReasons: e.target.value })}
                className={inputClass + ' resize-none'}
                rows={2}
              />
            </div>

            <div>
              <label className="block text-sm text-text-secondary mb-1">Профілактична робота</label>
              <textarea
                value={activityForm.preventiveWork}
                onChange={(e) => setActivityForm({ ...activityForm, preventiveWork: e.target.value })}
                className={inputClass + ' resize-none'}
                rows={2}
              />
            </div>

            <div>
              <label className="block text-sm text-text-secondary mb-1">Інша робота</label>
              <textarea
                value={activityForm.otherWork}
                onChange={(e) => setActivityForm({ ...activityForm, otherWork: e.target.value })}
                className={inputClass + ' resize-none'}
                rows={2}
              />
            </div>

            {/* Detention results */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm text-text-secondary">Затримання за статтями</label>
                <button
                  type="button"
                  onClick={handleAddDetention}
                  className="text-xs text-accent-green hover:underline"
                >
                  + Додати статтю
                </button>
              </div>
              {activityForm.detentionResults.length === 0 && (
                <p className="text-xs text-text-secondary">Немає затримань</p>
              )}
              <div className="space-y-2">
                {activityForm.detentionResults.map((det, idx) => (
                  <div key={idx} className="flex items-center gap-2 bg-bg-primary border border-border-card rounded-lg p-2">
                    <select
                      value={det.articleId}
                      onChange={(e) => {
                        const updated = [...activityForm.detentionResults];
                        updated[idx] = { ...updated[idx], articleId: Number(e.target.value) };
                        setActivityForm({ ...activityForm, detentionResults: updated });
                      }}
                      className={inputClass + ' text-sm flex-1'}
                    >
                      {articles.map((art) => (
                        <option key={art.id} value={art.id}>
                          {art.code} — {art.description}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={1}
                      value={det.count}
                      onChange={(e) => {
                        const updated = [...activityForm.detentionResults];
                        updated[idx] = { ...updated[idx], count: Number(e.target.value) };
                        setActivityForm({ ...activityForm, detentionResults: updated });
                      }}
                      className={inputClass + ' text-sm w-20'}
                      placeholder="К-ть"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveDetention(idx)}
                      className="text-accent-red hover:underline text-xs whitespace-nowrap"
                    >
                      Видалити
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2 bg-accent-green text-bg-primary font-semibold rounded-lg hover:bg-accent-green/90 transition-colors disabled:opacity-50"
            >
              {submitting ? 'Збереження...' : 'Зберегти звіт'}
            </button>
          </form>
        </Modal>
      </main>
    </PageWrapper>
  );
}
