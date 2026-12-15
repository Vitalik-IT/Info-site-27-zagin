import React, { useState, useEffect, useCallback } from 'react';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useToastStore } from '../store/toastStore';
import { reportsApi } from '../api/activityResults';
import { subdivisionsApi } from '../api/subdivisions';
import type { SubdivisionFlatItem } from '../api/subdivisions';

type PeriodType = 'weekly' | 'monthly' | 'quarterly' | 'yearly';

interface SubdivisionReportRow {
  subdivisionId: number;
  subdivisionName: string;
  receivedInfoCount: number;
  verifiedInfoCount: number;
  realizedInfoCount: number;
  totalDetentions: number;
  recordCount: number;
}

interface StaffingRow {
  id: number;
  name: string;
  type: string;
  inspectorCount: number;
  vacantCount: number;
  staffings: { resourceType: string; authorized: number; actual: number; percentage: number }[];
}

interface InspectorResultRow {
  inspectorId: number;
  subdivisionId: number;
  subdivisionName: string;
  fullName: string;
  position: string;
  rank: string;
  appointmentDate: string | null;
  driverLicenses: string;
  vehicles: string;
  receivedInfoCount: number;
  verifiedInfoCount: number;
  realizedInfoCount: number;
  totalDetentions: number;
}

interface ComparativeData {
  current: SubdivisionReportRow[];
  previous: SubdivisionReportRow[];
}

function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

/** Get the most recent Friday (or today if Friday) */
function getLastFriday(ref: Date): Date {
  const d = new Date(ref);
  const day = d.getDay(); // 0=Sun..6=Sat
  // days since last Friday: (day + 2) % 7
  const diff = (day + 2) % 7;
  d.setDate(d.getDate() - diff);
  return d;
}

function computePeriod(type: PeriodType): { from: string; to: string } {
  const now = new Date();
  if (type === 'weekly') {
    // Current weekly period: previous Friday to this Thursday
    const friday = getLastFriday(now);
    const thursday = new Date(friday);
    thursday.setDate(thursday.getDate() + 6);
    return { from: formatDate(friday), to: formatDate(thursday) };
  }
  if (type === 'monthly') {
    const from = new Date(now.getFullYear(), now.getMonth(), 1);
    const to = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return { from: formatDate(from), to: formatDate(to) };
  }
  if (type === 'quarterly') {
    const q = Math.floor(now.getMonth() / 3);
    const from = new Date(now.getFullYear(), q * 3, 1);
    const to = new Date(now.getFullYear(), q * 3 + 3, 0);
    return { from: formatDate(from), to: formatDate(to) };
  }
  // yearly — January 1 to December 31
  return { from: formatDate(new Date(now.getFullYear(), 0, 1)), to: formatDate(new Date(now.getFullYear(), 11, 31)) };
}

