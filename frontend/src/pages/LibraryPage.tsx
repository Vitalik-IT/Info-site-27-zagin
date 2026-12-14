import { useState, useEffect, useCallback, useRef } from 'react';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Pagination from '../components/common/Pagination';
import { useAuthStore } from '../store/authStore';
import { useToastStore } from '../store/toastStore';
import { formatFileTypeBadge, formatDate } from '../utils/formatting';
import { documentsApi, documentCategoriesApi } from '../api/documents';
import type { DocumentListItem, DocumentCategoryItem } from '../api/documents';

export default function LibraryPage() {
  const { user } = useAuthStore();
  const canEdit = user?.role === 'Admin' || user?.role === 'Chief';
  const isAdmin = user?.role === 'Admin';
  const addToast = useToastStore((s) => s.addToast);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [documents, setDocuments] = useState<DocumentListItem[]>([]);
  const [categories, setCategories] = useState<DocumentCategoryItem[]>([]);
  const [activeCategoryId, setActiveCategoryId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const pageSize = 20;

  // Upload modal
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadCategoryId, setUploadCategoryId] = useState<number | null>(null);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  // Edit modal
  const [editOpen, setEditOpen] = useState(false);
  const [editDoc, setEditDoc] = useState<DocumentListItem | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategoryId, setEditCategoryId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  // Delete confirm
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteDoc, setDeleteDoc] = useState<DocumentListItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Dropdown for "Накази"
  const [nakazyOpen, setNakazyOpen] = useState(false);
  const nakazyRef = useRef<HTMLDivElement>(null);
  const nakazyIds = [7, 8, 9]; // IDs категорій: АДПСУ, ЗхРУ, 27 ПРИКЗ

  // Preview
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewTitle, setPreviewTitle] = useState('');
  const [previewing, setPreviewing] = useState(false);

  const fetchCategories = useCallback(async () => {
    try {
      const data = await documentCategoriesApi.getAll();
      setCategories(data);
      if (data.length > 0 && uploadCategoryId === null) {
        setUploadCategoryId(data[0].id);
      }
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося завантажити категорії');
    }
  }, []);

  const fetchDocuments = useCallback(async (page = currentPage) => {
    setLoading(true);
    try {
      const data = await documentsApi.getAllPaginated({
        categoryId: activeCategoryId ?? undefined,
        page,
        pageSize,
      });
      setDocuments(data.items);
      setTotalCount(data.totalCount);
      setTotalPages(data.totalPages);
      setCurrentPage(data.page);
      setFetchError(null);
    } catch (err: any) {
      const msg = err?.userMessage || 'Не вдалося завантажити документи';
      setFetchError(msg);
      addToast('error', msg);
    } finally {
      setLoading(false);
    }
  }, [activeCategoryId, currentPage]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  // Close nakazy dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (nakazyRef.current && !nakazyRef.current.contains(e.target as Node)) {
        setNakazyOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const totalDocCount = categories.reduce((sum, c) => sum + c.documentCount, 0);

  // Upload handler
  const handleUpload = async () => {
    if (!uploadTitle.trim() || !uploadCategoryId || !uploadFile) return;
    if (uploadFile.size > 50 * 1024 * 1024) {
      addToast('error', 'Файл занадто великий (макс. 50 МБ)');
      return;
    }
    setUploading(true);
    try {
      await documentsApi.upload(uploadTitle.trim(), uploadCategoryId, uploadFile);
      setUploadOpen(false);
      setUploadTitle('');
      setUploadFile(null);
      addToast('success', 'Документ завантажено');
      await Promise.all([fetchDocuments(), fetchCategories()]);
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося завантажити документ');
    } finally {
      setUploading(false);
    }
  };

  // Edit handler
  const openEdit = (doc: DocumentListItem) => {
    setEditDoc(doc);
    setEditTitle(doc.title);
    setEditCategoryId(doc.categoryId);
    setEditOpen(true);
  };

  const handleEdit = async () => {
    if (!editDoc || !editTitle.trim() || !editCategoryId) return;
    setSaving(true);
    try {
      await documentsApi.update(editDoc.id, { title: editTitle.trim(), categoryId: editCategoryId });
      setEditOpen(false);
      setEditDoc(null);
      addToast('success', 'Документ оновлено');
      await Promise.all([fetchDocuments(), fetchCategories()]);
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося оновити документ');
    } finally {
      setSaving(false);
    }
  };

  // Delete handler
  const openDelete = (doc: DocumentListItem) => {
    setDeleteDoc(doc);
    setDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteDoc) return;
    setDeleting(true);
    try {
      await documentsApi.delete(deleteDoc.id);
      setDeleteOpen(false);
      setDeleteDoc(null);
      addToast('success', 'Документ видалено');
      await Promise.all([fetchDocuments(), fetchCategories()]);
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося видалити документ');
    } finally {
      setDeleting(false);
    }
  };

  // Download handler
  const handleDownload = async (doc: DocumentListItem) => {
    try {
      await documentsApi.download(doc.id, doc.title, doc.fileType);
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося завантажити файл');
    }
  };

  // Preview handler
  const handlePreview = async (doc: DocumentListItem) => {
    setPreviewing(true);
    setPreviewTitle(doc.title);
    try {
      const url = await documentsApi.preview(doc.id);
      setPreviewUrl(url);
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося відкрити документ для перегляду');
    } finally {
      setPreviewing(false);
    }
  };

  const closePreview = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setPreviewTitle('');
  };

  return (
    <>
    <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Page header */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-text-primary mb-2">
            Бібліотека
          </h2>
          <p className="text-text-secondary">Керівні документи та нормативна база</p>
        </div>

        {/* Category filter + upload button */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <button
            onClick={() => { setActiveCategoryId(null); setCurrentPage(1); }}
            className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              activeCategoryId === null
                ? 'bg-accent-green text-bg-primary'
                : 'bg-bg-card border border-border-card text-text-secondary hover:text-text-primary'
            }`}
          >
            Всі ({totalDocCount})
          </button>
          {/* Dropdown for Накази categories */}
          {(() => {
            const nakazyCategories = categories.filter((c) => nakazyIds.includes(c.id));
            const zakonyCategory = categories.find((c) => c.id === 10);
            const insheCategory = categories.find((c) => c.id === 6);
            const nakazyDocCount = nakazyCategories.reduce((sum, c) => sum + c.documentCount, 0);
            const isNakazyActive = activeCategoryId !== null && nakazyIds.includes(activeCategoryId);
            const activeNakazyCat = nakazyCategories.find((c) => c.id === activeCategoryId);

            return (
              <>
                {zakonyCategory && (
                  <button
                    onClick={() => { setActiveCategoryId(zakonyCategory.id); setCurrentPage(1); }}
                    className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      activeCategoryId === zakonyCategory.id
                        ? 'bg-accent-green text-bg-primary'
                        : 'bg-bg-card border border-border-card text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    {zakonyCategory.name} ({zakonyCategory.documentCount})
                  </button>
                )}
                {nakazyCategories.length > 0 && (
                  <div className="relative" ref={nakazyRef}>
                    <button
                      onClick={() => setNakazyOpen(!nakazyOpen)}
                      className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                        isNakazyActive
                          ? 'bg-accent-green text-bg-primary'
                          : 'bg-bg-card border border-border-card text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      {activeNakazyCat ? activeNakazyCat.name : 'Накази та розпорядження'} ({nakazyDocCount})
                      <svg className={`w-4 h-4 transition-transform ${nakazyOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    {nakazyOpen && (
                      <div className="absolute top-full left-0 mt-1 w-72 bg-bg-card border border-border-card rounded-lg shadow-xl z-50 overflow-hidden">
                        {nakazyCategories.map((cat) => (
                          <button
                            key={cat.id}
                            onClick={() => { setActiveCategoryId(cat.id); setCurrentPage(1); setNakazyOpen(false); }}
                            className={`w-full text-left px-4 py-3 text-sm transition-colors ${
                              activeCategoryId === cat.id
                                ? 'bg-accent-green/10 text-accent-green font-medium'
                                : 'text-text-secondary hover:bg-bg-primary hover:text-text-primary'
                            }`}
                          >
                            {cat.name} ({cat.documentCount})
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                {insheCategory && (
                  <button
                    onClick={() => { setActiveCategoryId(insheCategory.id); setCurrentPage(1); }}
                    className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      activeCategoryId === insheCategory.id
                        ? 'bg-accent-green text-bg-primary'
                        : 'bg-bg-card border border-border-card text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    {insheCategory.name} ({insheCategory.documentCount})
                  </button>
                )}
              </>
            );
          })()}

          {canEdit && (
            <button
              onClick={() => {
                setUploadTitle('');
                setUploadFile(null);
                if (categories.length > 0) setUploadCategoryId(categories[0].id);
                setUploadOpen(true);
              }}
              className="ml-auto px-4 py-2.5 bg-accent-green text-bg-primary rounded-lg text-sm font-medium hover:bg-accent-green/90 transition-colors"
            >
              + Завантажити документ
            </button>
          )}
        </div>

        {/* Document list */}
        {loading ? (
          <div className="bg-bg-card border border-border-card rounded-xl p-8">
            <LoadingSpinner size="lg" text="Завантаження..." />
          </div>
        ) : fetchError ? (
          <div className="bg-bg-card border border-border-card rounded-xl p-8 text-center">
            <p className="text-accent-red mb-4">{fetchError}</p>
            <button onClick={() => fetchDocuments()} className="px-4 py-2 bg-accent-green text-bg-primary rounded-lg text-sm font-semibold hover:bg-accent-green/90 transition-colors">
              Спробувати знову
            </button>
          </div>
        ) : documents.length === 0 ? (
          <div className="bg-bg-card border border-border-card rounded-xl p-8 text-center text-text-secondary">
            {activeCategoryId ? 'Немає документів у цій категорії' : 'Немає документів'}
          </div>
        ) : (
          <div className="bg-bg-card border border-border-card rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-border-card">
              <h3 className="text-lg font-semibold text-text-primary">
                Документи ({totalCount})
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border-card text-text-secondary">
                    <th className="text-left px-5 py-3 font-medium">Назва</th>
                    <th className="text-left px-5 py-3 font-medium">Категорія</th>
                    <th className="text-left px-5 py-3 font-medium">Тип файлу</th>
                    <th className="text-left px-5 py-3 font-medium">Завантажено</th>
                    <th className="text-left px-5 py-3 font-medium">Автор</th>
                    <th className="text-right px-5 py-3 font-medium">Дії</th>
                  </tr>
                </thead>
                <tbody>
                  {documents.map((doc) => (
                    <tr key={doc.id} className="border-b border-border-card last:border-0 hover:bg-bg-primary/50">
                      <td className="px-5 py-3 text-text-primary font-medium max-w-xs truncate">
                        {doc.title}
                      </td>
                      <td className="px-5 py-3 text-text-secondary">{doc.categoryName}</td>
                      <td className="px-5 py-3">
                        <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${formatFileTypeBadge(doc.fileType)}`}>
                          {doc.fileType.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-text-secondary">{formatDate(doc.uploadedAt)}</td>
                      <td className="px-5 py-3 text-text-secondary">{doc.uploadedByLogin}</td>
                      <td className="px-5 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handlePreview(doc)}
                            className="px-3 py-1.5 bg-bg-primary border border-blue-500 text-blue-500 rounded-lg text-xs font-medium hover:bg-blue-500 hover:text-white transition-colors"
                          >
                            Відкрити
                          </button>
                          <button
                            onClick={() => handleDownload(doc)}
                            className="px-3 py-1.5 bg-bg-primary border border-accent-green text-accent-green rounded-lg text-xs font-medium hover:bg-accent-green hover:text-bg-primary transition-colors"
                          >
                            Завантажити
                          </button>
                          {canEdit && (
                            <button
                              onClick={() => openEdit(doc)}
                              className="px-3 py-1.5 bg-bg-primary border border-accent-yellow text-accent-yellow rounded-lg text-xs font-medium hover:bg-accent-yellow hover:text-bg-primary transition-colors"
                            >
                              Редагувати
                            </button>
                          )}
                          {isAdmin && (
                            <button
                              onClick={() => openDelete(doc)}
                              className="px-3 py-1.5 bg-bg-primary border border-accent-red text-accent-red rounded-lg text-xs font-medium hover:bg-accent-red hover:text-bg-primary transition-colors"
                            >
                              Видалити
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            totalCount={totalCount}
            pageSize={pageSize}
            onPageChange={(p) => { setCurrentPage(p); fetchDocuments(p); }}
          />
          </div>
        )}
    </main>

      {/* Upload Modal */}
      <Modal isOpen={uploadOpen} onClose={() => setUploadOpen(false)} title="Завантажити документ">
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-text-secondary mb-1">Назва документа</label>
            <input
              type="text"
              value={uploadTitle}
              onChange={(e) => setUploadTitle(e.target.value)}
              placeholder="Введіть назву..."
              className="w-full px-4 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary text-sm focus:border-accent-green focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-text-secondary mb-1">Категорія</label>
            <select
              value={uploadCategoryId ?? ''}
              onChange={(e) => setUploadCategoryId(Number(e.target.value))}
              className="w-full px-4 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary text-sm focus:border-accent-green focus:outline-none"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm text-text-secondary mb-1">Файл</label>
            <input
              type="file"
              accept=".pdf,.docx,.doc,.xlsx,.xls"
              onChange={(e) => setUploadFile(e.target.files?.[0] ?? null)}
              className="w-full text-sm text-text-secondary file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border file:border-border-card file:text-sm file:font-medium file:bg-bg-primary file:text-text-primary hover:file:bg-bg-card"
            />
          </div>
          <button
            onClick={handleUpload}
            disabled={uploading || !uploadTitle.trim() || !uploadCategoryId || !uploadFile}
            className="w-full px-4 py-2.5 bg-accent-green text-bg-primary rounded-lg text-sm font-medium hover:bg-accent-green/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {uploading ? 'Завантаження...' : 'Завантажити'}
          </button>
        </div>
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={editOpen} onClose={() => setEditOpen(false)} title="Редагувати документ">
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-text-secondary mb-1">Назва документа</label>
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full px-4 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary text-sm focus:border-accent-green focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-text-secondary mb-1">Категорія</label>
            <select
              value={editCategoryId ?? ''}
              onChange={(e) => setEditCategoryId(Number(e.target.value))}
              className="w-full px-4 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary text-sm focus:border-accent-green focus:outline-none"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
          <button
            onClick={handleEdit}
            disabled={saving || !editTitle.trim() || !editCategoryId}
            className="w-full px-4 py-2.5 bg-accent-green text-bg-primary rounded-lg text-sm font-medium hover:bg-accent-green/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Збереження...' : 'Зберегти'}
          </button>
        </div>
      </Modal>

      {/* Preview Modal */}
      {(previewUrl || previewing) && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70" onClick={closePreview}>
          <div
            className="relative w-[95vw] h-[90vh] bg-bg-card rounded-xl overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-border-card">
              <h3 className="text-text-primary font-semibold truncate">{previewTitle}</h3>
              <button
                onClick={closePreview}
                className="p-1.5 text-text-secondary hover:text-text-primary transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="flex-1">
              {previewing ? (
                <div className="flex items-center justify-center h-full">
                  <LoadingSpinner size="lg" text="Завантаження документа..." />
                </div>
              ) : previewUrl ? (
                <iframe src={previewUrl} className="w-full h-full border-0" title={previewTitle} />
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      <Modal isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} title="Видалити документ">
        <div className="space-y-4">
          <p className="text-text-secondary text-sm">
            Ви впевнені, що хочете видалити документ <span className="text-text-primary font-medium">"{deleteDoc?.title}"</span>? Цю дію неможливо скасувати.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => setDeleteOpen(false)}
              className="flex-1 px-4 py-2.5 bg-bg-primary border border-border-card text-text-secondary rounded-lg text-sm font-medium hover:text-text-primary transition-colors"
            >
              Скасувати
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="flex-1 px-4 py-2.5 bg-accent-red text-white rounded-lg text-sm font-medium hover:bg-accent-red/90 transition-colors disabled:opacity-50"
            >
              {deleting ? 'Видалення...' : 'Видалити'}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
