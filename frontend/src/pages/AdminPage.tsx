import { useState, useEffect, useCallback, Fragment } from 'react';
import Header from '../components/layout/Header';
import PageWrapper from '../components/layout/PageWrapper';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useConfirm } from '../hooks/useConfirm';
import { useToastStore } from '../store/toastStore';
import { formatTimestamp } from '../utils/formatting';
import { adminApi } from '../api/admin';
import type { UserItem, RoleItem, AuditLogItem, PageBackgroundItem, AdminSubdivisionItem, AdminInspectorItem } from '../api/admin';
import { subdivisionsApi } from '../api/subdivisions';
import type { SubdivisionListItem } from '../api/subdivisions';
import { staffingApi } from '../api/staffing';
import type { StaffingItem } from '../api/staffing';

type Tab = 'users' | 'audit' | 'backgrounds' | 'subdivisions';

const PAGE_NAME_OPTIONS = [
  { value: 'home', label: 'Головна (home)' },
  { value: 'reports', label: 'Звіти (reports)' },
  { value: 'personal', label: 'Особовий склад (personal)' },
  { value: 'library', label: 'Бібліотека (library)' },
  { value: 'admin', label: 'Адмін-панель (admin)' },
];

export default function AdminPage() {
  const addToast = useToastStore((s) => s.addToast);
  const { confirm, confirmProps } = useConfirm();
  const [activeTab, setActiveTab] = useState<Tab>('users');
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // --- Shared reference data ---
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [, setSubdivisions] = useState<SubdivisionListItem[]>([]);
  const [allSubdivisions, setAllSubdivisions] = useState<AdminSubdivisionItem[]>([]);

  // --- Users tab ---
  const [users, setUsers] = useState<UserItem[]>([]);
  const [showAddUser, setShowAddUser] = useState(false);
  const [showEditUser, setShowEditUser] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [editingUser, setEditingUser] = useState<UserItem | null>(null);

  // Inspectors for user linking
  const [inspectors, setInspectors] = useState<AdminInspectorItem[]>([]);

  // Add user form
  const [newLogin, setNewLogin] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRoleId, setNewRoleId] = useState<number>(0);
  const [newSubdivisionId, setNewSubdivisionId] = useState<number | null>(null);
  const [newInspectorId, setNewInspectorId] = useState<number | null>(null);

  // Edit user form
  const [editLogin, setEditLogin] = useState('');
  const [editRoleId, setEditRoleId] = useState<number>(0);
  const [editSubdivisionId, setEditSubdivisionId] = useState<number | null>(null);
  const [editInspectorId, setEditInspectorId] = useState<number | null>(null);

  // Reset password form
  const [resetPwdValue, setResetPwdValue] = useState('');

  // --- Audit Log tab ---
  const [auditLog, setAuditLog] = useState<AuditLogItem[]>([]);

  // --- Page Backgrounds tab ---
  const [backgrounds, setBackgrounds] = useState<PageBackgroundItem[]>([]);
  const [showUploadBg, setShowUploadBg] = useState(false);
  const [uploadPageName, setUploadPageName] = useState('home');
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  // --- Subdivisions tab ---
  const [adminSubdivisions, setAdminSubdivisions] = useState<AdminSubdivisionItem[]>([]);
  const [showAddSub, setShowAddSub] = useState(false);
  const [showEditSub, setShowEditSub] = useState(false);
  const [editingSub, setEditingSub] = useState<AdminSubdivisionItem | null>(null);
  const [subName, setSubName] = useState('');
  const [subType, setSubType] = useState('А');
  const [subSortOrder, setSubSortOrder] = useState(1);
  const [subParentId, setSubParentId] = useState<number | null>(null);

  // --- Staffing modal ---
  const [showStaffingModal, setShowStaffingModal] = useState(false);
  const [staffingSubName, setStaffingSubName] = useState('');
  const [staffingEdits, setStaffingEdits] = useState<StaffingItem[]>([]);

  // Load reference data once
  useEffect(() => {
    adminApi.getRoles().then(setRoles).catch(() => addToast('error', 'Не вдалося завантажити ролі'));
    subdivisionsApi.getAll().then(setSubdivisions).catch(() => addToast('error', 'Не вдалося завантажити підрозділи'));
    adminApi.getSubdivisions().then(setAllSubdivisions).catch(() => addToast('error', 'Не вдалося завантажити підрозділи'));
    adminApi.getInspectors().then(setInspectors).catch(() => addToast('error', 'Не вдалося завантажити інспекторів'));
  }, []);

  // Set default role when roles load
  useEffect(() => {
    if (roles.length > 0 && newRoleId === 0) {
      setNewRoleId(roles[0].id);
    }
  }, [roles]);

  const fetchTabData = useCallback(async () => {
    setLoading(true);
    try {
      if (activeTab === 'users') {
        const data = await adminApi.getUsers();
        setUsers(data);
      } else if (activeTab === 'audit') {
        const data = await adminApi.getAuditLog({ pageSize: 100 });
        setAuditLog(data.items);
      } else if (activeTab === 'backgrounds') {
        const data = await adminApi.getBackgrounds();
        setBackgrounds(data);
      } else if (activeTab === 'subdivisions') {
        const data = await adminApi.getSubdivisions();
        setAdminSubdivisions(data);
      }
      setFetchError(null);
    } catch (err: any) {
      const msg = err?.userMessage || 'Не вдалося завантажити дані вкладки';
      setFetchError(msg);
      addToast('error', msg);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchTabData();
  }, [fetchTabData]);

  // --- User actions ---
  const handleAddUser = async () => {
    if (newLogin.trim().length < 3) {
      addToast('error', 'Логін повинен містити мінімум 3 символи');
      return;
    }
    if (newPassword.length < 6) {
      addToast('error', 'Пароль повинен містити мінімум 6 символів');
      return;
    }
    try {
      await adminApi.createUser({
        login: newLogin,
        password: newPassword,
        roleId: newRoleId,
        subdivisionId: newSubdivisionId,
        inspectorId: newInspectorId,
      });
      setShowAddUser(false);
      setNewLogin('');
      setNewPassword('');
      setNewRoleId(roles.length > 0 ? roles[0].id : 0);
      setNewSubdivisionId(null);
      setNewInspectorId(null);
      adminApi.getInspectors().then(setInspectors).catch(() => {});
      addToast('success', 'Користувача створено');
      fetchTabData();
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося створити користувача');
    }
  };

  const openEditUser = (user: UserItem) => {
    setEditingUser(user);
    setEditLogin(user.login);
    setEditRoleId(user.roleId);
    setEditSubdivisionId(user.subdivisionId);
    setEditInspectorId(user.inspectorId);
    setShowEditUser(true);
  };

  const handleEditUser = async () => {
    if (!editingUser) return;
    try {
      await adminApi.updateUser(editingUser.id, {
        login: editLogin,
        roleId: editRoleId,
        subdivisionId: editSubdivisionId,
        inspectorId: editInspectorId,
      });
      setShowEditUser(false);
      setEditingUser(null);
      adminApi.getInspectors().then(setInspectors).catch(() => {});
      addToast('success', 'Користувача оновлено');
      fetchTabData();
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося оновити користувача');
    }
  };

  const openResetPassword = (user: UserItem) => {
    setEditingUser(user);
    setResetPwdValue('');
    setShowResetPassword(true);
  };

  const handleResetPassword = async () => {
    if (!editingUser) return;
    try {
      await adminApi.resetPassword(editingUser.id, resetPwdValue);
      setShowResetPassword(false);
      setEditingUser(null);
      setResetPwdValue('');
      addToast('success', 'Пароль скинуто');
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося скинути пароль');
    }
  };

  const handleToggleUser = async (user: UserItem) => {
    try {
      await adminApi.toggleUser(user.id);
      fetchTabData();
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося змінити статус користувача');
    }
  };

  // --- Background actions ---
  const handleUploadBackground = async () => {
    if (!uploadFile) return;
    try {
      await adminApi.uploadBackground(uploadPageName, uploadFile);
      setShowUploadBg(false);
      setUploadFile(null);
      setUploadPageName('home');
      addToast('success', 'Фон завантажено');
      fetchTabData();
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося завантажити фон');
    }
  };

  const handleToggleBackground = async (bg: PageBackgroundItem) => {
    try {
      await adminApi.toggleBackground(bg.id);
      fetchTabData();
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося змінити статус фону');
    }
  };

  const handleDeleteBackground = async (bg: PageBackgroundItem) => {
    const ok = await confirm('Видалити фон?', `Видалити фон "${bg.pageName}" (${bg.imagePath})?`, 'danger');
    if (!ok) return;
    try {
      await adminApi.deleteBackground(bg.id);
      addToast('success', 'Фон видалено');
      fetchTabData();
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося видалити фон');
    }
  };

  // --- Subdivision actions ---
  const vpsList = adminSubdivisions.filter(s => s.parentId === null);

  const openAddVps = () => {
    setSubName('');
    setSubType('А');
    setSubSortOrder(vpsList.length + 1);
    setSubParentId(null);
    setEditingSub(null);
    setShowAddSub(true);
  };

  const openAddVips = () => {
    setSubName('');
    setSubType('');
    setSubSortOrder(1);
    setSubParentId(vpsList.length > 0 ? vpsList[0].id : null);
    setEditingSub(null);
    setShowAddSub(true);
  };

  const openEditSub = (sub: AdminSubdivisionItem) => {
    setEditingSub(sub);
    setSubName(sub.name);
    setSubType(sub.type);
    setSubSortOrder(sub.sortOrder);
    setSubParentId(sub.parentId);
    setShowEditSub(true);
  };

  const handleAddSub = async () => {
    try {
      await adminApi.createSubdivision({
        name: subName,
        type: subType,
        sortOrder: subSortOrder,
        parentId: subParentId,
      });
      setShowAddSub(false);
      fetchTabData();
      // Also refresh shared subdivisions reference
      subdivisionsApi.getAll().then(setSubdivisions).catch(() => {});
      adminApi.getSubdivisions().then(setAllSubdivisions).catch(() => {});
      addToast('success', 'Підрозділ створено');
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося створити підрозділ');
    }
  };

  const handleEditSub = async () => {
    if (!editingSub) return;
    try {
      await adminApi.updateSubdivision(editingSub.id, {
        name: subName,
        type: subType,
        sortOrder: subSortOrder,
        parentId: subParentId,
      });
      setShowEditSub(false);
      setEditingSub(null);
      fetchTabData();
      subdivisionsApi.getAll().then(setSubdivisions).catch(() => {});
      adminApi.getSubdivisions().then(setAllSubdivisions).catch(() => {});
      addToast('success', 'Підрозділ оновлено');
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося оновити підрозділ');
    }
  };

  const handleDeleteSub = async (sub: AdminSubdivisionItem) => {
    if (sub.inspectorCount > 0) {
      addToast('error', `Неможливо видалити "${sub.name}": має ${sub.inspectorCount} інспектор(ів). Спочатку перемістіть або видаліть інспекторів.`);
      return;
    }
    if (sub.childrenCount > 0) {
      addToast('error', `Неможливо видалити "${sub.name}": має ${sub.childrenCount} дочірніх підрозділів. Спочатку видаліть їх.`);
      return;
    }
    const ok = await confirm('Видалити підрозділ?', `Видалити підрозділ "${sub.name}"?`, 'danger');
    if (!ok) return;
    try {
      await adminApi.deleteSubdivision(sub.id);
      addToast('success', 'Підрозділ видалено');
      fetchTabData();
      subdivisionsApi.getAll().then(setSubdivisions).catch(() => {});
      adminApi.getSubdivisions().then(setAllSubdivisions).catch(() => {});
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося видалити підрозділ');
    }
  };

  // --- Staffing actions ---
  const openStaffing = async (sub: AdminSubdivisionItem) => {
    try {
      const data = await staffingApi.getBySubdivision(sub.id);
      setStaffingEdits(data);
      setStaffingSubName(sub.name);
      setShowStaffingModal(true);
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося завантажити укомплектованість');
    }
  };

  const handleStaffingSave = async () => {
    try {
      await Promise.all(staffingEdits.map(st => staffingApi.update(st.id, { authorized: st.authorized, actual: st.actual })));
      setShowStaffingModal(false);
      addToast('success', 'Укомплектованість збережено');
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося зберегти укомплектованість');
    }
  };

  const tabs: { key: Tab; label: string }[] = [
    { key: 'users', label: 'Користувачі' },
    { key: 'audit', label: 'Журнал дій' },
    { key: 'backgrounds', label: 'Фони сторінок' },
    { key: 'subdivisions', label: 'Підрозділи' },
  ];

  const inputClass =
    'w-full px-3 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary text-sm focus:border-accent-green focus:outline-none';
  const labelClass = 'block text-sm text-text-secondary mb-1';
  const btnPrimary =
    'px-4 py-2.5 bg-accent-green text-bg-primary rounded-lg text-sm font-medium hover:brightness-110 transition-colors';
  const btnSecondary =
    'px-4 py-2.5 bg-bg-card border border-border-card text-text-secondary rounded-lg text-sm font-medium hover:text-text-primary transition-colors';

  return (
    <PageWrapper pageName="admin">
      <Header />
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Page header */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-text-primary mb-2">
            <span className="text-6xl font-bold text-text-secondary/10 mr-3">05</span>
            Адмін-панель
          </h2>
          <p className="text-text-secondary">Управління системою</p>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? 'bg-accent-green text-bg-primary'
                  : 'bg-bg-card border border-border-card text-text-secondary hover:text-text-primary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {loading ? (
          <div className="bg-bg-card border border-border-card rounded-xl p-8">
            <LoadingSpinner size="lg" text="Завантаження..." />
          </div>
        ) : fetchError ? (
          <div className="bg-bg-card border border-border-card rounded-xl p-8 text-center">
            <p className="text-accent-red mb-4">{fetchError}</p>
            <button onClick={fetchTabData} className="px-4 py-2 bg-accent-green text-bg-primary rounded-lg text-sm font-semibold hover:bg-accent-green/90 transition-colors">
              Спробувати знову
            </button>
          </div>
        ) : (
          <>
            {/* ===== USERS TAB ===== */}
            {activeTab === 'users' && (
              <div>
                <div className="mb-4">
                  <button onClick={() => setShowAddUser(true)} className={btnPrimary}>
                    + Додати користувача
                  </button>
                </div>

                <div className="bg-bg-card border border-border-card rounded-xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border-card text-text-secondary">
                          <th className="text-left px-5 py-3 font-medium">ID</th>
                          <th className="text-left px-5 py-3 font-medium">Логін</th>
                          <th className="text-left px-5 py-3 font-medium">Роль</th>
                          <th className="text-left px-5 py-3 font-medium">Підрозділ</th>
                          <th className="text-left px-5 py-3 font-medium">Статус</th>
                          <th className="text-left px-5 py-3 font-medium">Дії</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="p-8 text-center text-text-secondary">
                              Немає користувачів
                            </td>
                          </tr>
                        ) : (
                          users.map((user) => (
                            <tr
                              key={user.id}
                              className="border-b border-border-card last:border-0 hover:bg-bg-primary/50"
                            >
                              <td className="px-5 py-3 text-text-secondary">{user.id}</td>
                              <td className="px-5 py-3 text-text-primary font-medium">{user.login}</td>
                              <td className="px-5 py-3 text-text-primary">{user.roleName}</td>
                              <td className="px-5 py-3 text-text-secondary">
                                {user.subdivisionName ?? '---'}
                              </td>
                              <td className="px-5 py-3">
                                <span
                                  className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                    user.isActive
                                      ? 'bg-accent-green/20 text-accent-green'
                                      : 'bg-accent-red/20 text-accent-red'
                                  }`}
                                >
                                  {user.isActive ? 'Активний' : 'Неактивний'}
                                </span>
                              </td>
                              <td className="px-5 py-3">
                                <div className="flex flex-wrap gap-2">
                                  <button
                                    onClick={() => openEditUser(user)}
                                    className="text-xs text-accent-green hover:underline"
                                  >
                                    Редагувати
                                  </button>
                                  <button
                                    onClick={() => openResetPassword(user)}
                                    className="text-xs text-accent-yellow hover:underline"
                                  >
                                    Скинути пароль
                                  </button>
                                  <button
                                    onClick={() => handleToggleUser(user)}
                                    className={`text-xs hover:underline ${
                                      user.isActive ? 'text-accent-red' : 'text-accent-green'
                                    }`}
                                  >
                                    {user.isActive ? 'Деактивувати' : 'Активувати'}
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ===== AUDIT LOG TAB ===== */}
            {activeTab === 'audit' && (
              <div className="bg-bg-card border border-border-card rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border-card text-text-secondary">
                        <th className="text-left px-5 py-3 font-medium">Час</th>
                        <th className="text-left px-5 py-3 font-medium">Користувач</th>
                        <th className="text-left px-5 py-3 font-medium">Дія</th>
                        <th className="text-left px-5 py-3 font-medium">Тип сутності</th>
                        <th className="text-left px-5 py-3 font-medium">ID сутності</th>
                        <th className="text-left px-5 py-3 font-medium">Деталі</th>
                      </tr>
                    </thead>
                    <tbody>
                      {auditLog.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-8 text-center text-text-secondary">
                            Немає записів
                          </td>
                        </tr>
                      ) : (
                        auditLog.map((entry) => (
                          <tr
                            key={entry.id}
                            className="border-b border-border-card last:border-0 hover:bg-bg-primary/50"
                          >
                            <td className="px-5 py-3 text-text-secondary whitespace-nowrap">
                              {formatTimestamp(entry.timestamp)}
                            </td>
                            <td className="px-5 py-3 text-text-primary font-medium">
                              {entry.userLogin}
                            </td>
                            <td className="px-5 py-3 text-text-primary">{entry.action}</td>
                            <td className="px-5 py-3 text-text-secondary">{entry.entityType}</td>
                            <td className="px-5 py-3 text-text-secondary">
                              {entry.entityId ?? '---'}
                            </td>
                            <td className="px-5 py-3 text-text-secondary text-xs max-w-xs truncate">
                              {entry.details ?? '---'}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ===== PAGE BACKGROUNDS TAB ===== */}
            {activeTab === 'backgrounds' && (
              <div>
                <div className="mb-4">
                  <button onClick={() => setShowUploadBg(true)} className={btnPrimary}>
                    + Завантажити фон
                  </button>
                </div>

                <div className="bg-bg-card border border-border-card rounded-xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border-card text-text-secondary">
                          <th className="text-left px-5 py-3 font-medium">Сторінка</th>
                          <th className="text-left px-5 py-3 font-medium">Шлях до зображення</th>
                          <th className="text-left px-5 py-3 font-medium">Статус</th>
                          <th className="text-left px-5 py-3 font-medium">Дії</th>
                        </tr>
                      </thead>
                      <tbody>
                        {backgrounds.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="p-8 text-center text-text-secondary">
                              Немає завантажених фонів
                            </td>
                          </tr>
                        ) : (
                          backgrounds.map((bg) => (
                            <tr
                              key={bg.id}
                              className="border-b border-border-card last:border-0 hover:bg-bg-primary/50"
                            >
                              <td className="px-5 py-3 text-text-primary font-medium">
                                {bg.pageName}
                              </td>
                              <td className="px-5 py-3 text-text-secondary text-xs font-mono">
                                {bg.imagePath}
                              </td>
                              <td className="px-5 py-3">
                                <span
                                  className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                    bg.isActive
                                      ? 'bg-accent-green/20 text-accent-green'
                                      : 'bg-accent-red/20 text-accent-red'
                                  }`}
                                >
                                  {bg.isActive ? 'Активний' : 'Неактивний'}
                                </span>
                              </td>
                              <td className="px-5 py-3">
                                <div className="flex flex-wrap gap-2">
                                  <button
                                    onClick={() => handleToggleBackground(bg)}
                                    className={`text-xs hover:underline ${
                                      bg.isActive ? 'text-accent-yellow' : 'text-accent-green'
                                    }`}
                                  >
                                    {bg.isActive ? 'Деактивувати' : 'Активувати'}
                                  </button>
                                  <button
                                    onClick={() => handleDeleteBackground(bg)}
                                    className="text-xs text-accent-red hover:underline"
                                  >
                                    Видалити
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ===== SUBDIVISIONS TAB ===== */}
            {activeTab === 'subdivisions' && (
              <div>
                <div className="mb-4 flex flex-wrap gap-2">
                  <button onClick={openAddVps} className={btnPrimary}>
                    + Додати ВПС
                  </button>
                  <button onClick={openAddVips} className={btnSecondary}>
                    + Додати ВІПС
                  </button>
                </div>

                <div className="bg-bg-card border border-border-card rounded-xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border-card text-text-secondary">
                          <th className="text-left px-5 py-3 font-medium">Назва</th>
                          <th className="text-left px-5 py-3 font-medium">Тип</th>
                          <th className="text-left px-5 py-3 font-medium">Рівень</th>
                          <th className="text-left px-5 py-3 font-medium">Батьківський</th>
                          <th className="text-left px-5 py-3 font-medium">Інспекторів</th>
                          <th className="text-left px-5 py-3 font-medium">Дії</th>
                        </tr>
                      </thead>
                      <tbody>
                        {vpsList.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="p-8 text-center text-text-secondary">
                              Немає підрозділів
                            </td>
                          </tr>
                        ) : (
                          vpsList.map((vps) => {
                            const children = adminSubdivisions.filter(s => s.parentId === vps.id);
                            return (
                              <Fragment key={vps.id}>
                                <tr className="border-b border-border-card bg-bg-primary/30">
                                  <td className="px-5 py-3 text-text-primary font-semibold">{vps.name}</td>
                                  <td className="px-5 py-3">
                                    <span className="px-2 py-0.5 text-xs rounded bg-accent-green/20 text-accent-green">
                                      Тип {vps.type}
                                    </span>
                                  </td>
                                  <td className="px-5 py-3 text-text-secondary">ВПС</td>
                                  <td className="px-5 py-3 text-text-secondary">---</td>
                                  <td className="px-5 py-3 text-text-secondary">{vps.inspectorCount}</td>
                                  <td className="px-5 py-3">
                                    <div className="flex flex-wrap gap-2">
                                      <button
                                        onClick={() => openEditSub(vps)}
                                        className="text-xs text-accent-green hover:underline"
                                      >
                                        Редагувати
                                      </button>
                                      <button
                                        onClick={() => handleDeleteSub(vps)}
                                        className="text-xs text-accent-red hover:underline"
                                      >
                                        Видалити
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                                {children.map((child) => (
                                  <tr key={child.id} className="border-b border-border-card last:border-0 hover:bg-bg-primary/50">
                                    <td className="px-5 py-3 text-text-primary pl-10">{child.name}</td>
                                    <td className="px-5 py-3 text-text-secondary">---</td>
                                    <td className="px-5 py-3 text-text-secondary">ВІПС</td>
                                    <td className="px-5 py-3 text-text-secondary">{child.parentName}</td>
                                    <td className="px-5 py-3 text-text-secondary">{child.inspectorCount}</td>
                                    <td className="px-5 py-3">
                                      <div className="flex flex-wrap gap-2">
                                        <button
                                          onClick={() => openStaffing(child)}
                                          className="text-xs text-accent-yellow hover:underline"
                                        >
                                          Укомплектованість
                                        </button>
                                        <button
                                          onClick={() => openEditSub(child)}
                                          className="text-xs text-accent-green hover:underline"
                                        >
                                          Редагувати
                                        </button>
                                        <button
                                          onClick={() => handleDeleteSub(child)}
                                          className="text-xs text-accent-red hover:underline"
                                        >
                                          Видалити
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                              </Fragment>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* ===== ADD USER MODAL ===== */}
        <Modal isOpen={showAddUser} onClose={() => setShowAddUser(false)} title="Додати користувача">
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Логін</label>
              <input
                type="text"
                value={newLogin}
                onChange={(e) => setNewLogin(e.target.value)}
                className={inputClass}
                placeholder="Введіть логін"
              />
            </div>
            <div>
              <label className={labelClass}>Пароль</label>
              <input
                type="text"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={inputClass}
                placeholder="Введіть пароль"
              />
            </div>
            <div>
              <label className={labelClass}>Роль</label>
              <select
                value={newRoleId}
                onChange={(e) => setNewRoleId(Number(e.target.value))}
                className={inputClass}
              >
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Підрозділ</label>
              <select
                value={newSubdivisionId ?? ''}
                onChange={(e) =>
                  setNewSubdivisionId(e.target.value === '' ? null : Number(e.target.value))
                }
                className={inputClass}
              >
                <option value="">Не вказано</option>
                {allSubdivisions.filter(s => s.parentId === null).map((vps) => {
                  const children = allSubdivisions.filter(s => s.parentId === vps.id);
                  return (
                    <Fragment key={vps.id}>
                      <option value={vps.id} style={{ fontWeight: 'bold' }}>
                        {vps.name}
                      </option>
                      {children.map((child) => (
                        <option key={child.id} value={child.id}>
                          {'— ' + child.name}
                        </option>
                      ))}
                    </Fragment>
                  );
                })}
              </select>
            </div>
            <div>
              <label className={labelClass}>Інспектор</label>
              <select
                value={newInspectorId ?? ''}
                onChange={(e) =>
                  setNewInspectorId(e.target.value === '' ? null : Number(e.target.value))
                }
                className={inputClass}
              >
                <option value="">Не прив'язаний</option>
                {inspectors.filter(i => i.userId === null).map((insp) => (
                  <option key={insp.id} value={insp.id}>
                    {insp.fullName} — {insp.positionTitle} ({insp.subdivisionName})
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button onClick={() => setShowAddUser(false)} className={btnSecondary}>
                Скасувати
              </button>
              <button
                onClick={handleAddUser}
                disabled={!newLogin || !newPassword}
                className={`${btnPrimary} disabled:opacity-50`}
              >
                Створити
              </button>
            </div>
          </div>
        </Modal>

        {/* ===== EDIT USER MODAL ===== */}
        <Modal
          isOpen={showEditUser}
          onClose={() => {
            setShowEditUser(false);
            setEditingUser(null);
          }}
          title="Редагувати користувача"
        >
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Логін</label>
              <input
                type="text"
                value={editLogin}
                onChange={(e) => setEditLogin(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Роль</label>
              <select
                value={editRoleId}
                onChange={(e) => setEditRoleId(Number(e.target.value))}
                className={inputClass}
              >
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Підрозділ</label>
              <select
                value={editSubdivisionId ?? ''}
                onChange={(e) =>
                  setEditSubdivisionId(e.target.value === '' ? null : Number(e.target.value))
                }
                className={inputClass}
              >
                <option value="">Не вказано</option>
                {allSubdivisions.filter(s => s.parentId === null).map((vps) => {
                  const children = allSubdivisions.filter(s => s.parentId === vps.id);
                  return (
                    <Fragment key={vps.id}>
                      <option value={vps.id} style={{ fontWeight: 'bold' }}>
                        {vps.name}
                      </option>
                      {children.map((child) => (
                        <option key={child.id} value={child.id}>
                          {'— ' + child.name}
                        </option>
                      ))}
                    </Fragment>
                  );
                })}
              </select>
            </div>
            <div>
              <label className={labelClass}>Інспектор</label>
              <select
                value={editInspectorId ?? ''}
                onChange={(e) =>
                  setEditInspectorId(e.target.value === '' ? null : Number(e.target.value))
                }
                className={inputClass}
              >
                <option value="">Не прив'язаний</option>
                {inspectors.filter(i => i.userId === null || i.id === editInspectorId).map((insp) => (
                  <option key={insp.id} value={insp.id}>
                    {insp.fullName} — {insp.positionTitle} ({insp.subdivisionName})
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => {
                  setShowEditUser(false);
                  setEditingUser(null);
                }}
                className={btnSecondary}
              >
                Скасувати
              </button>
              <button
                onClick={handleEditUser}
                disabled={!editLogin}
                className={`${btnPrimary} disabled:opacity-50`}
              >
                Зберегти
              </button>
            </div>
          </div>
        </Modal>

        {/* ===== RESET PASSWORD MODAL ===== */}
        <Modal
          isOpen={showResetPassword}
          onClose={() => {
            setShowResetPassword(false);
            setEditingUser(null);
          }}
          title={`Скинути пароль: ${editingUser?.login ?? ''}`}
        >
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Новий пароль</label>
              <input
                type="text"
                value={resetPwdValue}
                onChange={(e) => setResetPwdValue(e.target.value)}
                className={inputClass}
                placeholder="Введіть новий пароль"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => {
                  setShowResetPassword(false);
                  setEditingUser(null);
                }}
                className={btnSecondary}
              >
                Скасувати
              </button>
              <button
                onClick={handleResetPassword}
                disabled={!resetPwdValue}
                className={`${btnPrimary} disabled:opacity-50`}
              >
                Скинути
              </button>
            </div>
          </div>
        </Modal>

        {/* ===== UPLOAD BACKGROUND MODAL ===== */}
        <Modal
          isOpen={showUploadBg}
          onClose={() => {
            setShowUploadBg(false);
            setUploadFile(null);
          }}
          title="Завантажити фон сторінки"
        >
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Сторінка</label>
              <select
                value={uploadPageName}
                onChange={(e) => setUploadPageName(e.target.value)}
                className={inputClass}
              >
                {PAGE_NAME_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Зображення</label>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                onChange={(e) => setUploadFile(e.target.files?.[0] ?? null)}
                className="w-full text-sm text-text-secondary file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border file:border-border-card file:bg-bg-primary file:text-text-primary file:text-sm file:font-medium file:cursor-pointer hover:file:border-accent-green"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => {
                  setShowUploadBg(false);
                  setUploadFile(null);
                }}
                className={btnSecondary}
              >
                Скасувати
              </button>
              <button
                onClick={handleUploadBackground}
                disabled={!uploadFile}
                className={`${btnPrimary} disabled:opacity-50`}
              >
                Завантажити
              </button>
            </div>
          </div>
        </Modal>

        {/* ===== ADD SUBDIVISION MODAL ===== */}
        <Modal
          isOpen={showAddSub}
          onClose={() => setShowAddSub(false)}
          title={subParentId ? 'Додати ВІПС' : 'Додати ВПС'}
        >
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Назва</label>
              <input
                type="text"
                value={subName}
                onChange={(e) => setSubName(e.target.value)}
                className={inputClass}
                placeholder={subParentId ? 'ВІПС "Назва"' : 'ВПС "Назва"'}
              />
            </div>
            {!subParentId && (
              <div>
                <label className={labelClass}>Тип</label>
                <select
                  value={subType}
                  onChange={(e) => setSubType(e.target.value)}
                  className={inputClass}
                >
                  <option value="А">А</option>
                  <option value="Б">Б</option>
                </select>
              </div>
            )}
            {subParentId !== null && (
              <div>
                <label className={labelClass}>Батьківський ВПС</label>
                <select
                  value={subParentId ?? ''}
                  onChange={(e) => setSubParentId(e.target.value === '' ? null : Number(e.target.value))}
                  className={inputClass}
                >
                  {vpsList.map((vps) => (
                    <option key={vps.id} value={vps.id}>
                      {vps.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className={labelClass}>Порядок сортування</label>
              <input
                type="number"
                value={subSortOrder}
                onChange={(e) => setSubSortOrder(Number(e.target.value))}
                className={inputClass}
                min={1}
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button onClick={() => setShowAddSub(false)} className={btnSecondary}>
                Скасувати
              </button>
              <button
                onClick={handleAddSub}
                disabled={!subName}
                className={`${btnPrimary} disabled:opacity-50`}
              >
                Створити
              </button>
            </div>
          </div>
        </Modal>

        {/* ===== EDIT SUBDIVISION MODAL ===== */}
        <Modal
          isOpen={showEditSub}
          onClose={() => {
            setShowEditSub(false);
            setEditingSub(null);
          }}
          title="Редагувати підрозділ"
        >
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Назва</label>
              <input
                type="text"
                value={subName}
                onChange={(e) => setSubName(e.target.value)}
                className={inputClass}
              />
            </div>
            {editingSub?.parentId === null && (
              <div>
                <label className={labelClass}>Тип</label>
                <select
                  value={subType}
                  onChange={(e) => setSubType(e.target.value)}
                  className={inputClass}
                >
                  <option value="А">А</option>
                  <option value="Б">Б</option>
                </select>
              </div>
            )}
            {editingSub?.parentId !== null && (
              <div>
                <label className={labelClass}>Батьківський ВПС</label>
                <select
                  value={subParentId ?? ''}
                  onChange={(e) => setSubParentId(e.target.value === '' ? null : Number(e.target.value))}
                  className={inputClass}
                >
                  {vpsList.map((vps) => (
                    <option key={vps.id} value={vps.id}>
                      {vps.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className={labelClass}>Порядок сортування</label>
              <input
                type="number"
                value={subSortOrder}
                onChange={(e) => setSubSortOrder(Number(e.target.value))}
                className={inputClass}
                min={1}
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => {
                  setShowEditSub(false);
                  setEditingSub(null);
                }}
                className={btnSecondary}
              >
                Скасувати
              </button>
              <button
                onClick={handleEditSub}
                disabled={!subName}
                className={`${btnPrimary} disabled:opacity-50`}
              >
                Зберегти
              </button>
            </div>
          </div>
        </Modal>

        {/* ===== STAFFING MODAL ===== */}
        <Modal
          isOpen={showStaffingModal}
          onClose={() => setShowStaffingModal(false)}
          title={`Укомплектованість: ${staffingSubName}`}
        >
          <div className="space-y-4">
            {staffingEdits.map((st, idx) => (
              <div key={st.id} className="bg-bg-primary border border-border-card rounded-lg p-3">
                <div className="text-sm font-medium text-text-primary mb-2">{st.resourceType}</div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>За штатом</label>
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
                    <label className={labelClass}>Фактично</label>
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
            <div className="flex justify-end gap-3 pt-2">
              <button onClick={() => setShowStaffingModal(false)} className={btnSecondary}>
                Скасувати
              </button>
              <button onClick={handleStaffingSave} className={btnPrimary}>
                Зберегти
              </button>
            </div>
          </div>
        </Modal>

        <ConfirmDialog {...confirmProps} />
      </main>
    </PageWrapper>
  );
}
