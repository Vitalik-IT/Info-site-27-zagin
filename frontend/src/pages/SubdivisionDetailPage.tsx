import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Header from '../components/layout/Header';
import PageWrapper from '../components/layout/PageWrapper';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useConfirm } from '../hooks/useConfirm';
import { useToastStore } from '../store/toastStore';
import { getBarColor, getTextColor } from '../utils/formatting';
import { useAuthStore } from '../store/authStore';
import { subdivisionsApi } from '../api/subdivisions';
import { inspectorsApi, positionsApi } from '../api/inspectors';
import { staffingApi } from '../api/staffing';
import { vehiclesApi } from '../api/vehicles';
import { activityResultsApi } from '../api/activityResults';
import type { ActivityResultListItem } from '../api/activityResults';
import type { SubdivisionDetail, SubdivisionVehicle } from '../api/subdivisions';
import type { InspectorListItem } from '../api/subdivisions';
import type { PositionItem, InspectorCreateData, InspectorDetail, DriverLicenseCreateData } from '../api/inspectors';
import type { VehicleCreateData } from '../api/vehicles';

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

const emptyVehicleForm: VehicleCreateData = {
  subdivisionId: 0,
  vehicleTypeId: 1,
  brand: '',
  model: '',
  registrationNumber: '',
  color: '',
  year: null,
};

const emptyLicenseForm: DriverLicenseCreateData = {
  category: 'B',
  obtainedDate: '',
  status: 'Дійсне',
};

