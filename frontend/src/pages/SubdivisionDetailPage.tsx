import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useOutletContext } from 'react-router-dom';
import type { AppLayoutContext } from '../components/layout/AppLayout';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useConfirm } from '../hooks/useConfirm';
import { useToastStore } from '../store/toastStore';
import { useAuthStore } from '../store/authStore';
import { subdivisionsApi } from '../api/subdivisions';
import { inspectorsApi, positionsApi } from '../api/inspectors';
import { staffingApi } from '../api/staffing';
import { vehiclesApi } from '../api/vehicles';
import { activityResultsApi } from '../api/activityResults';
import type { ActivityResultListItem, ActivityResultDetail } from '../api/activityResults';
import type { SubdivisionDetail } from '../api/subdivisions';
import type { InspectorListItem } from '../api/subdivisions';
import type { PositionItem, InspectorCreateData, InspectorDetail, DriverLicenseCreateData } from '../api/inspectors';
type PeriodType = 'weekly' | 'monthly' | 'quarterly';

function getWeeklyPeriod(): { from: string; to: string; label: string } {
  const now = new Date();
  const day = now.getDay(); // 0=Sun, 1=Mon, ..., 5=Fri, 6=Sat
  // Last Friday: go back to most recent Friday (or today if Friday)
  const diffToLastFri = day >= 5 ? day - 5 : day + 2;
  const lastFri = new Date(now);
  lastFri.setDate(now.getDate() - diffToLastFri);
  // Current Thursday = lastFri + 6 days
  const curThu = new Date(lastFri);
  curThu.setDate(lastFri.getDate() + 6);
  return {
    from: formatDate(lastFri),
    to: formatDate(curThu),
    label: `${formatDateUk(lastFri)} – ${formatDateUk(curThu)}`,
  };
}

function getMonthlyPeriod(): { from: string; to: string; label: string } {
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth(), 1);
  const last = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return {
    from: formatDate(first),
    to: formatDate(last),
    label: `${formatDateUk(first)} – ${formatDateUk(last)}`,
  };
}

function getQuarterlyPeriod(): { from: string; to: string; label: string } {
  const now = new Date();
  const q = Math.floor(now.getMonth() / 3);
  const first = new Date(now.getFullYear(), q * 3, 1);
  const last = new Date(now.getFullYear(), q * 3 + 3, 0);
  return {
    from: formatDate(first),
    to: formatDate(last),
    label: `${formatDateUk(first)} – ${formatDateUk(last)}`,
  };
}

function formatDate(d: Date): string {
  return d.toISOString().split('T')[0];
}

function formatDateUk(d: Date): string {
  return d.toLocaleDateString('uk-UA');
}

function getPeriod(type: PeriodType) {
  switch (type) {
    case 'weekly': return getWeeklyPeriod();
    case 'monthly': return getMonthlyPeriod();
    case 'quarterly': return getQuarterlyPeriod();
  }
}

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

const emptyLicenseForm: DriverLicenseCreateData = {
  category: 'B',
  obtainedDate: '',
  status: 'Дійсне',
};

