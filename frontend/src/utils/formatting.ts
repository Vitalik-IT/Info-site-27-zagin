export function getBarColor(pct: number): string {
  if (pct >= 100) return 'bg-accent-green';
  if (pct >= 50) return 'bg-accent-yellow';
  return 'bg-accent-red';
}

export function getTextColor(pct: number): string {
  if (pct >= 100) return 'text-accent-green';
  if (pct >= 50) return 'text-accent-yellow';
  return 'text-accent-red';
}

export function formatDate(dateStr?: string): string {
  if (!dateStr) return '---';
  try {
    return new Date(dateStr).toLocaleDateString('uk-UA', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export function formatTimestamp(ts: string): string {
  const d = new Date(ts);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function formatFileTypeBadge(fileType: string): string {
  const ft = fileType.toUpperCase();
  switch (ft) {
    case 'PDF':
      return 'bg-accent-green/20 text-accent-green';
    case 'DOCX':
    case 'DOC':
      return 'bg-blue-500/20 text-blue-400';
    case 'XLSX':
    case 'XLS':
      return 'bg-accent-yellow/20 text-accent-yellow';
    default:
      return 'bg-text-secondary/20 text-text-secondary';
  }
}
