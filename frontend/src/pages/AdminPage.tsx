import { useState, useEffect, useCallback } from 'react';
import Header from '../components/layout/Header';
import PageWrapper from '../components/layout/PageWrapper';
import Modal from '../components/common/Modal';
import { adminApi } from '../api/admin';
import type { UserItem, RoleItem, AuditLogItem, PageBackgroundItem } from '../api/admin';
import { subdivisionsApi } from '../api/subdivisions';
import type { SubdivisionListItem } from '../api/subdivisions';

type Tab = 'users' | 'audit' | 'backgrounds';

const PAGE_NAME_OPTIONS = [
  { value: 'home', label: 'Головна (home)' },
  { value: 'reports', label: 'Звіти (reports)' },
  { value: 'personal', label: 'Особовий склад (personal)' },
  { value: 'library', label: 'Бібліотека (library)' },
  { value: 'admin', label: 'Адмін-панель (admin)' },
];

function formatTimestamp(ts: string): string {
  const d = new Date(ts);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<Tab>('users');
  const [loading, setLoading] = useState(false);

  // --- Shared reference data ---
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [subdivisions, setSubdivisions] = useState<SubdivisionListItem[]>([]);

  // --- Users tab ---
  const [users, setUsers] = useState<UserItem[]>([]);
  const [showAddUser, setShowAddUser] = useState(false);
  const [showEditUser, setShowEditUser] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [editingUser, setEditingUser] = useState<UserItem | null>(null);

  // Add user form
  const [newLogin, setNewLogin] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRoleId, setNewRoleId] = useState<number>(0);
  const [newSubdivisionId, setNewSubdivisionId] = useState<number | null>(null);

  // Edit user form
  const [editLogin, setEditLogin] = useState('');
  const [editRoleId, setEditRoleId] = useState<number>(0);
  const [editSubdivisionId, setEditSubdivisionId] = useState<number | null>(null);

  // Reset password form
  const [resetPwdValue, setResetPwdValue] = useState('');

  // --- Audit Log tab ---
  const [auditLog, setAuditLog] = useState<AuditLogItem[]>([]);

  // --- Page Backgrounds tab ---
  const [backgrounds, setBackgrounds] = useState<PageBackgroundItem[]>([]);
  const [showUploadBg, setShowUploadBg] = useState(false);
  const [uploadPageName, setUploadPageName] = useState('home');
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  // Load reference data once
  useEffect(() => {
    adminApi.getRoles().then(setRoles).catch((e) => console.error('Failed to fetch roles', e));
    subdivisionsApi.getAll().then(setSubdivisions).catch((e) => console.error('Failed to fetch subdivisions', e));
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
      }
    } catch (err) {
      console.error('Failed to fetch tab data', err);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchTabData();
  }, [fetchTabData]);

  // --- User actions ---
  const handleAddUser = async () => {
    try {
      await adminApi.createUser({
        login: newLogin,
        password: newPassword,
        roleId: newRoleId,
        subdivisionId: newSubdivisionId,
      });
      setShowAddUser(false);
      setNewLogin('');
      setNewPassword('');
      setNewRoleId(roles.length > 0 ? roles[0].id : 0);
      setNewSubdivisionId(null);
      fetchTabData();
    } catch (err) {
      console.error('Failed to create user', err);
    }
  };

  const openEditUser = (user: UserItem) => {
    setEditingUser(user);
    setEditLogin(user.login);
    setEditRoleId(user.roleId);
    setEditSubdivisionId(user.subdivisionId);
    setShowEditUser(true);
  };

  const handleEditUser = async () => {
    if (!editingUser) return;
    try {
      await adminApi.updateUser(editingUser.id, {
        login: editLogin,
        roleId: editRoleId,
        subdivisionId: editSubdivisionId,
      });
      setShowEditUser(false);
      setEditingUser(null);
      fetchTabData();
    } catch (err) {
      console.error('Failed to update user', err);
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
    } catch (err) {
      console.error('Failed to reset password', err);
    }
  };

  const handleToggleUser = async (user: UserItem) => {
    try {
      await adminApi.toggleUser(user.id);
      fetchTabData();
    } catch (err) {
      console.error('Failed to toggle user', err);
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
      fetchTabData();
    } catch (err) {
      console.error('Failed to upload background', err);
    }
  };

  const handleToggleBackground = async (bg: PageBackgroundItem) => {
    try {
      await adminApi.toggleBackground(bg.id);
      fetchTabData();
    } catch (err) {
      console.error('Failed to toggle background', err);
    }
  };

  const handleDeleteBackground = async (bg: PageBackgroundItem) => {
    if (!window.confirm(`Видалити фон "${bg.pageName}" (${bg.imagePath})?`)) return;
    try {
      await adminApi.deleteBackground(bg.id);
      fetchTabData();
    } catch (err) {
      console.error('Failed to delete background', err);
    }
  };

  const tabs: { key: Tab; label: string }[] = [
    { key: 'users', label: 'Користувачі' },
    { key: 'audit', label: 'Журнал дій' },
    { key: 'backgrounds', label: 'Фони сторінок' },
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
          <div className="bg-bg-card border border-border-card rounded-xl p-8 text-center text-text-secondary">
            Завантаження...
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
                {subdivisions.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.name}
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
                {subdivisions.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.name}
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
      </main>
    </PageWrapper>
  );
}