export default function SubdivisionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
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

  // Vehicle state
  const [showVehicleModal, setShowVehicleModal] = useState(false);
  const [editingVehicleId, setEditingVehicleId] = useState<number | null>(null);
  const [vehicleForm, setVehicleForm] = useState<VehicleCreateData>(emptyVehicleForm);

  // Staffing resource detail modal state
  const [staffingModalType, setStaffingModalType] = useState<string | null>(null);

  // Inspector detail modal state
  const [showInspectorDetail, setShowInspectorDetail] = useState(false);
  const [inspectorDetail, setInspectorDetail] = useState<InspectorDetail | null>(null);
  const [showAddLicense, setShowAddLicense] = useState(false);
  const [licenseForm, setLicenseForm] = useState<DriverLicenseCreateData>(emptyLicenseForm);
  const [assignVehicleId, setAssignVehicleId] = useState<number | ''>('');
  const [inspectorActivities, setInspectorActivities] = useState<ActivityResultListItem[]>([]);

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

  useEffect(() => { fetchData(); }, [id]);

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

  // Vehicle handlers
  const openAddVehicle = () => {
    setEditingVehicleId(null);
    setVehicleForm({ ...emptyVehicleForm, subdivisionId: Number(id) });
    setShowVehicleModal(true);
  };

  const openEditVehicle = (v: SubdivisionVehicle) => {
    setEditingVehicleId(v.id);
    setVehicleForm({
      subdivisionId: v.subdivisionId,
      vehicleTypeId: v.vehicleTypeId,
      brand: v.brand,
      model: v.model,
      registrationNumber: v.registrationNumber,
      color: v.color,
      year: v.year,
    });
    setShowVehicleModal(true);
  };

  const handleVehicleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingVehicleId) {
      await vehiclesApi.update(editingVehicleId, {
        vehicleTypeId: vehicleForm.vehicleTypeId,
        brand: vehicleForm.brand,
        model: vehicleForm.model,
        registrationNumber: vehicleForm.registrationNumber,
        color: vehicleForm.color,
        year: vehicleForm.year,
      });
    } else {
      await vehiclesApi.create(vehicleForm);
    }
    setShowVehicleModal(false);
    fetchData();
  };

  const handleDeleteVehicle = async (vehicleId: number) => {
    const ok = await confirm('Видалити техніку?', 'Цю дію неможливо скасувати.', 'danger');
    if (!ok) return;
    try {
      await vehiclesApi.delete(vehicleId);
      addToast('success', 'Техніку видалено');
      fetchData();
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося видалити техніку');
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

  const getVehicleTypesForResource = (resourceType: string): string[] => {
    switch (resourceType) {
      case 'ТЗСП': return ['Легковий автомобіль', 'Позашляховик', 'Мікроавтобус'];
      case 'МТ': return ['Мотоцикл'];
      case 'Квад': return ['Квадроцикл', 'Снігохід', 'Човен'];
      default: return [];
    }
  };

  const getStaffingModalTitle = (type: string): string => {
    switch (type) {
      case 'о/с': return 'Особовий склад';
      case 'ТЗСП': return 'Транспортні засоби спеціального призначення';
      case 'МТ': return 'Мототехніка';
      case 'Квад': return 'Квадроцикли, снігоходи, човни';
      default: return type;
    }
  };


  const vehicleTypes = [
    { id: 1, name: 'Легковий автомобіль' },
    { id: 2, name: 'Позашляховик' },
    { id: 3, name: 'Мікроавтобус' },
    { id: 4, name: 'Квадроцикл' },
    { id: 5, name: 'Мотоцикл' },
    { id: 6, name: 'Снігохід' },
    { id: 7, name: 'Човен' },
  ];

  const inputClass = 'w-full px-4 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary focus:border-accent-green focus:outline-none';

  if (loading) {
    return (
      <PageWrapper pageName="home"><Header />
        <main className="max-w-7xl mx-auto px-4 py-8">
          <div className="py-20"><LoadingSpinner size="lg" text="Завантаження..." /></div>
        </main>
      </PageWrapper>
    );
  }

  if (error) {
    return (
      <PageWrapper pageName="home"><Header />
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

  if (!subdivision) {
    return (
      <PageWrapper pageName="home"><Header />
        <main className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center text-text-secondary py-20">Підрозділ не знайдено</div>
        </main>
      </PageWrapper>
    );
  }

  const isVps = subdivision.parentId === null;

  // ─── VPS view: show list of VIPS as cards ───
  if (isVps) {
    return (
      <PageWrapper pageName="home">
        <Header />
        <main className="max-w-7xl mx-auto px-4 py-8">
          <Link to="/" className="text-accent-green hover:underline text-sm mb-4 inline-block">&larr; Назад до ВПС</Link>

          <div className="flex items-start justify-between mb-6">
            <div>
              <span className="inline-block px-2 py-0.5 text-xs font-medium rounded bg-accent-green/20 text-accent-green mb-2">Тип {subdivision.type}</span>
              <h2 className="text-2xl font-bold text-text-primary">{subdivision.name}</h2>
            </div>
          </div>

          {/* Aggregated Staffing */}
          {subdivision.staffings.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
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
          )}

          {/* VIPS Cards */}
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-text-primary">Відділення інспекторів ({subdivision.children.length})</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {subdivision.children.map((child) => {
              const totalAuth = child.staffings.reduce((a, st) => a + st.authorized, 0);
              const totalAct = child.staffings.reduce((a, st) => a + st.actual, 0);
              const pct = totalAuth > 0 ? (totalAct / totalAuth) * 100 : 0;

              return (
                <div
                  key={child.id}
                  onClick={() => navigate(`/subdivisions/${child.id}`)}
                  className="bg-bg-card border border-border-card rounded-xl p-5 cursor-pointer hover:border-accent-green/50 transition-all duration-300 hover:shadow-lg hover:shadow-accent-green/5"
                >
                  <div className="mb-3">
                    <h3 className="text-lg font-semibold text-text-primary">{child.name}</h3>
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
                      <span className="text-text-primary">{child.inspectorCount}</span>
                    </div>
                    {child.vacantCount > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-text-secondary">Вакантних</span>
                        <span className="text-accent-yellow">{child.vacantCount}</span>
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

  // Available vehicles for assignment (not yet assigned to current inspector)
  const getAvailableVehicles = () => {
    if (!subdivision || !inspectorDetail) return [];
    const assignedIds = new Set(inspectorDetail.vehicles.map(v => v.vehicleId));
    return (subdivision.vehicles || []).filter(v => !assignedIds.has(v.id));
  };

  // ─── VIPS view: show inspectors, staffing, and vehicles ───
  return (
    <PageWrapper pageName="home">
      <Header />
      <main className="max-w-7xl mx-auto px-4 py-8">
        {subdivision.parentId && (
          <Link to={`/subdivisions/${subdivision.parentId}`} className="text-accent-green hover:underline text-sm mb-4 inline-block">
            &larr; Назад до {subdivision.parentName || 'ВПС'}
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

        {/* Staffing */}
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-text-primary">Укомплектованість</h3>
          {canEdit && (
            <button onClick={openStaffingEdit} className="text-sm text-accent-green hover:underline">
              Редагувати
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {subdivision.staffings.map((st) => (
            <div
              key={st.id}
              onClick={() => setStaffingModalType(st.resourceType)}
              className="bg-bg-card border border-border-card rounded-xl p-4 cursor-pointer hover:border-accent-green/50 transition-all duration-300 hover:shadow-lg hover:shadow-accent-green/5"
            >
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
        <div className="bg-bg-card border border-border-card rounded-xl overflow-hidden mb-8">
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
                    <th className="text-left px-5 py-3 font-medium">Підрозділ</th>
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
                          : <button onClick={() => openInspectorDetail(insp.id)} className="text-text-primary hover:text-accent-green hover:underline">{insp.lastName} {insp.firstName} {insp.patronymic}</button>
                        }
                      </td>
                      <td className="px-5 py-3 text-text-secondary">{insp.subdivisionName}</td>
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

        {/* Vehicles Table */}
        <div className="bg-bg-card border border-border-card rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-border-card flex items-center justify-between">
            <h3 className="text-lg font-semibold text-text-primary">Техніка ({subdivision.vehicles?.length || 0})</h3>
            {canEdit && (
              <button onClick={openAddVehicle} className="px-3 py-1.5 bg-accent-green text-bg-primary text-sm font-semibold rounded-lg hover:bg-accent-green/90 transition-colors">
                + Додати
              </button>
            )}
          </div>
          {(!subdivision.vehicles || subdivision.vehicles.length === 0) ? (
            <div className="p-8 text-center text-text-secondary">Немає техніки</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border-card text-text-secondary">
                    <th className="text-left px-5 py-3 font-medium">Тип</th>
                    <th className="text-left px-5 py-3 font-medium">Марка</th>
                    <th className="text-left px-5 py-3 font-medium">Модель</th>
                    <th className="text-left px-5 py-3 font-medium">Р/Н</th>
                    <th className="text-left px-5 py-3 font-medium">Колір</th>
                    <th className="text-left px-5 py-3 font-medium">Рік</th>
                    <th className="text-left px-5 py-3 font-medium">Закріплений</th>
                    {canEdit && <th className="text-right px-5 py-3 font-medium">Дії</th>}
                  </tr>
                </thead>
                <tbody>
                  {subdivision.vehicles.map((v) => (
                    <tr key={v.id} className="border-b border-border-card last:border-0">
                      <td className="px-5 py-3 text-text-secondary">{v.vehicleTypeName}</td>
                      <td className="px-5 py-3 text-text-primary">{v.brand}</td>
                      <td className="px-5 py-3 text-text-primary">{v.model}</td>
                      <td className="px-5 py-3 text-text-primary font-mono">{v.registrationNumber}</td>
                      <td className="px-5 py-3 text-text-secondary">{v.color || '—'}</td>
                      <td className="px-5 py-3 text-text-secondary">{v.year || '—'}</td>
                      <td className="px-5 py-3 text-text-secondary">
                        {v.assignedInspectors.length > 0
                          ? v.assignedInspectors.map(ai => ai.fullName).join(', ')
                          : '—'}
                      </td>
                      {canEdit && (
                        <td className="px-5 py-3 text-right space-x-2">
                          <button onClick={() => openEditVehicle(v)} className="text-accent-green hover:underline text-xs">Редагувати</button>
                          {user?.role === 'Admin' && (
                            <button onClick={() => handleDeleteVehicle(v.id)} className="text-accent-red hover:underline text-xs">Видалити</button>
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

        {/* Add/Edit Vehicle Modal */}
        <Modal isOpen={showVehicleModal} onClose={() => setShowVehicleModal(false)} title={editingVehicleId ? 'Редагувати техніку' : 'Додати техніку'}>
          <form onSubmit={handleVehicleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-text-secondary mb-1">Тип техніки</label>
              <select value={vehicleForm.vehicleTypeId} onChange={(e) => setVehicleForm({ ...vehicleForm, vehicleTypeId: Number(e.target.value) })} className={inputClass} required>
                {vehicleTypes.map((vt) => <option key={vt.id} value={vt.id}>{vt.name}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-text-secondary mb-1">Марка</label>
                <input type="text" value={vehicleForm.brand} onChange={(e) => setVehicleForm({ ...vehicleForm, brand: e.target.value })} className={inputClass} required />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1">Модель</label>
                <input type="text" value={vehicleForm.model} onChange={(e) => setVehicleForm({ ...vehicleForm, model: e.target.value })} className={inputClass} required />
              </div>
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-1">Реєстраційний номер</label>
              <input type="text" value={vehicleForm.registrationNumber} onChange={(e) => setVehicleForm({ ...vehicleForm, registrationNumber: e.target.value })} className={inputClass} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-text-secondary mb-1">Колір</label>
                <input type="text" value={vehicleForm.color} onChange={(e) => setVehicleForm({ ...vehicleForm, color: e.target.value })} className={inputClass} />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1">Рік випуску</label>
                <input type="number" value={vehicleForm.year || ''} onChange={(e) => setVehicleForm({ ...vehicleForm, year: e.target.value ? Number(e.target.value) : null })} className={inputClass} />
              </div>
            </div>
            <button type="submit" className="w-full py-2 bg-accent-green text-bg-primary font-semibold rounded-lg hover:bg-accent-green/90 transition-colors">
              {editingVehicleId ? 'Зберегти' : 'Створити'}
            </button>
          </form>
        </Modal>

        {/* Staffing Resource Detail Modal */}
        <Modal isOpen={staffingModalType !== null} onClose={() => setStaffingModalType(null)} title={staffingModalType ? getStaffingModalTitle(staffingModalType) : ''}>
          {staffingModalType === 'о/с' ? (
            <div className="overflow-x-auto">
              {subdivision.inspectors.length === 0 ? (
                <p className="text-center text-text-secondary py-4">Немає інспекторів</p>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border-card text-text-secondary">
                      <th className="text-left px-3 py-2 font-medium">ПІБ</th>
                      <th className="text-left px-3 py-2 font-medium">Посада</th>
                      <th className="text-left px-3 py-2 font-medium">Звання</th>
                      <th className="text-left px-3 py-2 font-medium">Дата призн.</th>
                      <th className="text-left px-3 py-2 font-medium">Статус</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subdivision.inspectors.map((insp) => (
                      <tr
                        key={insp.id}
                        onClick={() => { if (!insp.isVacant) { setStaffingModalType(null); openInspectorDetail(insp.id); } }}
                        className={`border-b border-border-card last:border-0 ${insp.isVacant ? 'bg-accent-yellow/5' : 'cursor-pointer hover:bg-bg-primary/50'}`}
                      >
                        <td className="px-3 py-2">
                          {insp.isVacant
                            ? <span className="text-accent-yellow font-medium">ВАКАНСІЯ</span>
                            : <span className="text-text-primary hover:text-accent-green">{insp.lastName} {insp.firstName} {insp.patronymic}</span>
                          }
                        </td>
                        <td className="px-3 py-2 text-text-secondary">{insp.positionTitle}</td>
                        <td className="px-3 py-2 text-text-secondary">{insp.militaryRank || '—'}</td>
                        <td className="px-3 py-2 text-text-secondary">{insp.appointmentDate ? new Date(insp.appointmentDate).toLocaleDateString('uk-UA') : '—'}</td>
                        <td className="px-3 py-2">
                          {insp.isVacant
                            ? <span className="px-2 py-0.5 text-xs rounded bg-accent-yellow/20 text-accent-yellow">Вакантна</span>
                            : <span className="px-2 py-0.5 text-xs rounded bg-accent-green/20 text-accent-green">Зайнята</span>
                          }
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          ) : staffingModalType ? (
            <div className="overflow-x-auto">
              {(() => {
                const vehicleTypes = getVehicleTypesForResource(staffingModalType);
                const filtered = (subdivision.vehicles || []).filter(v => vehicleTypes.includes(v.vehicleTypeName));
                if (filtered.length === 0) {
                  return <p className="text-center text-text-secondary py-4">Немає техніки цього типу</p>;
                }
                return (
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border-card text-text-secondary">
                        <th className="text-left px-3 py-2 font-medium">Тип</th>
                        <th className="text-left px-3 py-2 font-medium">Марка</th>
                        <th className="text-left px-3 py-2 font-medium">Модель</th>
                        <th className="text-left px-3 py-2 font-medium">Р/Н</th>
                        <th className="text-left px-3 py-2 font-medium">Колір</th>
                        <th className="text-left px-3 py-2 font-medium">Рік</th>
                        <th className="text-left px-3 py-2 font-medium">Закріплений</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((v) => (
                        <tr key={v.id} className="border-b border-border-card last:border-0">
                          <td className="px-3 py-2 text-text-secondary">{v.vehicleTypeName}</td>
                          <td className="px-3 py-2 text-text-primary">{v.brand}</td>
                          <td className="px-3 py-2 text-text-primary">{v.model}</td>
                          <td className="px-3 py-2 text-text-primary font-mono">{v.registrationNumber}</td>
                          <td className="px-3 py-2 text-text-secondary">{v.color || '—'}</td>
                          <td className="px-3 py-2 text-text-secondary">{v.year || '—'}</td>
                          <td className="px-3 py-2 text-text-secondary">
                            {v.assignedInspectors.length > 0
                              ? v.assignedInspectors.map(ai => ai.fullName).join(', ')
                              : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                );
              })()}
            </div>
          ) : null}
        </Modal>

        {/* Inspector Detail Modal */}
        <Modal isOpen={showInspectorDetail} onClose={() => { setShowInspectorDetail(false); setInspectorDetail(null); setInspectorActivities([]); }} title={inspectorDetail ? `${inspectorDetail.lastName} ${inspectorDetail.firstName} ${inspectorDetail.patronymic}` : ''}>
          {inspectorDetail && (
            <div className="space-y-5">
              {/* General Info */}
              <div>
                <h4 className="text-sm font-semibold text-text-primary mb-2">Загальна інформація</h4>
                <div className="bg-bg-primary border border-border-card rounded-lg p-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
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
                    <span className="text-text-secondary">Дата призначення: </span>
                    <span className="text-text-primary">{inspectorDetail.appointmentDate ? new Date(inspectorDetail.appointmentDate).toLocaleDateString('uk-UA') : '—'}</span>
                  </div>
                  <div>
                    <span className="text-text-secondary">Статус: </span>
                    {inspectorDetail.isVacant
                      ? <span className="text-accent-yellow">Вакантна</span>
                      : <span className="text-accent-green">Зайнята</span>
                    }
                  </div>
                </div>
              </div>

              {/* Driver Licenses */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-semibold text-text-primary">Водійське посвідчення</h4>
                  {canEdit && (
                    <button onClick={() => setShowAddLicense(!showAddLicense)} className="text-xs text-accent-green hover:underline">
                      {showAddLicense ? 'Скасувати' : '+ Додати'}
                    </button>
                  )}
                </div>
                {inspectorDetail.driverLicenses.length === 0 && !showAddLicense && (
                  <p className="text-xs text-text-secondary">Немає категорій</p>
                )}
                {inspectorDetail.driverLicenses.length > 0 && (
                  <div className="space-y-1">
                    {inspectorDetail.driverLicenses.map(dl => (
                      <div key={dl.id} className="flex items-center justify-between bg-bg-primary border border-border-card rounded-lg px-3 py-2 text-sm">
                        <div>
                          <span className="font-medium text-text-primary mr-2">Кат. {dl.category}</span>
                          <span className="text-text-secondary text-xs">
                            {new Date(dl.obtainedDate).toLocaleDateString('uk-UA')}
                          </span>
                          {dl.status && <span className="text-text-secondary text-xs ml-2">({dl.status})</span>}
                        </div>
                        {canEdit && (
                          <button onClick={() => handleRemoveLicense(dl.id)} className="text-accent-red hover:underline text-xs">Видалити</button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                {showAddLicense && (
                  <form onSubmit={handleAddLicense} className="mt-2 bg-bg-primary border border-border-card rounded-lg p-3 space-y-3">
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
                    <button type="submit" className="w-full py-1.5 bg-accent-green text-bg-primary text-sm font-semibold rounded-lg hover:bg-accent-green/90 transition-colors">
                      Додати категорію
                    </button>
                  </form>
                )}
              </div>

              {/* Assigned Vehicles */}
              <div>
                <h4 className="text-sm font-semibold text-text-primary mb-2">Закріплена техніка</h4>
                {inspectorDetail.vehicles.length === 0 && (
                  <p className="text-xs text-text-secondary">Немає закріпленої техніки</p>
                )}
                {inspectorDetail.vehicles.length > 0 && (
                  <div className="space-y-1">
                    {inspectorDetail.vehicles.map(v => (
                      <div key={v.id} className="flex items-center justify-between bg-bg-primary border border-border-card rounded-lg px-3 py-2 text-sm">
                        <span className="text-text-primary">{v.brand} {v.model} ({v.registrationNumber})</span>
                        {canEdit && (
                          <button onClick={() => handleUnassignVehicle(v.vehicleId)} className="text-accent-red hover:underline text-xs">Відкріпити</button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                {canEdit && (
                  <div className="mt-2 flex items-center gap-2">
                    <select value={assignVehicleId} onChange={(e) => setAssignVehicleId(e.target.value ? Number(e.target.value) : '')} className={inputClass + ' text-sm'}>
                      <option value="">Обрати техніку...</option>
                      {getAvailableVehicles().map(v => (
                        <option key={v.id} value={v.id}>{v.brand} {v.model} ({v.registrationNumber})</option>
                      ))}
                    </select>
                    <button onClick={handleAssignVehicle} disabled={assignVehicleId === ''} className="px-3 py-2 bg-accent-green text-bg-primary text-sm font-semibold rounded-lg hover:bg-accent-green/90 transition-colors disabled:opacity-50 whitespace-nowrap">
                      Закріпити
                    </button>
                  </div>
                )}
              </div>

              {/* Activity Results */}
              <div>
                <h4 className="text-sm font-semibold text-text-primary mb-2">Звіти діяльності ({inspectorActivities.length})</h4>
                {inspectorActivities.length === 0 ? (
                  <p className="text-xs text-text-secondary">Немає звітів</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border-card text-text-secondary">
                          <th className="text-left px-3 py-2 font-medium text-xs">Період</th>
                          <th className="text-right px-3 py-2 font-medium text-xs">Отримано</th>
                          <th className="text-right px-3 py-2 font-medium text-xs">Перевірено</th>
                          <th className="text-right px-3 py-2 font-medium text-xs">Реалізовано</th>
                          <th className="text-right px-3 py-2 font-medium text-xs">Затримань</th>
                          <th className="text-right px-3 py-2 font-medium text-xs">Дата</th>
                        </tr>
                      </thead>
                      <tbody>
                        {inspectorActivities.map(act => (
                          <tr key={act.id} className="border-b border-border-card last:border-0">
                            <td className="px-3 py-2 text-text-primary whitespace-nowrap">
                              {new Date(act.periodStart).toLocaleDateString('uk-UA')} – {new Date(act.periodEnd).toLocaleDateString('uk-UA')}
                            </td>
                            <td className="px-3 py-2 text-text-primary text-right">{act.receivedInfoCount}</td>
                            <td className="px-3 py-2 text-text-primary text-right">{act.verifiedInfoCount}</td>
                            <td className="px-3 py-2 text-text-primary text-right">{act.realizedInfoCount}</td>
                            <td className="px-3 py-2 text-text-primary text-right">{act.totalDetentions}</td>
                            <td className="px-3 py-2 text-text-secondary text-right whitespace-nowrap">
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
          )}
        </Modal>
        <ConfirmDialog {...confirmProps} />
      </main>
    </PageWrapper>
  );
}
