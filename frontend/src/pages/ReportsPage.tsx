import { useState, useEffect, useCallback } from 'react';
import Header from '../components/layout/Header';
import PageWrapper from '../components/layout/PageWrapper';
import { reportsApi } from '../api/activityResults';
import { subdivisionsApi } from '../api/subdivisions';
import type { SubdivisionListItem } from '../api/subdivisions';

type Tab = 'subdivisions' | 'inspectors' | 'articles';

interface SubdivisionReportRow {
  subdivisionId: number;
  subdivisionName: string;
  receivedInfoCount: number;
  verifiedInfoCount: number;
  realizedInfoCount: number;
  totalDetentions: number;
  recordCount: number;
}

interface InspectorReportRow {
  inspectorId: number;
  inspectorFullName: string;
  receivedInfoCount: number;
  verifiedInfoCount: number;
  realizedInfoCount: number;
  totalDetentions: number;
  recordCount: number;
}

interface ArticleReportRow {
  articleCode: string;
  articleDescription: string;
  totalCount: number;
}

function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState<Tab>('subdivisions');
  const [dateFrom, setDateFrom] = useState(() => formatDate(new Date(new Date().getFullYear(), 0, 1)));
  const [dateTo, setDateTo] = useState(() => formatDate(new Date()));
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  // Data
  const [subdivisionData, setSubdivisionData] = useState<SubdivisionReportRow[]>([]);
  const [inspectorData, setInspectorData] = useState<InspectorReportRow[]>([]);
  const [articleData, setArticleData] = useState<ArticleReportRow[]>([]);

  // For inspector tab: subdivision selector
  const [subdivisions, setSubdivisions] = useState<SubdivisionListItem[]>([]);
  const [selectedSubdivisionId, setSelectedSubdivisionId] = useState<number | null>(null);

  // Fetch subdivisions list once
  useEffect(() => {
    subdivisionsApi.getAll().then((data) => {
      setSubdivisions(data);
      if (data.length > 0 && selectedSubdivisionId === null) {
        setSelectedSubdivisionId(data[0].id);
      }
    }).catch((err) => console.error('Failed to fetch subdivisions', err));
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      if (activeTab === 'subdivisions') {
        const data = await reportsApi.bySubdivision(dateFrom, dateTo);
        setSubdivisionData(data);
      } else if (activeTab === 'inspectors') {
        if (selectedSubdivisionId) {
          const data = await reportsApi.byInspector(selectedSubdivisionId, dateFrom, dateTo);
          setInspectorData(data);
        }
      } else if (activeTab === 'articles') {
        const data = await reportsApi.detentionsByArticle(dateFrom, dateTo);
        setArticleData(data);
      }
    } catch (err) {
      console.error('Failed to fetch report data', err);
    } finally {
      setLoading(false);
    }
  }, [activeTab, dateFrom, dateTo, selectedSubdivisionId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleExport = async () => {
    setExporting(true);
    try {
      if (activeTab === 'subdivisions') {
        await reportsApi.exportBySubdivision(dateFrom, dateTo);
      } else if (activeTab === 'inspectors' && selectedSubdivisionId) {
        await reportsApi.exportByInspector(selectedSubdivisionId, dateFrom, dateTo);
      } else if (activeTab === 'articles') {
        await reportsApi.exportDetentionsByArticle(dateFrom, dateTo);
      }
    } catch (err) {
      console.error('Export failed', err);
    } finally {
      setExporting(false);
    }
  };

  const handleExportWord = async () => {
    setExporting(true);
    try {
      if (activeTab === 'subdivisions') {
        await reportsApi.exportWordBySubdivision(dateFrom, dateTo);
      } else if (activeTab === 'inspectors' && selectedSubdivisionId) {
        await reportsApi.exportWordByInspector(selectedSubdivisionId, dateFrom, dateTo);
      } else if (activeTab === 'articles') {
        await reportsApi.exportWordDetentionsByArticle(dateFrom, dateTo);
      }
    } catch (err) {
      console.error('Word export failed', err);
    } finally {
      setExporting(false);
    }
  };

  const handleExportWordStaffing = async () => {
    setExporting(true);
    try {
      await reportsApi.exportWordStaffingSummary();
    } catch (err) {
      console.error('Word export failed', err);
    } finally {
      setExporting(false);
    }
  };

  const handleExportStaffing = async () => {
    setExporting(true);
    try {
      await reportsApi.exportStaffingSummary();
    } catch (err) {
      console.error('Export failed', err);
    } finally {
      setExporting(false);
    }
  };

  const tabs: { key: Tab; label: string }[] = [
    { key: 'subdivisions', label: 'За підрозділами' },
    { key: 'inspectors', label: 'За інспекторами' },
    { key: 'articles', label: 'За статтями' },
  ];

  return (
    <PageWrapper pageName="reports">
      <Header />
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Page header */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-text-primary mb-2">
            <span className="text-6xl font-bold text-text-secondary/10 mr-3">02</span>
            Звіти
          </h2>
          <p className="text-text-secondary">Аналітика та звітність за підрозділами</p>
        </div>

        {/* Date range filter */}
        <div className="bg-bg-card border border-border-card rounded-xl p-5 mb-6">
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-sm text-text-secondary font-medium">Період:</span>
            <div className="flex items-center gap-2">
              <label className="text-sm text-text-secondary">з</label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="px-3 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary text-sm focus:border-accent-green focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-text-secondary">по</label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="px-3 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary text-sm focus:border-accent-green focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Tabs + Export */}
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
            <button
              onClick={handleExportStaffing}
              disabled={exporting}
              className="px-4 py-2.5 bg-bg-card border border-border-card text-text-secondary rounded-lg text-sm font-medium hover:border-accent-green hover:text-accent-green transition-colors disabled:opacity-50"
            >
              Укомплектованість (Excel)
            </button>
            <button
              onClick={handleExportWordStaffing}
              disabled={exporting}
              className="px-4 py-2.5 bg-bg-card border border-border-card text-text-secondary rounded-lg text-sm font-medium hover:border-blue-500 hover:text-blue-500 transition-colors disabled:opacity-50"
            >
              Укомплектованість (Word)
            </button>
          </div>
        </div>

        {/* Tab content */}
        {loading ? (
          <div className="bg-bg-card border border-border-card rounded-xl p-8 text-center text-text-secondary">
            Завантаження...
          </div>
        ) : (
          <>
            {/* By subdivisions */}
            {activeTab === 'subdivisions' && (
              <div className="bg-bg-card border border-border-card rounded-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-border-card">
                  <h3 className="text-lg font-semibold text-text-primary">
                    Звіт за підрозділами
                  </h3>
                </div>
                {subdivisionData.length === 0 ? (
                  <div className="p-8 text-center text-text-secondary">
                    Немає даних за обраний період
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border-card text-text-secondary">
                          <th className="text-left px-5 py-3 font-medium">Підрозділ</th>
                          <th className="text-right px-5 py-3 font-medium">Отримано інф.</th>
                          <th className="text-right px-5 py-3 font-medium">Перевірено</th>
                          <th className="text-right px-5 py-3 font-medium">Реалізовано</th>
                          <th className="text-right px-5 py-3 font-medium">Затримання</th>
                          <th className="text-right px-5 py-3 font-medium">Кількість записів</th>
                        </tr>
                      </thead>
                      <tbody>
                        {subdivisionData.map((row) => (
                          <tr key={row.subdivisionId} className="border-b border-border-card last:border-0 hover:bg-bg-primary/50">
                            <td className="px-5 py-3 text-text-primary font-medium">{row.subdivisionName}</td>
                            <td className="px-5 py-3 text-text-primary text-right">{row.receivedInfoCount}</td>
                            <td className="px-5 py-3 text-text-primary text-right">{row.verifiedInfoCount}</td>
                            <td className="px-5 py-3 text-text-primary text-right">{row.realizedInfoCount}</td>
                            <td className="px-5 py-3 text-text-primary text-right">{row.totalDetentions}</td>
                            <td className="px-5 py-3 text-text-secondary text-right">{row.recordCount}</td>
                          </tr>
                        ))}
                        {/* Totals row */}
                        <tr className="border-t-2 border-border-card bg-bg-primary/30 font-semibold">
                          <td className="px-5 py-3 text-text-primary">Всього</td>
                          <td className="px-5 py-3 text-text-primary text-right">
                            {subdivisionData.reduce((s, r) => s + r.receivedInfoCount, 0)}
                          </td>
                          <td className="px-5 py-3 text-text-primary text-right">
                            {subdivisionData.reduce((s, r) => s + r.verifiedInfoCount, 0)}
                          </td>
                          <td className="px-5 py-3 text-text-primary text-right">
                            {subdivisionData.reduce((s, r) => s + r.realizedInfoCount, 0)}
                          </td>
                          <td className="px-5 py-3 text-text-primary text-right">
                            {subdivisionData.reduce((s, r) => s + r.totalDetentions, 0)}
                          </td>
                          <td className="px-5 py-3 text-text-secondary text-right">
                            {subdivisionData.reduce((s, r) => s + r.recordCount, 0)}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* By inspectors */}
            {activeTab === 'inspectors' && (
              <div>
                {/* Subdivision selector */}
                <div className="mb-4">
                  <label className="block text-sm text-text-secondary mb-1">Оберіть підрозділ</label>
                  <select
                    value={selectedSubdivisionId ?? ''}
                    onChange={(e) => setSelectedSubdivisionId(Number(e.target.value))}
                    className="px-4 py-2 bg-bg-primary border border-border-card rounded-lg text-text-primary text-sm focus:border-accent-green focus:outline-none min-w-[300px]"
                  >
                    {subdivisions.map((sub) => (
                      <option key={sub.id} value={sub.id}>{sub.name}</option>
                    ))}
                  </select>
                </div>

                <div className="bg-bg-card border border-border-card rounded-xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-border-card">
                    <h3 className="text-lg font-semibold text-text-primary">
                      Звіт за інспекторами
                    </h3>
                  </div>
                  {inspectorData.length === 0 ? (
                    <div className="p-8 text-center text-text-secondary">
                      Немає даних за обраний період
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-border-card text-text-secondary">
                            <th className="text-left px-5 py-3 font-medium">Інспектор</th>
                            <th className="text-right px-5 py-3 font-medium">Отримано інф.</th>
                            <th className="text-right px-5 py-3 font-medium">Перевірено</th>
                            <th className="text-right px-5 py-3 font-medium">Реалізовано</th>
                            <th className="text-right px-5 py-3 font-medium">Затримання</th>
                            <th className="text-right px-5 py-3 font-medium">Кількість записів</th>
                          </tr>
                        </thead>
                        <tbody>
                          {inspectorData.map((row) => (
                            <tr key={row.inspectorId} className="border-b border-border-card last:border-0 hover:bg-bg-primary/50">
                              <td className="px-5 py-3 text-text-primary font-medium">{row.inspectorFullName}</td>
                              <td className="px-5 py-3 text-text-primary text-right">{row.receivedInfoCount}</td>
                              <td className="px-5 py-3 text-text-primary text-right">{row.verifiedInfoCount}</td>
                              <td className="px-5 py-3 text-text-primary text-right">{row.realizedInfoCount}</td>
                              <td className="px-5 py-3 text-text-primary text-right">{row.totalDetentions}</td>
                              <td className="px-5 py-3 text-text-secondary text-right">{row.recordCount}</td>
                            </tr>
                          ))}
                          {/* Totals row */}
                          <tr className="border-t-2 border-border-card bg-bg-primary/30 font-semibold">
                            <td className="px-5 py-3 text-text-primary">Всього</td>
                            <td className="px-5 py-3 text-text-primary text-right">
                              {inspectorData.reduce((s, r) => s + r.receivedInfoCount, 0)}
                            </td>
                            <td className="px-5 py-3 text-text-primary text-right">
                              {inspectorData.reduce((s, r) => s + r.verifiedInfoCount, 0)}
                            </td>
                            <td className="px-5 py-3 text-text-primary text-right">
                              {inspectorData.reduce((s, r) => s + r.realizedInfoCount, 0)}
                            </td>
                            <td className="px-5 py-3 text-text-primary text-right">
                              {inspectorData.reduce((s, r) => s + r.totalDetentions, 0)}
                            </td>
                            <td className="px-5 py-3 text-text-secondary text-right">
                              {inspectorData.reduce((s, r) => s + r.recordCount, 0)}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* By articles */}
            {activeTab === 'articles' && (
              <div className="bg-bg-card border border-border-card rounded-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-border-card">
                  <h3 className="text-lg font-semibold text-text-primary">
                    Затримання за статтями
                  </h3>
                </div>
                {articleData.length === 0 ? (
                  <div className="p-8 text-center text-text-secondary">
                    Немає даних за обраний період
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border-card text-text-secondary">
                          <th className="text-left px-5 py-3 font-medium">Код статті</th>
                          <th className="text-left px-5 py-3 font-medium">Опис</th>
                          <th className="text-right px-5 py-3 font-medium">Кількість затримань</th>
                        </tr>
                      </thead>
                      <tbody>
                        {articleData.map((row, idx) => (
                          <tr key={idx} className="border-b border-border-card last:border-0 hover:bg-bg-primary/50">
                            <td className="px-5 py-3 text-accent-green font-mono font-medium">{row.articleCode}</td>
                            <td className="px-5 py-3 text-text-primary">{row.articleDescription}</td>
                            <td className="px-5 py-3 text-text-primary text-right">{row.totalCount}</td>
                          </tr>
                        ))}
                        {/* Totals row */}
                        <tr className="border-t-2 border-border-card bg-bg-primary/30 font-semibold">
                          <td className="px-5 py-3 text-text-primary" colSpan={2}>Всього</td>
                          <td className="px-5 py-3 text-text-primary text-right">
                            {articleData.reduce((s, r) => s + r.totalCount, 0)}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>
    </PageWrapper>
  );
}
