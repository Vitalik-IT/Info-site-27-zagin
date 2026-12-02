interface ProgressBarProps {
  percentage: number;
  label?: string;
}

export default function ProgressBar({ percentage, label }: ProgressBarProps) {
  const clampedPercentage = Math.min(100, Math.max(0, percentage));

  const getColor = (pct: number) => {
    if (pct >= 100) return 'bg-accent-green';
    if (pct >= 50) return 'bg-accent-yellow';
    return 'bg-accent-red';
  };

  return (
    <div className="w-full">
      {label && (
        <div className="flex justify-between mb-1">
          <span className="text-sm text-text-secondary">{label}</span>
          <span className="text-sm font-medium text-text-primary">
            {Math.round(clampedPercentage)}%
          </span>
        </div>
      )}
      <div className="w-full h-2 bg-border-card rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${getColor(clampedPercentage)}`}
          style={{ width: `${clampedPercentage}%` }}
        />
      </div>
    </div>
  );
}