function CollapsibleSection({ title, defaultOpen = true, children }: { title: string; defaultOpen?: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="bg-bg-card border border-border-card rounded-xl mb-4 overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 border-b border-border-card hover:bg-bg-primary/30 transition-colors"
      >
        <h3 className="text-lg font-semibold text-text-primary">{title}</h3>
        <svg
          className={`w-5 h-5 text-text-secondary transition-transform ${open ? 'rotate-180' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && <div className="p-5">{children}</div>}
    </div>
  );
}

export default function ReportsPage() {
  const [periodType, setPeriodType] = useState<PeriodType>('weekly');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const addToast = useToastStore((s) => s.addToast);

  // Subdivision selector
  const [subdivisions, setSubdivisions] = useState<SubdivisionFlatItem[]>([]);
  const [selectedSubdivisionId, setSelectedSubdivisionId] = useState<number | null>(null);

  // Section data
  const [staffingData, setStaffingData] = useState<StaffingRow[]>([]);
  const [inspectorResults, setInspectorResults] = useState<InspectorResultRow[]>([]);
  const [subdivisionData, setSubdivisionData] = useState<SubdivisionReportRow[]>([]);
  const [comparativeData, setComparativeData] = useState<ComparativeData | null>(null);
  const [noteContent, setNoteContent] = useState('');
  const [noteSaving, setNoteSaving] = useState(false);
  const [noteLoaded, setNoteLoaded] = useState(false);

  // Initialize period
  useEffect(() => {
    const { from, to } = computePeriod('weekly');
    setDateFrom(from);
    setDateTo(to);
  }, []);

  // Load subdivisions once
  useEffect(() => {
    subdivisionsApi.getAllFlat().then(setSubdivisions).catch(() => addToast('error', 'Не вдалося завантажити підрозділи'));
  }, []);

  // Update dates when period type changes
  useEffect(() => {
    if (periodType) {
      const { from, to } = computePeriod(periodType);
      setDateFrom(from);
      setDateTo(to);
    }
  }, [periodType]);

  const fetchAllData = useCallback(async () => {
    if (!dateFrom || !dateTo) return;
    setLoading(true);
    try {
      const [staffing, inspectors, subdiv, comparative, note] = await Promise.all([
        reportsApi.staffingSummary(),
        reportsApi.inspectorResults(selectedSubdivisionId, dateFrom, dateTo),
        reportsApi.bySubdivision(dateFrom, dateTo),
        reportsApi.comparative(selectedSubdivisionId, dateFrom, dateTo),
        reportsApi.getReportNote(selectedSubdivisionId, dateFrom, dateTo),
      ]);
      setStaffingData(staffing);
      setInspectorResults(inspectors);
      setSubdivisionData(subdiv);
      setComparativeData(comparative);
      setNoteContent(note.content || '');
      setNoteLoaded(true);
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося завантажити дані звіту');
    } finally {
      setLoading(false);
    }
  }, [dateFrom, dateTo, selectedSubdivisionId]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const handleSaveNote = async () => {
    setNoteSaving(true);
    try {
      await reportsApi.saveReportNote({
        subdivisionId: selectedSubdivisionId,
        periodStart: dateFrom,
        periodEnd: dateTo,
        content: noteContent,
      });
      addToast('success', 'Нотатку збережено');
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося зберегти нотатку');
    } finally {
      setNoteSaving(false);
    }
  };

  const handleExportExcel = async () => {
    setExporting(true);
    try {
      await reportsApi.exportPrikzSummary(dateFrom, dateTo);
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося експортувати');
    } finally {
      setExporting(false);
    }
  };

  const handleExportWord = async () => {
    setExporting(true);
    try {
      await reportsApi.exportWordPrikzSummary(dateFrom, dateTo);
    } catch (err: any) {
      addToast('error', err?.userMessage || 'Не вдалося експортувати в Word');
    } finally {
      setExporting(false);
    }
  };

  // Build hierarchical order map matching the sidebar menu:
  // VPS1 (sortOrder), VIPS1a, VIPS1b, VPS2, VIPS2a, VIPS2b...
  const subdivisionOrderMap = (() => {
    const parents = subdivisions.filter((s) => !s.parentId).sort((a, b) => a.sortOrder - b.sortOrder);
    const childrenOf = (pid: number) => subdivisions.filter((s) => s.parentId === pid).sort((a, b) => a.sortOrder - b.sortOrder);
    const order = new Map<number, number>();
    let idx = 0;
    for (const p of parents) {
      order.set(p.id, idx++);
      for (const c of childrenOf(p.id)) {
        order.set(c.id, idx++);
      }
    }
    return order;
  })();

  // Resource type display order
  const resourceTypeOrder: Record<string, number> = { 'о/с': 0, 'Особовий склад': 0, 'ТЗСП': 1, 'МТ': 2, 'Мотоцикл': 2, 'Квад': 3, 'Квадроцикл': 3 };
  const sortStaffings = (items: StaffingRow[]) =>
    items.map((sub) => ({
      ...sub,
      staffings: [...sub.staffings].sort((a, b) => (resourceTypeOrder[a.resourceType] ?? 99) - (resourceTypeOrder[b.resourceType] ?? 99)),
    }));

  // Filter staffing data: only children (ВІПС), grouped by VPS parent
  const filteredStaffing = sortStaffings(
    selectedSubdivisionId
      ? staffingData.filter((s) => s.id === selectedSubdivisionId)
      : staffingData
          .filter((s) => s.staffings.length > 0) // skip VPS parents with no staffing
          .sort((a, b) => (subdivisionOrderMap.get(a.id) ?? 999) - (subdivisionOrderMap.get(b.id) ?? 999))
  );

  // Group staffing by VPS parent for display
  const staffingGroups: { parent: SubdivisionFlatItem; children: StaffingRow[] }[] = (() => {
    if (selectedSubdivisionId) return []; // not used when single subdivision selected
    const parents = subdivisions.filter((s) => !s.parentId).sort((a, b) => a.sortOrder - b.sortOrder);
    return parents.map((p) => ({
      parent: p,
      children: filteredStaffing.filter((s) => {
        const sub = subdivisions.find((sd) => sd.id === s.id);
        return sub?.parentId === p.id;
      }),
    })).filter((g) => g.children.length > 0);
  })();

  // Filter subdivision data, sorted like sidebar menu
  const filteredSubdivisionData = (selectedSubdivisionId
    ? subdivisionData.filter((s) => s.subdivisionId === selectedSubdivisionId)
    : [...subdivisionData].sort((a, b) => (subdivisionOrderMap.get(a.subdivisionId) ?? 999) - (subdivisionOrderMap.get(b.subdivisionId) ?? 999))
  );

  // Group inspectors by subdivision for display, sorted like the sidebar menu
  const inspectorsBySubdivision: [string, InspectorResultRow[]][] = (() => {
    const groups = new Map<number, { name: string; rows: InspectorResultRow[] }>();
    for (const row of inspectorResults) {
      let g = groups.get(row.subdivisionId);
      if (!g) { g = { name: row.subdivisionName, rows: [] }; groups.set(row.subdivisionId, g); }
      g.rows.push(row);
    }
    return [...groups.entries()]
      .sort(([idA], [idB]) => (subdivisionOrderMap.get(idA) ?? 999) - (subdivisionOrderMap.get(idB) ?? 999))
      .map(([, g]) => [g.name, g.rows] as [string, InspectorResultRow[]]);
  })();

  // Build comparative map
  const comparativeMap = new Map<number, { current: SubdivisionReportRow; previous?: SubdivisionReportRow }>();
  if (comparativeData) {
    for (const row of comparativeData.current) {
      comparativeMap.set(row.subdivisionId, { current: row });
    }
    for (const row of comparativeData.previous) {
      const existing = comparativeMap.get(row.subdivisionId);
      if (existing) {
        existing.previous = row;
      } else {
        comparativeMap.set(row.subdivisionId, { current: { ...row, receivedInfoCount: 0, verifiedInfoCount: 0, realizedInfoCount: 0, totalDetentions: 0, recordCount: 0 }, previous: row });
      }
    }
  }
  const comparativeRows = (selectedSubdivisionId
    ? [...comparativeMap.entries()].filter(([id]) => id === selectedSubdivisionId)
    : [...comparativeMap.entries()].sort(([idA], [idB]) => (subdivisionOrderMap.get(idA) ?? 999) - (subdivisionOrderMap.get(idB) ?? 999))
  );

  const periodButtons: { key: PeriodType; label: string }[] = [
    { key: 'weekly', label: 'Тижневий' },
    { key: 'monthly', label: 'Місячний' },
    { key: 'quarterly', label: 'Квартальний' },
    { key: 'yearly', label: 'Річний' },
  ];

  function renderDelta(current: number, previous: number) {
    const delta = current - previous;
    if (delta === 0) return <span className="text-text-secondary">0</span>;
    if (delta > 0) return <span className="text-green-500">+{delta}</span>;
    return <span className="text-red-500">{delta}</span>;
  }

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      {/* Page header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-text-primary mb-2">Звіти</h2>
        <p className="text-text-secondary">Комплексний звіт за підрозділами 27 ПРИКЗ</p>
      </div>

      {/* Controls bar */}
      <div className="bg-bg-card border border-border-card rounded-xl p-5 mb-6">
        <div className="flex flex-wrap items-center gap-4 mb-4">
          <span className="text-sm text-text-secondary font-medium">Період:</span>
          {periodButtons.map((btn) => (
            <button
              key={btn.key}
              onClick={() => setPeriodType(btn.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                periodType === btn.key
                  ? 'bg-accent-green text-bg-primary'
                  : 'bg-bg-primary border border-border-card text-text-secondary hover:text-text-primary'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-sm text-text-secondary">з</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => { setDateFrom(e.target.value); setPeriodType('yearly'); }}
              className="px-3 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary text-sm focus:border-accent-green focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm text-text-secondary">по</label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => { setDateTo(e.target.value); setPeriodType('yearly'); }}
              className="px-3 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary text-sm focus:border-accent-green focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2 ml-4">
            <label className="text-sm text-text-secondary">Підрозділ:</label>
            <select
              value={selectedSubdivisionId ?? ''}
              onChange={(e) => setSelectedSubdivisionId(e.target.value ? Number(e.target.value) : null)}
              className="px-4 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary text-sm focus:border-accent-green focus:outline-none min-w-[250px]"
            >
              <option value="">Всі підрозділи</option>
              {subdivisions.map((sub) => (
                <option key={sub.id} value={sub.id}>{sub.name}</option>
              ))}
            </select>
          </div>
          <div className="ml-auto flex gap-2">
            <button
              onClick={handleExportExcel}
              disabled={exporting}
              className="px-4 py-2.5 bg-bg-card border border-accent-green text-accent-green rounded-lg text-sm font-medium hover:bg-accent-green hover:text-bg-primary transition-colors disabled:opacity-50"
            >
              {exporting ? 'Експорт...' : 'Excel'}
            </button>
            <button
              onClick={handleExportWord}
              disabled={exporting}
              className="px-4 py-2.5 bg-bg-card border border-blue-500 text-blue-500 rounded-lg text-sm font-medium hover:bg-blue-500 hover:text-white transition-colors disabled:opacity-50"
            >
              {exporting ? 'Експорт...' : 'Word'}
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="bg-bg-card border border-border-card rounded-xl p-8">
          <LoadingSpinner size="lg" text="Завантаження..." />
        </div>
      ) : (
        <>
          {/* Section 1: Staffing */}
          <CollapsibleSection title="1. Фактична укомплектованість">
            {filteredStaffing.length === 0 ? (
              <p className="text-text-secondary text-center py-4">Немає даних</p>
            ) : (
              <div className="overflow-auto max-h-[70vh]">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 z-10 bg-bg-card">
                    <tr className="border-b border-border-card text-text-secondary">
                      <th className="text-left px-4 py-3 font-medium">Підрозділ</th>
                      <th className="text-left px-4 py-3 font-medium">Тип ресурсу</th>
                      <th className="text-right px-4 py-3 font-medium">Штат (Ш)</th>
                      <th className="text-right px-4 py-3 font-medium">Список (С)</th>
                      <th className="text-right px-4 py-3 font-medium">% укомплект.</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedSubdivisionId ? (
                      /* Single subdivision selected — show flat */
                      filteredStaffing.map((sub) =>
                        sub.staffings.map((st, idx) => (
                          <tr key={`${sub.id}-${idx}`} className="border-b border-border-card last:border-0 hover:bg-bg-primary/50">
                            {idx === 0 && (
                              <td className="px-4 py-3 text-text-primary font-medium" rowSpan={sub.staffings.length}>
                                {sub.name}
                              </td>
                            )}
                            <td className="px-4 py-3 text-text-primary">{st.resourceType}</td>
                            <td className="px-4 py-3 text-text-primary text-right">{st.authorized}</td>
                            <td className="px-4 py-3 text-text-primary text-right">{st.actual}</td>
                            <td className="px-4 py-3 text-right">
                              <span className={st.percentage >= 80 ? 'text-green-500' : st.percentage >= 50 ? 'text-yellow-500' : 'text-red-500'}>
                                {st.percentage.toFixed(1)}%
                              </span>
                            </td>
                          </tr>
                        ))
                      )
                    ) : (
                      /* All subdivisions — group by VPS parent */
                      <>
                        {staffingGroups.map((group) => (
                          <React.Fragment key={group.parent.id}>
                            <tr className="bg-bg-primary/50">
                              <td colSpan={5} className="px-4 py-2 text-text-primary font-semibold text-sm">
                                {group.parent.name}
                              </td>
                            </tr>
                            {group.children.map((sub) =>
                              sub.staffings.map((st, idx) => (
                                <tr key={`${sub.id}-${idx}`} className="border-b border-border-card last:border-0 hover:bg-bg-primary/50">
                                  {idx === 0 && (
                                    <td className="px-4 py-3 text-text-primary font-medium pl-8" rowSpan={sub.staffings.length}>
                                      {sub.name}
                                    </td>
                                  )}
                                  <td className="px-4 py-3 text-text-primary">{st.resourceType}</td>
                                  <td className="px-4 py-3 text-text-primary text-right">{st.authorized}</td>
                                  <td className="px-4 py-3 text-text-primary text-right">{st.actual}</td>
                                  <td className="px-4 py-3 text-right">
                                    <span className={st.percentage >= 80 ? 'text-green-500' : st.percentage >= 50 ? 'text-yellow-500' : 'text-red-500'}>
                                      {st.percentage.toFixed(1)}%
                                    </span>
                                  </td>
                                </tr>
                              ))
                            )}
                            {/* VPS subtotal */}
                            {(() => {
                              const allSt = group.children.flatMap((s) => s.staffings);
                              const types = [...new Set(allSt.map((s) => s.resourceType))];
                              return types.map((rt, ti) => {
                                const items = allSt.filter((s) => s.resourceType === rt);
                                const totalAuth = items.reduce((s, i) => s + i.authorized, 0);
                                const totalAct = items.reduce((s, i) => s + i.actual, 0);
                                const pct = totalAuth > 0 ? (totalAct / totalAuth) * 100 : 0;
                                return (
                                  <tr key={`sub-${group.parent.id}-${rt}`} className="border-t border-border-card bg-bg-primary/20 font-medium text-sm">
                                    {ti === 0 && (
                                      <td className="px-4 py-2 text-text-primary italic" rowSpan={types.length}>Всього {group.parent.name}</td>
                                    )}
                                    <td className="px-4 py-2 text-text-primary">{rt}</td>
                                    <td className="px-4 py-2 text-text-primary text-right">{totalAuth}</td>
                                    <td className="px-4 py-2 text-text-primary text-right">{totalAct}</td>
                                    <td className="px-4 py-2 text-right">
                                      <span className={pct >= 80 ? 'text-green-500' : pct >= 50 ? 'text-yellow-500' : 'text-red-500'}>
                                        {pct.toFixed(1)}%
                                      </span>
                                    </td>
                                  </tr>
                                );
                              });
                            })()}
                          </React.Fragment>
                        ))}
                        {/* Grand total */}
                        {filteredStaffing.length > 1 && (() => {
                          const allStaffings = filteredStaffing.flatMap((s) => s.staffings);
                          const types = [...new Set(allStaffings.map((s) => s.resourceType))];
                          return types.map((rt) => {
                            const items = allStaffings.filter((s) => s.resourceType === rt);
                            const totalAuth = items.reduce((s, i) => s + i.authorized, 0);
                            const totalAct = items.reduce((s, i) => s + i.actual, 0);
                            const pct = totalAuth > 0 ? (totalAct / totalAuth) * 100 : 0;
                            return (
                              <tr key={`total-${rt}`} className="border-t-2 border-border-card bg-bg-primary/30 font-semibold">
                                {rt === types[0] && (
                                  <td className="px-4 py-3 text-text-primary" rowSpan={types.length}>27 ПРИКЗ (всього)</td>
                                )}
                                <td className="px-4 py-3 text-text-primary">{rt}</td>
                                <td className="px-4 py-3 text-text-primary text-right">{totalAuth}</td>
                                <td className="px-4 py-3 text-text-primary text-right">{totalAct}</td>
                                <td className="px-4 py-3 text-right">
                                  <span className={pct >= 80 ? 'text-green-500' : pct >= 50 ? 'text-yellow-500' : 'text-red-500'}>
                                    {pct.toFixed(1)}%
                                  </span>
                                </td>
                              </tr>
                            );
                          });
                        })()}
                      </>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </CollapsibleSection>

          {/* Section 2: Inspector Results */}
          <CollapsibleSection title="2. Кількість інспекторів та їх персональні результати">
            {inspectorResults.length === 0 ? (
              <p className="text-text-secondary text-center py-4">Немає даних</p>
            ) : (
              <div className="overflow-auto max-h-[70vh]">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 z-10 bg-bg-card">
                    <tr className="border-b border-border-card text-text-secondary">
                      <th className="text-left px-3 py-3 font-medium">ПІБ</th>
                      <th className="text-left px-3 py-3 font-medium">Посада</th>
                      <th className="text-left px-3 py-3 font-medium">Звання</th>
                      <th className="text-left px-3 py-3 font-medium">Дата призн.</th>
                      <th className="text-left px-3 py-3 font-medium">Вод. посв.</th>
                      <th className="text-left px-3 py-3 font-medium">Техніка</th>
                      <th className="text-right px-3 py-3 font-medium">Отрим.</th>
                      <th className="text-right px-3 py-3 font-medium">Перев.</th>
                      <th className="text-right px-3 py-3 font-medium">Реаліз.</th>
                      <th className="text-right px-3 py-3 font-medium">Затрим.</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inspectorsBySubdivision.map(([subName, rows]) => (
                      <>
                        {!selectedSubdivisionId && (
                          <tr key={`header-${subName}`} className="bg-bg-primary/50">
                            <td colSpan={10} className="px-3 py-2 text-text-primary font-semibold text-sm">
                              {subName}
                            </td>
                          </tr>
                        )}
                        {rows.map((row) => (
                          <tr key={row.inspectorId} className="border-b border-border-card last:border-0 hover:bg-bg-primary/50">
                            <td className="px-3 py-2 text-text-primary font-medium whitespace-nowrap">{row.fullName}</td>
                            <td className="px-3 py-2 text-text-primary text-xs">{row.position}</td>
                            <td className="px-3 py-2 text-text-primary text-xs">{row.rank}</td>
                            <td className="px-3 py-2 text-text-secondary text-xs whitespace-nowrap">
                              {row.appointmentDate ? new Date(row.appointmentDate).toLocaleDateString('uk-UA') : '—'}
                            </td>
                            <td className="px-3 py-2 text-text-secondary text-xs">{row.driverLicenses || '—'}</td>
                            <td className="px-3 py-2 text-text-secondary text-xs max-w-[200px] truncate">{row.vehicles || '—'}</td>
                            <td className="px-3 py-2 text-text-primary text-right">{row.receivedInfoCount}</td>
                            <td className="px-3 py-2 text-text-primary text-right">{row.verifiedInfoCount}</td>
                            <td className="px-3 py-2 text-text-primary text-right">{row.realizedInfoCount}</td>
                            <td className="px-3 py-2 text-text-primary text-right">{row.totalDetentions}</td>
                          </tr>
                        ))}
                      </>
                    ))}
                    {/* Totals */}
                    <tr className="border-t-2 border-border-card bg-bg-primary/30 font-semibold">
                      <td colSpan={6} className="px-3 py-3 text-text-primary">Всього ({inspectorResults.length} інспекторів)</td>
                      <td className="px-3 py-3 text-text-primary text-right">{inspectorResults.reduce((s, r) => s + r.receivedInfoCount, 0)}</td>
                      <td className="px-3 py-3 text-text-primary text-right">{inspectorResults.reduce((s, r) => s + r.verifiedInfoCount, 0)}</td>
                      <td className="px-3 py-3 text-text-primary text-right">{inspectorResults.reduce((s, r) => s + r.realizedInfoCount, 0)}</td>
                      <td className="px-3 py-3 text-text-primary text-right">{inspectorResults.reduce((s, r) => s + r.totalDetentions, 0)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </CollapsibleSection>

          {/* Section 3: Info Summary */}
          <CollapsibleSection title="3. Кількість отриманих, перевірених і реалізованих інформацій">
            {filteredSubdivisionData.length === 0 ? (
              <p className="text-text-secondary text-center py-4">Немає даних за обраний період</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border-card text-text-secondary">
                      <th className="text-left px-5 py-3 font-medium">Підрозділ</th>
                      <th className="text-right px-5 py-3 font-medium">Отримано</th>
                      <th className="text-right px-5 py-3 font-medium">Перевірено</th>
                      <th className="text-right px-5 py-3 font-medium">Реалізовано</th>
                      <th className="text-right px-5 py-3 font-medium">Затримання</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSubdivisionData.map((row) => (
                      <tr key={row.subdivisionId} className="border-b border-border-card last:border-0 hover:bg-bg-primary/50">
                        <td className="px-5 py-3 text-text-primary font-medium">{row.subdivisionName}</td>
                        <td className="px-5 py-3 text-text-primary text-right">{row.receivedInfoCount}</td>
                        <td className="px-5 py-3 text-text-primary text-right">{row.verifiedInfoCount}</td>
                        <td className="px-5 py-3 text-text-primary text-right">{row.realizedInfoCount}</td>
                        <td className="px-5 py-3 text-text-primary text-right">{row.totalDetentions}</td>
                      </tr>
                    ))}
                    <tr className="border-t-2 border-border-card bg-bg-primary/30 font-semibold">
                      <td className="px-5 py-3 text-text-primary">Всього</td>
                      <td className="px-5 py-3 text-text-primary text-right">{filteredSubdivisionData.reduce((s, r) => s + r.receivedInfoCount, 0)}</td>
                      <td className="px-5 py-3 text-text-primary text-right">{filteredSubdivisionData.reduce((s, r) => s + r.verifiedInfoCount, 0)}</td>
                      <td className="px-5 py-3 text-text-primary text-right">{filteredSubdivisionData.reduce((s, r) => s + r.realizedInfoCount, 0)}</td>
                      <td className="px-5 py-3 text-text-primary text-right">{filteredSubdivisionData.reduce((s, r) => s + r.totalDetentions, 0)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </CollapsibleSection>

          {/* Section 4: Comparative Dynamics */}
          <CollapsibleSection title="4. Результати реалізації та порівняльна динаміка">
            {comparativeRows.length === 0 ? (
              <p className="text-text-secondary text-center py-4">Немає даних для порівняння</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border-card text-text-secondary">
                      <th className="text-left px-4 py-3 font-medium" rowSpan={2}>Підрозділ</th>
                      <th className="text-center px-4 py-2 font-medium" colSpan={4}>Поточний період</th>
                      <th className="text-center px-4 py-2 font-medium" colSpan={4}>Попередній період</th>
                      <th className="text-center px-4 py-2 font-medium" colSpan={4}>Динаміка (+/-)</th>
                    </tr>
                    <tr className="border-b border-border-card text-text-secondary">
                      <th className="text-right px-3 py-2 font-medium text-xs">Отрим.</th>
                      <th className="text-right px-3 py-2 font-medium text-xs">Перев.</th>
                      <th className="text-right px-3 py-2 font-medium text-xs">Реаліз.</th>
                      <th className="text-right px-3 py-2 font-medium text-xs">Затрим.</th>
                      <th className="text-right px-3 py-2 font-medium text-xs">Отрим.</th>
                      <th className="text-right px-3 py-2 font-medium text-xs">Перев.</th>
                      <th className="text-right px-3 py-2 font-medium text-xs">Реаліз.</th>
                      <th className="text-right px-3 py-2 font-medium text-xs">Затрим.</th>
                      <th className="text-right px-3 py-2 font-medium text-xs">Отрим.</th>
                      <th className="text-right px-3 py-2 font-medium text-xs">Перев.</th>
                      <th className="text-right px-3 py-2 font-medium text-xs">Реаліз.</th>
                      <th className="text-right px-3 py-2 font-medium text-xs">Затрим.</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparativeRows.map(([id, { current: cur, previous: prev }]) => (
                      <tr key={id} className="border-b border-border-card hover:bg-bg-primary/50">
                        <td className="px-4 py-3 text-text-primary font-medium">{cur.subdivisionName || prev?.subdivisionName}</td>
                        <td className="px-3 py-3 text-text-primary text-right">{cur.receivedInfoCount}</td>
                        <td className="px-3 py-3 text-text-primary text-right">{cur.verifiedInfoCount}</td>
                        <td className="px-3 py-3 text-text-primary text-right">{cur.realizedInfoCount}</td>
                        <td className="px-3 py-3 text-text-primary text-right">{cur.totalDetentions}</td>
                        <td className="px-3 py-3 text-text-secondary text-right">{prev?.receivedInfoCount ?? 0}</td>
                        <td className="px-3 py-3 text-text-secondary text-right">{prev?.verifiedInfoCount ?? 0}</td>
                        <td className="px-3 py-3 text-text-secondary text-right">{prev?.realizedInfoCount ?? 0}</td>
                        <td className="px-3 py-3 text-text-secondary text-right">{prev?.totalDetentions ?? 0}</td>
                        <td className="px-3 py-3 text-right">{renderDelta(cur.receivedInfoCount, prev?.receivedInfoCount ?? 0)}</td>
                        <td className="px-3 py-3 text-right">{renderDelta(cur.verifiedInfoCount, prev?.verifiedInfoCount ?? 0)}</td>
                        <td className="px-3 py-3 text-right">{renderDelta(cur.realizedInfoCount, prev?.realizedInfoCount ?? 0)}</td>
                        <td className="px-3 py-3 text-right">{renderDelta(cur.totalDetentions, prev?.totalDetentions ?? 0)}</td>
                      </tr>
                    ))}
                    {/* Totals */}
                    {comparativeRows.length > 1 && (() => {
                      const totCur = { r: 0, v: 0, rl: 0, d: 0 };
                      const totPrev = { r: 0, v: 0, rl: 0, d: 0 };
                      for (const [, { current: c, previous: p }] of comparativeRows) {
                        totCur.r += c.receivedInfoCount; totCur.v += c.verifiedInfoCount; totCur.rl += c.realizedInfoCount; totCur.d += c.totalDetentions;
                        totPrev.r += p?.receivedInfoCount ?? 0; totPrev.v += p?.verifiedInfoCount ?? 0; totPrev.rl += p?.realizedInfoCount ?? 0; totPrev.d += p?.totalDetentions ?? 0;
                      }
                      return (
                        <tr className="border-t-2 border-border-card bg-bg-primary/30 font-semibold">
                          <td className="px-4 py-3 text-text-primary">Всього</td>
                          <td className="px-3 py-3 text-text-primary text-right">{totCur.r}</td>
                          <td className="px-3 py-3 text-text-primary text-right">{totCur.v}</td>
                          <td className="px-3 py-3 text-text-primary text-right">{totCur.rl}</td>
                          <td className="px-3 py-3 text-text-primary text-right">{totCur.d}</td>
                          <td className="px-3 py-3 text-text-secondary text-right">{totPrev.r}</td>
                          <td className="px-3 py-3 text-text-secondary text-right">{totPrev.v}</td>
                          <td className="px-3 py-3 text-text-secondary text-right">{totPrev.rl}</td>
                          <td className="px-3 py-3 text-text-secondary text-right">{totPrev.d}</td>
                          <td className="px-3 py-3 text-right">{renderDelta(totCur.r, totPrev.r)}</td>
                          <td className="px-3 py-3 text-right">{renderDelta(totCur.v, totPrev.v)}</td>
                          <td className="px-3 py-3 text-right">{renderDelta(totCur.rl, totPrev.rl)}</td>
                          <td className="px-3 py-3 text-right">{renderDelta(totCur.d, totPrev.d)}</td>
                        </tr>
                      );
                    })()}
                  </tbody>
                </table>
              </div>
            )}
          </CollapsibleSection>

          {/* Section 5: Problem Notes */}
          <CollapsibleSection title="5. Проблемні питання, причини відсутності результатів та прийняті рішення">
            <div className="space-y-4">
              <textarea
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder="Введіть проблемні питання, причини та прийняті рішення..."
                rows={6}
                className="w-full px-4 py-3 bg-bg-primary border border-border-card rounded-lg text-text-primary text-sm focus:border-accent-green focus:outline-none resize-y"
              />
              <div className="flex items-center justify-between">
                <span className="text-xs text-text-secondary">
                  {noteLoaded && noteContent ? 'Нотатка завантажена' : 'Нотатка порожня'}
                </span>
                <button
                  onClick={handleSaveNote}
                  disabled={noteSaving}
                  className="px-6 py-2.5 bg-accent-green text-bg-primary rounded-lg text-sm font-semibold hover:bg-accent-green/90 transition-colors disabled:opacity-50"
                >
                  {noteSaving ? 'Збереження...' : 'Зберегти нотатку'}
                </button>
              </div>
            </div>
          </CollapsibleSection>
        </>
      )}
    </main>
  );
}
