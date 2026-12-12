import { useEffect } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';
import type { AppLayoutContext } from '../components/layout/AppLayout';

export default function SubdivisionsIndexPage() {
  const { subdivisions } = useOutletContext<AppLayoutContext>();
  const navigate = useNavigate();

  useEffect(() => {
    if (subdivisions.length > 0) {
      navigate(`/subdivisions/${subdivisions[0].id}`, { replace: true });
    }
  }, [subdivisions, navigate]);

  return (
    <div className="py-20">
      <LoadingSpinner size="lg" text="Завантаження..." />
    </div>
  );
}
