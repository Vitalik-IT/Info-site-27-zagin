import { useState, useEffect, useCallback, Fragment } from 'react';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useToastStore } from '../store/toastStore';
import { reportsApi } from '../api/activityResults';

type PeriodType = 'weekly' | 'monthly' | 'quarterly' | 'yearly';

function getLastFriday(ref: Date): Date {
  const d = new Date(ref);
  const day = d.getDay();
  const diff = (day + 2) % 7;
  d.setDate(d.getDate() - diff);
  return d;
}

function computePeriod(type: PeriodType): { from: string; to: string } {
  const now = new Date();
  if (type === 'weekly') {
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
  return { from: formatDate(new Date(now.getFullYear(), 0, 1)), to: formatDate(new Date(now.getFullYear(), 11, 31)) };
}

function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

interface PrikzSummaryRow {
  subdivisionId: number;
  subdivisionName: string;
  parentId: number | null;
  staffNg: number;
  staffIps1: number;
  staffIps1Driver: number;
  staffTotal: number;
  actualNv: number;
  actualNg: number;
  actualIps1: number;
  actualIps1Driver: number;
  actualTotal: number;
  staffPercentage: number;
  trainedCount: number;
  driverLicenseA: number;
  driverLicenseBC: number;
  vehicleAutoAuthorized: number;
  vehicleMotoAuthorized: number;
  vehicleAutoActual: number;
  vehicleMotoActual: number;
  videoRecorders: number;
  tablets: number;
  serviceParticipation: number;
  taskExecution: number;
  receivedInfoCount: number;
  realizedInfoCount: number;
}

function sumField(rows: PrikzSummaryRow[], field: keyof PrikzSummaryRow): number {
  return rows.reduce((s, r) => s + (r[field] as number), 0);
}

export default function PrikzSummaryPage() {
  const [periodType, setPeriodType] = useState<PeriodType>('weekly');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [data, setData] = useState<PrikzSummaryRow[]>([]);
  const addToast = useToastStore((s) => s.addToast);

  useEffect(() => {
    if (periodType) {
      const { from, to } = computePeriod(periodType);
      setDateFrom(from);
      setDateTo(to);
    }
  }, [periodType]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const result = await reportsApi.prikzSummary(dateFrom, dateTo);
      if (!Array.isArray(result)) {
        throw new Error('Сервер повернув некоректні дані. Можливо, потрібно оновити бекенд.');
      }
      setData(result);
      setFetchError(null);
    } catch (err: any) {
      const msg = err?.userMessage || 'Не вдалося завантажити дані звіту';
      setFetchError(msg);
      addToast('error', msg);
    } finally {
      setLoading(false);
    }
  }, [dateFrom, dateTo]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleExport = async () => {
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

  // Group data: VPS parents (parentId == null) with their VIPS children (parentId != null)
  const groups: { parent: PrikzSummaryRow | null; children: PrikzSummaryRow[] }[] = [];
  const parentRows = data.filter((r) => r.parentId == null);
  const childMap = new Map<number, PrikzSummaryRow[]>();
  for (const r of data) {
    if (r.parentId != null) {
      const arr = childMap.get(r.parentId) || [];
      arr.push(r);
      childMap.set(r.parentId, arr);
    }
  }
  for (const p of parentRows) {
    groups.push({ parent: p, children: childMap.get(p.subdivisionId) || [] });
  }
  // Orphan rows (children without a parent in the data)
  const parentIds = new Set(parentRows.map((p) => p.subdivisionId));
  const orphans = data.filter((r) => r.parentId != null && !parentIds.has(r.parentId));
  if (orphans.length > 0) {
    groups.push({ parent: null, children: orphans });
  }

  const thBase = 'px-0.5 py-1 font-medium text-[10px] leading-tight border border-border-card';
  const tdBase = 'px-0.5 py-1 text-[11px] leading-tight border border-border-card';

  function renderDataCells(row: PrikzSummaryRow, bold = false) {
    const cls = `${tdBase} text-right text-text-primary ${bold ? 'font-semibold' : ''}`;
    return (
      <>
        <td className={cls}>{row.staffNg}</td>
        <td className={cls}>{row.staffIps1}</td>
        <td className={cls}>{row.staffIps1Driver}</td>
        <td className={cls}>{row.staffTotal}</td>
        <td className={cls}>{row.actualNv}</td>
        <td className={cls}>{row.actualNg}</td>
        <td className={cls}>{row.actualIps1}</td>
        <td className={cls}>{row.actualIps1Driver}</td>
        <td className={cls}>{row.actualTotal}</td>
        <td className={cls}>{row.staffPercentage.toFixed(1)}%</td>
        <td className={cls}>{row.trainedCount}</td>
        <td className={cls}>{row.driverLicenseA}</td>
        <td className={cls}>{row.driverLicenseBC}</td>
        <td className={cls}>{row.vehicleAutoAuthorized}</td>
        <td className={cls}>{row.vehicleMotoAuthorized}</td>
        <td className={cls}>{row.vehicleAutoActual}</td>
        <td className={cls}>{row.vehicleMotoActual}</td>
        <td className={cls}>{row.videoRecorders}</td>
        <td className={cls}>{row.tablets}</td>
        <td className={cls}>{row.serviceParticipation}</td>
        <td className={cls}>{row.taskExecution}</td>
        <td className={cls}>{row.receivedInfoCount}</td>
        <td className={cls}>{row.realizedInfoCount}</td>
      </>
    );
  }

  const totalStaff = sumField(data, 'staffTotal');
  const totalPct = totalStaff > 0 ? (sumField(data, 'actualTotal') / totalStaff) * 100 : 0;

  const grandTotal: PrikzSummaryRow = {
    subdivisionId: 0,
    subdivisionName: '27 ПРИКЗ',
    parentId: null,
    staffNg: sumField(data, 'staffNg'),
    staffIps1: sumField(data, 'staffIps1'),
    staffIps1Driver: sumField(data, 'staffIps1Driver'),
    staffTotal: totalStaff,
    actualNv: sumField(data, 'actualNv'),
    actualNg: sumField(data, 'actualNg'),
    actualIps1: sumField(data, 'actualIps1'),
    actualIps1Driver: sumField(data, 'actualIps1Driver'),
    actualTotal: sumField(data, 'actualTotal'),
    staffPercentage: totalPct,
    trainedCount: sumField(data, 'trainedCount'),
    driverLicenseA: sumField(data, 'driverLicenseA'),
    driverLicenseBC: sumField(data, 'driverLicenseBC'),
    vehicleAutoAuthorized: sumField(data, 'vehicleAutoAuthorized'),
    vehicleMotoAuthorized: sumField(data, 'vehicleMotoAuthorized'),
    vehicleAutoActual: sumField(data, 'vehicleAutoActual'),
    vehicleMotoActual: sumField(data, 'vehicleMotoActual'),
    videoRecorders: sumField(data, 'videoRecorders'),
    tablets: sumField(data, 'tablets'),
    serviceParticipation: sumField(data, 'serviceParticipation'),
    taskExecution: sumField(data, 'taskExecution'),
    receivedInfoCount: sumField(data, 'receivedInfoCount'),
    realizedInfoCount: sumField(data, 'realizedInfoCount'),
  };

  return (
    <main className="max-w-full mx-auto px-4 py-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-text-primary mb-2">
          Звіт за 27 ПРИКЗ
        </h2>
        <p className="text-text-secondary">Зведений звіт по 27 прикордонному загону</p>
      </div>

      {/* Date range filter */}
      <div className="bg-bg-card border border-border-card rounded-xl p-5 mb-6">
        <div className="flex flex-wrap items-center gap-4">
          <span className="text-sm text-text-secondary font-medium">Період:</span>
          <div className="flex gap-1">
            {([
              { key: 'weekly', label: 'Тижневий' },
              { key: 'monthly', label: 'Місячний' },
              { key: 'quarterly', label: 'Квартальний' },
              { key: 'yearly', label: 'Річний' },
            ] as const).map((p) => (
              <button
                key={p.key}
                onClick={() => setPeriodType(p.key)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  periodType === p.key
                    ? 'bg-accent-green text-bg-primary'
                    : 'bg-bg-primary text-text-secondary hover:text-text-primary'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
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
          <div className="ml-auto flex gap-2">
            <button
              onClick={handleExport}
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

      {/* Table */}
      {loading ? (
        <div className="bg-bg-card border border-border-card rounded-xl p-8">
          <LoadingSpinner size="lg" text="Завантаження..." />
        </div>
      ) : fetchError ? (
        <div className="bg-bg-card border border-border-card rounded-xl p-8 text-center">
          <p className="text-accent-red mb-4">{fetchError}</p>
          <button onClick={fetchData} className="px-4 py-2 bg-accent-green text-bg-primary rounded-lg text-sm font-semibold hover:bg-accent-green/90 transition-colors">
            Спробувати знову
          </button>
        </div>
      ) : (
        <div className="bg-bg-card border border-border-card rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-border-card">
            <h3 className="text-lg font-semibold text-text-primary">
              с
            </h3>
          </div>
          {data.length === 0 ? (
            <div className="p-8 text-center text-text-secondary">
              Немає даних за обраний період
            </div>
          ) : (
            <div className="overflow-auto max-h-[75vh]">
              <table className="w-full table-fixed border-collapse text-[11px]">
                <colgroup>
                  <col className="w-[120px]" />
                  {Array.from({ length: 23 }, (_, i) => (
                    <col key={i} style={{ width: `${(100 - 8) / 23}%` }} />
                  ))}
                </colgroup>
                <thead className="sticky top-0 z-10">
                  {/* First header row: group headers */}
                  <tr className="bg-[#2E7D32] text-white">
                    <th rowSpan={2} className={`${thBase} text-left bg-[#2E7D32]`}>Підрозділ</th>
                    <th colSpan={4} className={`${thBase} text-center bg-[#2E7D32]`}>О/с штат</th>
                    <th colSpan={5} className={`${thBase} text-center bg-[#2E7D32]`}>О/с список</th>
                    <th rowSpan={2} className={`${thBase} text-center bg-[#2E7D32]`}>%</th>
                    <th rowSpan={2} className={`${thBase} text-center bg-[#2E7D32]`}>Навч</th>
                    <th colSpan={2} className={`${thBase} text-center bg-[#2E7D32]`}>Вод.посв</th>
                    <th colSpan={2} className={`${thBase} text-center bg-[#2E7D32]`}>Техн.штат</th>
                    <th colSpan={2} className={`${thBase} text-center bg-[#2E7D32]`}>Техн.спис</th>
                    <th colSpan={2} className={`${thBase} text-center bg-[#2E7D32]`}>Тех.засоби</th>
                    <th colSpan={2} className={`${thBase} text-center bg-[#2E7D32]`}>Вик.завдань</th>
                    <th colSpan={2} className={`${thBase} text-center bg-[#2E7D32]`}>Інформація</th>
                  </tr>
                  {/* Second header row: sub-columns */}
                  <tr className="bg-[#388E3C] text-white">
                    <th className={`${thBase} text-center bg-[#388E3C]`}>НГ</th>
                    <th className={`${thBase} text-center bg-[#388E3C]`}>І1к</th>
                    <th className={`${thBase} text-center bg-[#388E3C]`}>І1в</th>
                    <th className={`${thBase} text-center bg-[#388E3C]`}>вс</th>
                    <th className={`${thBase} text-center bg-[#388E3C]`}>НВ</th>
                    <th className={`${thBase} text-center bg-[#388E3C]`}>НГ</th>
                    <th className={`${thBase} text-center bg-[#388E3C]`}>І1к</th>
                    <th className={`${thBase} text-center bg-[#388E3C]`}>І1в</th>
                    <th className={`${thBase} text-center bg-[#388E3C]`}>вс</th>
                    <th className={`${thBase} text-center bg-[#388E3C]`}>А</th>
                    <th className={`${thBase} text-center bg-[#388E3C]`}>В,С</th>
                    <th className={`${thBase} text-center bg-[#388E3C]`}>Ав</th>
                    <th className={`${thBase} text-center bg-[#388E3C]`}>Мт</th>
                    <th className={`${thBase} text-center bg-[#388E3C]`}>Ав</th>
                    <th className={`${thBase} text-center bg-[#388E3C]`}>Мт</th>
                    <th className={`${thBase} text-center bg-[#388E3C]`}>Від</th>
                    <th className={`${thBase} text-center bg-[#388E3C]`}>Пл</th>
                    <th className={`${thBase} text-center bg-[#388E3C]`}>сл</th>
                    <th className={`${thBase} text-center bg-[#388E3C]`}>зав</th>
                    <th className={`${thBase} text-center bg-[#388E3C]`}>отр</th>
                    <th className={`${thBase} text-center bg-[#388E3C]`}>реал</th>
                  </tr>
                </thead>
                <tbody>
                  {groups.map((group) => {
                    const allGroupRows = group.parent ? [group.parent, ...group.children] : group.children;
                    // VPS subtotal if parent has children
                    const hasChildren = group.children.length > 0;
                    const subtotalStaff = allGroupRows.reduce((s, r) => s + r.staffTotal, 0);
                    const subtotalActual = allGroupRows.reduce((s, r) => s + r.actualTotal, 0);
                    const subtotalPct = subtotalStaff > 0 ? (subtotalActual / subtotalStaff) * 100 : 0;
                    const subtotal: PrikzSummaryRow = hasChildren ? {
                      subdivisionId: 0,
                      subdivisionName: `Всього ${group.parent?.subdivisionName || ''}`,
                      parentId: null,
                      staffNg: allGroupRows.reduce((s, r) => s + r.staffNg, 0),
                      staffIps1: allGroupRows.reduce((s, r) => s + r.staffIps1, 0),
                      staffIps1Driver: allGroupRows.reduce((s, r) => s + r.staffIps1Driver, 0),
                      staffTotal: subtotalStaff,
                      actualNv: allGroupRows.reduce((s, r) => s + r.actualNv, 0),
                      actualNg: allGroupRows.reduce((s, r) => s + r.actualNg, 0),
                      actualIps1: allGroupRows.reduce((s, r) => s + r.actualIps1, 0),
                      actualIps1Driver: allGroupRows.reduce((s, r) => s + r.actualIps1Driver, 0),
                      actualTotal: subtotalActual,
                      staffPercentage: subtotalPct,
                      trainedCount: allGroupRows.reduce((s, r) => s + r.trainedCount, 0),
                      driverLicenseA: allGroupRows.reduce((s, r) => s + r.driverLicenseA, 0),
                      driverLicenseBC: allGroupRows.reduce((s, r) => s + r.driverLicenseBC, 0),
                      vehicleAutoAuthorized: allGroupRows.reduce((s, r) => s + r.vehicleAutoAuthorized, 0),
                      vehicleMotoAuthorized: allGroupRows.reduce((s, r) => s + r.vehicleMotoAuthorized, 0),
                      vehicleAutoActual: allGroupRows.reduce((s, r) => s + r.vehicleAutoActual, 0),
                      vehicleMotoActual: allGroupRows.reduce((s, r) => s + r.vehicleMotoActual, 0),
                      videoRecorders: allGroupRows.reduce((s, r) => s + r.videoRecorders, 0),
                      tablets: allGroupRows.reduce((s, r) => s + r.tablets, 0),
                      serviceParticipation: allGroupRows.reduce((s, r) => s + r.serviceParticipation, 0),
                      taskExecution: allGroupRows.reduce((s, r) => s + r.taskExecution, 0),
                      receivedInfoCount: allGroupRows.reduce((s, r) => s + r.receivedInfoCount, 0),
                      realizedInfoCount: allGroupRows.reduce((s, r) => s + r.realizedInfoCount, 0),
                    } : allGroupRows[0]; // won't be used if !hasChildren

                    return (
                      <Fragment key={group.parent?.subdivisionId ?? 'orphans'}>
                        {/* Parent row (VPS) */}
                        {group.parent && (
                          <tr className="bg-[#E8F5E9]/60">
                            <td className={`${tdBase} text-text-primary font-bold truncate`} title={group.parent.subdivisionName}>{group.parent.subdivisionName}</td>
                            {renderDataCells(group.parent, true)}
                          </tr>
                        )}
                        {/* Child rows (VIPS) */}
                        {group.children.map((child) => (
                          <tr key={child.subdivisionId} className="hover:bg-bg-primary/50">
                            <td className={`${tdBase} text-text-primary pl-2 truncate`} title={child.subdivisionName}>{child.subdivisionName}</td>
                            {renderDataCells(child)}
                          </tr>
                        ))}
                        {/* Subtotal row for group */}
                        {hasChildren && (
                          <tr className="bg-[#C8E6C9]/40 border-b-2 border-border-card">
                            <td className={`${tdBase} text-text-primary font-semibold italic truncate`} title={subtotal.subdivisionName}>{subtotal.subdivisionName}</td>
                            {renderDataCells(subtotal, true)}
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                  {/* Grand total */}
                  <tr className="bg-bg-primary/50 border-t-2 border-border-card font-bold">
                    <td className={`${tdBase} text-text-primary font-bold truncate`}>{grandTotal.subdivisionName}</td>
                    {renderDataCells(grandTotal, true)}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </main>
  );
}
