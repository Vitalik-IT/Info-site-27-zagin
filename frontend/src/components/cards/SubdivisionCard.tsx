import type { Subdivision } from '../../types';
import ProgressBar from '../common/ProgressBar';

interface SubdivisionCardProps {
  subdivision: Subdivision;
  onClick?: () => void;
}

export default function SubdivisionCard({ subdivision, onClick }: SubdivisionCardProps) {
  const totalStaff = subdivision.staffings?.reduce((sum, s) => sum + s.authorized, 0) ?? 0;
  const actualStaff = subdivision.staffings?.reduce((sum, s) => sum + s.actual, 0) ?? 0;
  const percentage = totalStaff > 0 ? (actualStaff / totalStaff) * 100 : 0;

  return (
    <div
      onClick={onClick}
      className="bg-bg-card border border-border-card rounded-xl p-5 cursor-pointer hover:border-accent-green/50 transition-all duration-300 hover:shadow-lg hover:shadow-accent-green/5"
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <span className="inline-block px-2 py-0.5 text-xs font-medium rounded bg-accent-green/20 text-accent-green mb-2">
            Тип {subdivision.type}
          </span>
          <h3 className="text-lg font-semibold text-text-primary">{subdivision.name}</h3>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-text-secondary">Група моніторингу обстановки </span>
          <span className="text-text-primary">
            {actualStaff} / {totalStaff}
          </span>
        </div>
        <ProgressBar percentage={percentage} />

        <div className="flex justify-between text-sm pt-2">
          <span className="text-text-secondary">Інспекторів</span>
          <span className="text-text-primary">
            {subdivision.inspectors?.filter((i) => !i.isVacant).length ?? 0}
          </span>
        </div>
      </div>
    </div>
  );
}
