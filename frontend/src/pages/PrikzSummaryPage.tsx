import { useState, useEffect, useCallback } from 'react';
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

interface PrikzSummaryRow {
  subdivisionId: number;
  subdivisionName: string;
  staffAuthorized: number;
  staffActual: number;
  staffPercentage: number;
  driverLicenseA: number;
  driverLicenseBC: number;
  vehicleInfo: string;
  receivedInfoCount: number;
  verifiedInfoCount: number;
  realizedInfoCount: number;
  totalDetentions: number;
}

function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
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

  const totalAuth = data.reduce((s, r) => s + r.staffAuthorized, 0);
  const totalActual = data.reduce((s, r) => s + r.staffActual, 0);
  const totalPct = totalAuth > 0 ? (totalActual / totalAuth * 100) : 0;

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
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
              Зведена таблиця
            </h3>
          </div>
          {data.length === 0 ? (
            <div className="p-8 text-center text-text-secondary">
              Немає даних за обраний період
            </div>
          ) : (
            <div className="overflow-auto max-h-[70vh]">
              <table className="w-full text-sm whitespace-nowrap">
                <thead className="sticky top-0 z-10 bg-bg-card">
                  <tr className="border-b border-border-card text-text-secondary">
                    <th className="text-left px-4 py-3 font-medium">Підрозділ</th>
                    <th className="text-right px-4 py-3 font-medium">О/с штат</th>
                    <th className="text-right px-4 py-3 font-medium">О/с список</th>
                    <th className="text-right px-4 py-3 font-medium">Укомпл. %</th>
                    <th className="text-right px-4 py-3 font-medium">Кат. А</th>
                    <th className="text-right px-4 py-3 font-medium">Кат. В,С</th>
                    <th className="text-center px-4 py-3 font-medium">Авто. техніка</th>
                    <th className="text-right px-4 py-3 font-medium">Отримано інф.</th>
                    <th className="text-right px-4 py-3 font-medium">Перевірено</th>
                    <th className="text-right px-4 py-3 font-medium">Реалізовано</th>
                    <th className="text-right px-4 py-3 font-medium">Затримання</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((row) => (
                    <tr key={row.subdivisionId} className="border-b border-border-card last:border-0 hover:bg-bg-primary/50">
                      <td className="px-4 py-3 text-text-primary font-medium">{row.subdivisionName}</td>
                      <td className="px-4 py-3 text-text-primary text-right">{row.staffAuthorized}</td>
                      <td className="px-4 py-3 text-text-primary text-right">{row.staffActual}</td>
                      <td className="px-4 py-3 text-text-primary text-right">{row.staffPercentage.toFixed(1)}%</td>
                      <td className="px-4 py-3 text-text-primary text-right">{row.driverLicenseA}</td>
                      <td className="px-4 py-3 text-text-primary text-right">{row.driverLicenseBC}</td>
                      <td className="px-4 py-3 text-text-primary text-center">{row.vehicleInfo}</td>
                      <td className="px-4 py-3 text-text-primary text-right">{row.receivedInfoCount}</td>
                      <td className="px-4 py-3 text-text-primary text-right">{row.verifiedInfoCount}</td>
                      <td className="px-4 py-3 text-text-primary text-right">{row.realizedInfoCount}</td>
                      <td className="px-4 py-3 text-text-primary text-right">{row.totalDetentions}</td>
                    </tr>
                  ))}
                  {/* Totals row */}
                  <tr className="border-t-2 border-border-card bg-bg-primary/30 font-semibold">
                    <td className="px-4 py-3 text-text-primary">Всього</td>
                    <td className="px-4 py-3 text-text-primary text-right">{totalAuth}</td>
                    <td className="px-4 py-3 text-text-primary text-right">{totalActual}</td>
                    <td className="px-4 py-3 text-text-primary text-right">{totalPct.toFixed(1)}%</td>
                    <td className="px-4 py-3 text-text-primary text-right">{data.reduce((s, r) => s + r.driverLicenseA, 0)}</td>
                    <td className="px-4 py-3 text-text-primary text-right">{data.reduce((s, r) => s + r.driverLicenseBC, 0)}</td>
                    <td className="px-4 py-3 text-text-primary text-center"></td>
                    <td className="px-4 py-3 text-text-primary text-right">{data.reduce((s, r) => s + r.receivedInfoCount, 0)}</td>
                    <td className="px-4 py-3 text-text-primary text-right">{data.reduce((s, r) => s + r.verifiedInfoCount, 0)}</td>
                    <td className="px-4 py-3 text-text-primary text-right">{data.reduce((s, r) => s + r.realizedInfoCount, 0)}</td>
                    <td className="px-4 py-3 text-text-primary text-right">{data.reduce((s, r) => s + r.totalDetentions, 0)}</td>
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