export default function SubdivisionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { openSidebar } = useOutletContext<AppLayoutContext>();
  const [subdivision, setSubdivision] = useState<SubdivisionDetail | null>(null);
  const [positions, setPositions] = useState<PositionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<InspectorCreateData>(emptyForm);
  const [formLicenses, setFormLicenses] = useState<DriverLicenseCreateData[]>([]);
  const [formVehicleIds, setFormVehicleIds] = useState<number[]>([]);
  const { user } = useAuthStore();
  const canEdit = user?.role === 'Admin' || user?.role === 'Chief';
  const addToast = useToastStore((s) => s.addToast);
  const { confirm, confirmProps } = useConfirm();
  const [error, setError] = useState<string | null>(null);

  // Staffing edit state
  const [showStaffingModal, setShowStaffingModal] = useState(false);
  const [staffingEdits, setStaffingEdits] = useState<{ id: number; resourceType: string; authorized: number; actual: number }[]>([]);

  // Inspector detail modal state
  const [showInspectorDetail, setShowInspectorDetail] = useState(false);
  const [inspectorDetail, setInspectorDetail] = useState<InspectorDetail | null>(null);
  const [showAddLicense, setShowAddLicense] = useState(false);
  const [licenseForm, setLicenseForm] = useState<DriverLicenseCreateData>(emptyLicenseForm);
  const [assignVehicleId, setAssignVehicleId] = useState<number | ''>('');
  const [inspectorActivities, setInspectorActivities] = useState<ActivityResultListItem[]>([]);

  // Activity results state (subdivision level)
  const [periodType, setPeriodType] = useState<PeriodType>('weekly');
  const [activityResults, setActivityResults] = useState<ActivityResultListItem[]>([]);
  const [activityDetails, setActivityDetails] = useState<ActivityResultDetail[]>([]);
  const [activityLoading, setActivityLoading] = useState(false);

  const fetchData = async () => {
    if (!id) return;
    setError(null);
    try {
      const [subData, posData] = await Promise.all([
        subdivisionsApi.getById(Number(id)),
        positionsApi.getAll(),
      ]);
      setSubdivision(subData);
      setPositions(posData);
    } catch (err: any) {
      const msg = err?.userMessage || 'Не вдалося завантажити дані підрозділу';
      setError(msg);
      addToast('error', msg);
    } finally {
      setLoading(false);
    }
  };

  const fetchActivityResults = useCallback(async () => {
    if (!id) return;
    const period = getPeriod(periodType);
    setActivityLoading(true);
    try {
      const results = await activityResultsApi.getAll({
        subdivisionId: Number(id),
        from: period.from,
        to: period.to,
      });
      setActivityResults(results);
      // Fetch details for each result to get detention breakdowns and nonRealizationReasons
      if (results.length > 0) {
        const details = await Promise.all(results.map(r => activityResultsApi.getById(r.id)));
        setActivityDetails(details);
      } else {
        setActivityDetails([]);
      }
    } catch {
      setActivityResults([]);
      setActivityDetails([]);
    } finally {
      setActivityLoading(false);
    }
  }, [id, periodType]);

  useEffect(() => { fetchData(); }, [id]);
  useEffect(() => { fetchActivityResults(); }, [fetchActivityResults]);

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...emptyForm, subdivisionId: Number(id), positionId: positions[0]?.id || 0 });
    setFormLicenses([]);
    setFormVehicleIds([]);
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
    setFormLicenses([]);
    setFormVehicleIds([]);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      await inspectorsApi.update(editingId, form);
    } else {
      const result = await inspectorsApi.create(form);
      if (formLicenses.length > 0) {
        await Promise.all(formLicenses.map(lic => inspectorsApi.addDriverLicense(result.id, lic)));
      }
      if (formVehicleIds.length > 0) {
        await Promise.all(formVehicleIds.map(vId => vehiclesApi.assign(vId, result.id)));
      }
    }
    setShowModal(false);
    fetchData();
  };

  const handleDelete = async (inspId: number) => {
    const ok = await confirm('Видалити інспектора?', 'Цю дію неможливо скасувати.', 'danger');
    if (!ok) return;
    try {
      await inspectorsApi.delete(inspId);
      addToast('success', 'Інспектора видалено');
      fetchData();
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося видалити інспектора');
    }
  };

  // Staffing edit handlers
  const openStaffingEdit = () => {
    if (!subdivision) return;
    setStaffingEdits(subdivision.staffings.map(st => ({
      id: st.id,
      resourceType: st.resourceType,
      authorized: st.authorized,
      actual: st.actual,
    })));
    setShowStaffingModal(true);
  };

  const handleStaffingSave = async () => {
    try {
      await Promise.all(staffingEdits.map(st => staffingApi.update(st.id, { authorized: st.authorized, actual: st.actual })));
      setShowStaffingModal(false);
      addToast('success', 'Укомплектованість збережено');
      fetchData();
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося зберегти укомплектованість');
    }
  };

  // Inspector detail handlers
  const openInspectorDetail = async (inspId: number) => {
    try {
      const [detail, activities] = await Promise.all([
        inspectorsApi.getById(inspId),
        activityResultsApi.getAll({ inspectorId: inspId }),
      ]);
      setInspectorDetail(detail);
      setInspectorActivities(activities);
      setShowInspectorDetail(true);
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося завантажити дані інспектора');
    }
  };

  const handleAddLicense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inspectorDetail) return;
    try {
      await inspectorsApi.addDriverLicense(inspectorDetail.id, licenseForm);
      const updated = await inspectorsApi.getById(inspectorDetail.id);
      setInspectorDetail(updated);
      setShowAddLicense(false);
      setLicenseForm(emptyLicenseForm);
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося додати посвідчення');
    }
  };

  const handleRemoveLicense = async (licenseId: number) => {
    if (!inspectorDetail) return;
    try {
      await inspectorsApi.removeDriverLicense(inspectorDetail.id, licenseId);
      const updated = await inspectorsApi.getById(inspectorDetail.id);
      setInspectorDetail(updated);
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося видалити посвідчення');
    }
  };

  const handleAssignVehicle = async () => {
    if (!inspectorDetail || assignVehicleId === '') return;
    try {
      await vehiclesApi.assign(Number(assignVehicleId), inspectorDetail.id);
      const updated = await inspectorsApi.getById(inspectorDetail.id);
      setInspectorDetail(updated);
      setAssignVehicleId('');
      fetchData();
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося закріпити техніку');
    }
  };

  const handleUnassignVehicle = async (vehicleId: number) => {
    if (!inspectorDetail) return;
    try {
      await vehiclesApi.unassign(vehicleId, inspectorDetail.id);
      const updated = await inspectorsApi.getById(inspectorDetail.id);
      setInspectorDetail(updated);
      fetchData();
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося відкріпити техніку');
    }
  };

  const inputClass = 'w-full px-4 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary focus:border-accent-green focus:outline-none';

  if (loading) {
    return (
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="py-20"><LoadingSpinner size="lg" text="Завантаження..." /></div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-bg-card border border-border-card rounded-xl p-8 text-center">
          <p className="text-accent-red mb-4">{error}</p>
          <button onClick={fetchData} className="px-4 py-2 bg-accent-green text-bg-primary rounded-lg text-sm font-semibold hover:bg-accent-green/90 transition-colors">
            Спробувати знову
          </button>
        </div>
      </main>
    );
  }

  if (!subdivision) {
    return (
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center text-text-secondary py-20">Підрозділ не знайдено</div>
      </main>
    );
  }

  // Available vehicles for assignment (not yet assigned to current inspector)
  const getAvailableVehicles = () => {
    if (!subdivision || !inspectorDetail) return [];
    const assignedIds = new Set(inspectorDetail.vehicles.map(v => v.vehicleId));
    return (subdivision.vehicles || []).filter(v => !assignedIds.has(v.id));
  };

  // Aggregated activity data
  const period = getPeriod(periodType);
  const totalReceived = activityResults.reduce((s, r) => s + r.receivedInfoCount, 0);
  const totalVerified = activityResults.reduce((s, r) => s + r.verifiedInfoCount, 0);
  const totalRealized = activityResults.reduce((s, r) => s + r.realizedInfoCount, 0);

  const allReasons = activityDetails
    .map(d => d.nonRealizationReasons)
    .filter(Boolean)
    .join('; ');

  const detentionMap = new Map<string, { code: string; description: string; count: number }>();
  for (const detail of activityDetails) {
    for (const det of detail.detentionResults) {
      const existing = detentionMap.get(det.articleCode);
      if (existing) {
        existing.count += det.count;
      } else {
        detentionMap.set(det.articleCode, { code: det.articleCode, description: det.articleDescription, count: det.count });
      }
    }
  }
  const aggregatedDetentions = Array.from(detentionMap.values());

  // ─── Inspector full-page detail view ───
  if (showInspectorDetail && inspectorDetail) {
    return (
      <main className="max-w-7xl mx-auto px-4 py-8">
        <button
          onClick={() => { setShowInspectorDetail(false); setInspectorDetail(null); setInspectorActivities([]); }}
          className="text-accent-green hover:underline text-sm mb-4 inline-block"
        >
          &larr; Назад до {subdivision.name}
        </button>

        <div className="bg-bg-card border border-border-card rounded-xl p-5 mb-6">
          <div className="space-y-1 text-sm">
            <div>
              <span className="text-text-secondary">Підрозділ: </span>
              <span className="text-text-primary">{inspectorDetail.subdivisionName}</span>
            </div>
            <div>
              <span className="text-text-secondary">Посада: </span>
              <span className="text-text-primary">{inspectorDetail.positionTitle}</span>
            </div>
            <div>
              <span className="text-text-secondary">Звання: </span>
              <span className="text-text-primary">{inspectorDetail.militaryRank || '—'}</span>
            </div>
            <div>
              <span className="text-text-secondary">ПІБ: </span>
              <span className="text-text-primary font-semibold">{inspectorDetail.lastName} {inspectorDetail.firstName} {inspectorDetail.patronymic}</span>
            </div>
            <div>
              <span className="text-text-secondary">Дата призначення: </span>
              <span className="text-text-primary">{inspectorDetail.appointmentDate ? new Date(inspectorDetail.appointmentDate).toLocaleDateString('uk-UA') : '—'}</span>
            </div>
          </div>
        </div>

        <div className="space-y-6">

          {/* Driver Licenses */}
          <div className="bg-bg-card border border-border-card rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold text-text-primary">Водійське посвідчення</h3>
              {canEdit && (
                <button onClick={() => setShowAddLicense(!showAddLicense)} className="text-sm text-accent-green hover:underline">
                  {showAddLicense ? 'Скасувати' : '+ Додати'}
                </button>
              )}
            </div>
            {inspectorDetail.driverLicenses.length === 0 && !showAddLicense && (
              <p className="text-sm text-text-secondary">Немає категорій</p>
            )}
            {inspectorDetail.driverLicenses.length > 0 && (
              <div className="space-y-2">
                {inspectorDetail.driverLicenses.map(dl => (
                  <div key={dl.id} className="flex items-center justify-between bg-bg-primary border border-border-card rounded-lg px-4 py-3 text-sm">
                    <div>
                      <span className="font-medium text-text-primary mr-3">Кат. {dl.category}</span>
                      <span className="text-text-secondary">
                        {new Date(dl.obtainedDate).toLocaleDateString('uk-UA')}
                      </span>
                      {dl.status && <span className="text-text-secondary ml-2">({dl.status})</span>}
                    </div>
                    {canEdit && (
                      <button onClick={() => handleRemoveLicense(dl.id)} className="text-accent-red hover:underline text-xs">Видалити</button>
                    )}
                  </div>
                ))}
              </div>
            )}
            {showAddLicense && (
              <form onSubmit={handleAddLicense} className="mt-3 bg-bg-primary border border-border-card rounded-lg p-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-text-secondary mb-1">Категорія</label>
                    <select value={licenseForm.category} onChange={(e) => setLicenseForm({ ...licenseForm, category: e.target.value })} className={inputClass}>
                      {['A', 'A1', 'B', 'B1', 'C', 'C1', 'D', 'D1', 'BE', 'CE', 'DE'].map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-text-secondary mb-1">Дата видачі</label>
                    <input type="date" value={licenseForm.obtainedDate} onChange={(e) => setLicenseForm({ ...licenseForm, obtainedDate: e.target.value })} className={inputClass} required />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-text-secondary mb-1">Статус</label>
                  <input type="text" value={licenseForm.status} onChange={(e) => setLicenseForm({ ...licenseForm, status: e.target.value })} className={inputClass} />
                </div>
                <button type="submit" className="w-full py-2 bg-accent-green text-bg-primary text-sm font-semibold rounded-lg hover:bg-accent-green/90 transition-colors">
                  Додати категорію
                </button>
              </form>
            )}
          </div>

          {/* Assigned Vehicles */}
          <div className="bg-bg-card border border-border-card rounded-xl p-5">
            <h3 className="text-lg font-semibold text-text-primary mb-3">Закріплена техніка</h3>
            {inspectorDetail.vehicles.length === 0 && (
              <p className="text-sm text-text-secondary">Немає закріпленої техніки</p>
            )}
            {inspectorDetail.vehicles.length > 0 && (
              <div className="space-y-2">
                {inspectorDetail.vehicles.map(v => (
                  <div key={v.id} className="flex items-center justify-between bg-bg-primary border border-border-card rounded-lg px-4 py-3 text-sm">
                    <span className="text-text-primary">{v.brand} {v.model} ({v.registrationNumber})</span>
                    {canEdit && (
                      <button onClick={() => handleUnassignVehicle(v.vehicleId)} className="text-accent-red hover:underline text-xs">Відкріпити</button>
                    )}
                  </div>
                ))}
              </div>
            )}
            {canEdit && (
              <div className="mt-3 flex items-center gap-2">
                <select value={assignVehicleId} onChange={(e) => setAssignVehicleId(e.target.value ? Number(e.target.value) : '')} className={inputClass + ' text-sm'}>
                  <option value="">Обрати техніку...</option>
                  {getAvailableVehicles().map(v => (
                    <option key={v.id} value={v.id}>{v.brand} {v.model} ({v.registrationNumber})</option>
                  ))}
                </select>
                <button onClick={handleAssignVehicle} disabled={assignVehicleId === ''} className="px-4 py-2 bg-accent-green text-bg-primary text-sm font-semibold rounded-lg hover:bg-accent-green/90 transition-colors disabled:opacity-50 whitespace-nowrap">
                  Закріпити
                </button>
              </div>
            )}
          </div>

          {/* Activity Results */}
          <div className="bg-bg-card border border-border-card rounded-xl p-5">
            <h3 className="text-lg font-semibold text-text-primary mb-3">Результати діяльності ({inspectorActivities.length})</h3>
            {inspectorActivities.length === 0 ? (
              <p className="text-sm text-text-secondary">Немає звітів</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border-card text-text-secondary">
                      <th className="text-left px-4 py-2 font-medium">Період</th>
                      <th className="text-right px-4 py-2 font-medium">Отримано</th>
                      <th className="text-right px-4 py-2 font-medium">Перевірено</th>
                      <th className="text-right px-4 py-2 font-medium">Реалізовано</th>
                      <th className="text-right px-4 py-2 font-medium">Затримань</th>
                      <th className="text-right px-4 py-2 font-medium">Дата</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inspectorActivities.map(act => (
                      <tr key={act.id} className="border-b border-border-card last:border-0">
                        <td className="px-4 py-2 text-text-primary whitespace-nowrap">
                          {new Date(act.periodStart).toLocaleDateString('uk-UA')} – {new Date(act.periodEnd).toLocaleDateString('uk-UA')}
                        </td>
                        <td className="px-4 py-2 text-text-primary text-right">{act.receivedInfoCount}</td>
                        <td className="px-4 py-2 text-text-primary text-right">{act.verifiedInfoCount}</td>
                        <td className="px-4 py-2 text-text-primary text-right">{act.realizedInfoCount}</td>
                        <td className="px-4 py-2 text-text-primary text-right">{act.totalDetentions}</td>
                        <td className="px-4 py-2 text-text-secondary text-right whitespace-nowrap">
                          {new Date(act.updatedAt).toLocaleDateString('uk-UA')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
        <ConfirmDialog {...confirmProps} />
      </main>
    );
  }

  // ─── VIPS view: compact inspectors, staffing table, activity results ───
  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
        {subdivision.parentId ? (
          <Link to={`/subdivisions/${subdivision.parentId}`} className="text-accent-green hover:underline text-sm mb-4 inline-block">
            &larr; Назад до {subdivision.parentName || 'ВПС'}
          </Link>
        ) : (
          <Link to="/" onClick={() => openSidebar()} className="text-accent-green hover:underline text-sm mb-4 inline-block">
            &larr; Назад до ВПС
          </Link>
        )}

        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-text-primary">{subdivision.name}</h2>
            {subdivision.parentName && (
              <p className="text-text-secondary text-sm mt-1">{subdivision.parentName}</p>
            )}
          </div>
          {canEdit && (
            <button onClick={openAdd} className="px-4 py-2 bg-accent-green text-bg-primary font-semibold rounded-lg hover:bg-accent-green/90 transition-colors">
              + Додати інспектора
            </button>
          )}
        </div>

        {/* Section 1: Compact inspector list */}
        <div className="bg-bg-card border border-border-card rounded-xl mb-6 overflow-hidden">
          <div className="px-5 py-3 border-b border-border-card">
            <h3 className="text-lg font-semibold text-text-primary">Група моніторенгу обстановки</h3>
          </div>
          {subdivision.inspectors.length === 0 ? (
            <div className="p-6 text-center text-text-secondary text-sm">Немає інспекторів</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border-card text-text-secondary">
                    <th className="text-left px-4 py-2 font-medium whitespace-nowrap">Посада</th>
                    <th className="text-left px-4 py-2 font-medium whitespace-nowrap">Звання</th>
                    <th className="text-left px-4 py-2 font-medium whitespace-nowrap">ПІБ</th>
                    {canEdit && <th className="text-right px-4 py-2 font-medium whitespace-nowrap">Дії</th>}
                  </tr>
                </thead>
                <tbody>
                  {subdivision.inspectors.map((insp) => (
                    <tr
                      key={insp.id}
                      className={`border-b border-border-card last:border-0 ${
                        insp.isVacant ? 'bg-accent-yellow/5' : 'hover:bg-bg-primary/50 cursor-pointer'
                      }`}
                      onClick={() => { if (!insp.isVacant) openInspectorDetail(insp.id); }}
                    >
                      <td className="px-4 py-2 text-text-secondary whitespace-nowrap">{insp.positionTitle}</td>
                      <td className="px-4 py-2 text-text-secondary whitespace-nowrap">{insp.militaryRank || '—'}</td>
                      <td className="px-4 py-2 whitespace-nowrap">
                        {insp.isVacant ? (
                          <span className="text-accent-yellow font-medium">ВАКАНСІЯ</span>
                        ) : (
                          <span className="text-text-primary hover:text-accent-green">
                            {insp.lastName} {insp.firstName} {insp.patronymic}
                          </span>
                        )}
                      </td>
                      {canEdit && (
                        <td className="px-4 py-2 text-right whitespace-nowrap">
                          <button
                            onClick={(e) => { e.stopPropagation(); openEdit(insp); }}
                            className="text-accent-green hover:underline text-xs mr-2"
                          >
                            Ред.
                          </button>
                          {user?.role === 'Admin' && (
                            <button
                              onClick={(e) => { e.stopPropagation(); handleDelete(insp.id); }}
                              className="text-accent-red hover:underline text-xs"
                            >
                              Вид.
                            </button>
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

        {/* Section 2: Staffing table */}
        <div className="bg-bg-card border border-border-card rounded-xl mb-6">
          <div className="px-5 py-3 border-b border-border-card flex items-center justify-between">
            <h3 className="text-lg font-semibold text-text-primary">Укомплектованість</h3>
            {canEdit && (
              <button onClick={openStaffingEdit} className="text-sm text-accent-green hover:underline">
                Редагувати
              </button>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border-card text-text-secondary">
                  <th className="text-left px-5 py-2.5 font-medium">Тип ресурсу</th>
                  <th className="text-center px-5 py-2.5 font-medium">Штат</th>
                  <th className="text-center px-5 py-2.5 font-medium">Внаявності</th>
                  <th className="text-center px-5 py-2.5 font-medium">%</th>
                </tr>
              </thead>
              <tbody>
                {subdivision.staffings.map((st) => (
                  <tr key={st.id} className="border-b border-border-card last:border-0">
                    <td className="px-5 py-2.5 text-text-primary">{st.resourceType}</td>
                    <td className="px-5 py-2.5 text-text-primary text-center">{st.authorized}</td>
                    <td className="px-5 py-2.5 text-text-primary text-center">{st.actual}</td>
                    <td className={`px-5 py-2.5 text-center font-semibold ${
                      st.percentage >= 80 ? 'text-accent-green' : st.percentage >= 50 ? 'text-accent-yellow' : 'text-accent-red'
                    }`}>
                      {Math.round(st.percentage)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 3: Activity Results */}
        <div className="bg-bg-card border border-border-card rounded-xl mb-6">
          <div className="px-5 py-3 border-b border-border-card">
            <h3 className="text-lg font-semibold text-text-primary mb-3">Результати діальності</h3>
            <div className="flex flex-wrap items-center gap-2">
              {([
                { key: 'weekly' as PeriodType, label: 'Тижневий' },
                { key: 'monthly' as PeriodType, label: 'Місячний' },
                { key: 'quarterly' as PeriodType, label: 'Квартальний' },
              ]).map((p) => (
                <button
                  key={p.key}
                  onClick={() => setPeriodType(p.key)}
                  className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-colors ${
                    periodType === p.key
                      ? 'bg-accent-green text-bg-primary'
                      : 'bg-bg-primary text-text-secondary border border-border-card hover:border-accent-green/50'
                  }`}
                >
                  {p.label}
                </button>
              ))}
              <span className="text-text-secondary text-xs ml-2">({period.label})</span>
            </div>
          </div>

          <div className="px-5 py-4">
            {activityLoading ? (
              <div className="py-6"><LoadingSpinner size="sm" text="Завантаження..." /></div>
            ) : activityResults.length === 0 ? (
              <p className="text-text-secondary text-sm py-4 text-center">Немає даних за обраний період</p>
            ) : (
              <div className="space-y-4">
                {/* Summary counts */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-bg-primary border border-border-card rounded-lg p-3">
                    <div className="text-text-secondary text-xs mb-1">Отримані інформації</div>
                    <div className="text-text-primary text-xl font-bold">{totalReceived}</div>
                  </div>
                  <div className="bg-bg-primary border border-border-card rounded-lg p-3">
                    <div className="text-text-secondary text-xs mb-1">Перевірені інформації</div>
                    <div className="text-text-primary text-xl font-bold">{totalVerified}</div>
                  </div>
                  <div className="bg-bg-primary border border-border-card rounded-lg p-3">
                    <div className="text-text-secondary text-xs mb-1">Реалізовані інформації</div>
                    <div className="text-text-primary text-xl font-bold">{totalRealized}</div>
                  </div>
                </div>

                {/* Non-realization reasons */}
                {allReasons && (
                  <div className="bg-bg-primary border border-border-card rounded-lg p-3">
                    <div className="text-text-secondary text-xs mb-1">Причини не реалізації</div>
                    <div className="text-text-primary text-sm">{allReasons}</div>
                  </div>
                )}

                {/* Detention results */}
                {aggregatedDetentions.length > 0 && (
                  <div>
                    <div className="text-text-secondary text-xs mb-2 font-medium">Результати затримань</div>
                    <div className="space-y-1">
                      {aggregatedDetentions.map((det) => (
                        <div key={det.code} className="flex items-center justify-between bg-bg-primary border border-border-card rounded-lg px-3 py-2 text-sm">
                          <span className="text-text-primary">ст. {det.code}</span>
                          <span className="text-text-primary font-semibold">{det.count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Add/Edit Inspector Modal */}
        <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editingId ? 'Редагувати інспектора' : 'Додати інспектора'}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-text-secondary mb-1">Посада</label>
              <select value={form.positionId} onChange={(e) => setForm({ ...form, positionId: Number(e.target.value) })} className={inputClass}>
                {positions.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-1">Військове звання</label>
              <input type="text" value={form.militaryRank} onChange={(e) => setForm({ ...form, militaryRank: e.target.value })} className={inputClass} />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-sm text-text-secondary mb-1">Прізвище</label>
                <input type="text" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} className={inputClass} required={!form.isVacant} />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1">Ім'я</label>
                <input type="text" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} className={inputClass} required={!form.isVacant} />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1">По батькові</label>
                <input type="text" value={form.patronymic} onChange={(e) => setForm({ ...form, patronymic: e.target.value })} className={inputClass} />
              </div>
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-1">Дата призначення</label>
              <input type="date" value={form.appointmentDate || ''} onChange={(e) => setForm({ ...form, appointmentDate: e.target.value || undefined })} className={inputClass} />
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="isVacant" checked={form.isVacant} onChange={(e) => setForm({ ...form, isVacant: e.target.checked })} className="rounded" />
              <label htmlFor="isVacant" className="text-sm text-text-secondary">Вакантна посада</label>
            </div>
            {!editingId && !form.isVacant && (
              <>
                {/* Driver Licenses */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm text-text-secondary">Водійське посвідчення</label>
                    <button
                      type="button"
                      onClick={() => setFormLicenses([...formLicenses, { category: 'B', obtainedDate: '', status: 'Дійсне' }])}
                      className="text-xs text-accent-green hover:underline"
                    >
                      + Додати категорію
                    </button>
                  </div>
                  {formLicenses.length === 0 && (
                    <p className="text-xs text-text-secondary">Немає категорій</p>
                  )}
                  <div className="space-y-2">
                    {formLicenses.map((lic, idx) => (
                      <div key={idx} className="bg-bg-primary border border-border-card rounded-lg p-3">
                        <div className="grid grid-cols-2 gap-2 mb-2">
                          <div>
                            <label className="block text-xs text-text-secondary mb-1">Категорія</label>
                            <select
                              value={lic.category}
                              onChange={(e) => {
                                const updated = [...formLicenses];
                                updated[idx] = { ...updated[idx], category: e.target.value };
                                setFormLicenses(updated);
                              }}
                              className={inputClass + ' text-sm'}
                            >
                              {['A', 'A1', 'B', 'B1', 'C', 'C1', 'D', 'D1', 'BE', 'CE', 'DE'].map(c => (
                                <option key={c} value={c}>{c}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs text-text-secondary mb-1">Дата видачі</label>
                            <input
                              type="date"
                              value={lic.obtainedDate}
                              onChange={(e) => {
                                const updated = [...formLicenses];
                                updated[idx] = { ...updated[idx], obtainedDate: e.target.value };
                                setFormLicenses(updated);
                              }}
                              className={inputClass + ' text-sm'}
                              required
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-xs text-text-secondary mb-1">Термін дії до</label>
                            <input
                              type="date"
                              value={lic.trainingUntil || ''}
                              onChange={(e) => {
                                const updated = [...formLicenses];
                                updated[idx] = { ...updated[idx], trainingUntil: e.target.value || undefined };
                                setFormLicenses(updated);
                              }}
                              className={inputClass + ' text-sm'}
                            />
                          </div>
                          <div className="flex items-end">
                            <button
                              type="button"
                              onClick={() => setFormLicenses(formLicenses.filter((_, i) => i !== idx))}
                              className="text-accent-red hover:underline text-xs mb-2"
                            >
                              Видалити
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Vehicle Assignment */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm text-text-secondary">Закріпити техніку</label>
                  </div>
                  {(!subdivision.vehicles || subdivision.vehicles.length === 0) ? (
                    <p className="text-xs text-text-secondary">Немає доступної техніки</p>
                  ) : (
                    <div className="space-y-1 max-h-40 overflow-y-auto bg-bg-primary border border-border-card rounded-lg p-2">
                      {subdivision.vehicles.map((v) => (
                        <label key={v.id} className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-border-card/30 cursor-pointer text-sm">
                          <input
                            type="checkbox"
                            checked={formVehicleIds.includes(v.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setFormVehicleIds([...formVehicleIds, v.id]);
                              } else {
                                setFormVehicleIds(formVehicleIds.filter(vid => vid !== v.id));
                              }
                            }}
                            className="rounded"
                          />
                          <span className="text-text-primary">{v.brand} {v.model}</span>
                          <span className="text-text-secondary text-xs font-mono">{v.registrationNumber}</span>
                          <span className="text-text-secondary text-xs">({v.vehicleTypeName})</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
            <button type="submit" className="w-full py-2 bg-accent-green text-bg-primary font-semibold rounded-lg hover:bg-accent-green/90 transition-colors">
              {editingId ? 'Зберегти' : 'Створити'}
            </button>
          </form>
        </Modal>

        {/* Staffing Edit Modal */}
        <Modal isOpen={showStaffingModal} onClose={() => setShowStaffingModal(false)} title="Редагувати укомплектованість">
          <div className="space-y-4">
            {staffingEdits.map((st, idx) => (
              <div key={st.id} className="bg-bg-primary border border-border-card rounded-lg p-3">
                <div className="text-sm font-medium text-text-primary mb-2">{st.resourceType}</div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-text-secondary mb-1">За штатом</label>
                    <input
                      type="number"
                      min={0}
                      value={st.authorized}
                      onChange={(e) => {
                        const updated = [...staffingEdits];
                        updated[idx] = { ...updated[idx], authorized: Number(e.target.value) };
                        setStaffingEdits(updated);
                      }}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-text-secondary mb-1">Фактично</label>
                    <input
                      type="number"
                      min={0}
                      value={st.actual}
                      onChange={(e) => {
                        const updated = [...staffingEdits];
                        updated[idx] = { ...updated[idx], actual: Number(e.target.value) };
                        setStaffingEdits(updated);
                      }}
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            ))}
            <button onClick={handleStaffingSave} className="w-full py-2 bg-accent-green text-bg-primary font-semibold rounded-lg hover:bg-accent-green/90 transition-colors">
              Зберегти
            </button>
          </div>
        </Modal>

        <ConfirmDialog {...confirmProps} />
    </main>
  );
}
