import { useState } from 'react';
import Header from '../components/layout/Header';
import PageWrapper from '../components/layout/PageWrapper';
import SubdivisionCard from '../components/cards/SubdivisionCard';
import type { Subdivision } from '../types';

const mockSubdivisions: Subdivision[] = [
  {
    id: 1,
    name: 'ПМО "Шегині"',
    type: 'А',
    sortOrder: 1,
    isActive: true,
    staffings: [
      { id: 1, subdivisionId: 1, resourceType: 'о/с', authorized: 15, actual: 12, percentage: 80 },
      { id: 2, subdivisionId: 1, resourceType: 'ТЗСП', authorized: 5, actual: 4, percentage: 80 },
    ],
    inspectors: [
      { id: 1, subdivisionId: 1, positionId: 1, militaryRank: 'капітан', lastName: 'Іванов', firstName: 'Іван', patronymic: 'Іванович', isVacant: false },
      { id: 2, subdivisionId: 1, positionId: 2, militaryRank: 'лейтенант', lastName: '', firstName: '', patronymic: '', isVacant: true },
    ],
  },
  {
    id: 2,
    name: 'ПМО "Рава-Руська"',
    type: 'А',
    sortOrder: 2,
    isActive: true,
    staffings: [
      { id: 3, subdivisionId: 2, resourceType: 'о/с', authorized: 12, actual: 12, percentage: 100 },
      { id: 4, subdivisionId: 2, resourceType: 'ТЗСП', authorized: 4, actual: 4, percentage: 100 },
    ],
    inspectors: [],
  },
  {
    id: 3,
    name: 'ПМО "Жовква"',
    type: 'Б',
    sortOrder: 3,
    isActive: true,
    staffings: [
      { id: 5, subdivisionId: 3, resourceType: 'о/с', authorized: 10, actual: 4, percentage: 40 },
    ],
    inspectors: [],
  },
  {
    id: 4,
    name: 'ПМО "Яворів"',
    type: 'Б',
    sortOrder: 4,
    isActive: true,
    staffings: [
      { id: 6, subdivisionId: 4, resourceType: 'о/с', authorized: 8, actual: 6, percentage: 75 },
    ],
    inspectors: [],
  },
];

export default function HomePage() {
  const [_selectedId, setSelectedId] = useState<number | null>(null);

  return (
    <PageWrapper>
      <Header />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-text-primary mb-2">
            <span className="text-6xl font-bold text-text-secondary/10 mr-3">01</span>
            Підрозділи
          </h2>
          <p className="text-text-secondary">
            Структура підрозділів моніторингу обстановки
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {mockSubdivisions.map((sub) => (
            <SubdivisionCard
              key={sub.id}
              subdivision={sub}
              onClick={() => setSelectedId(sub.id)}
            />
          ))}
        </div>
      </main>
    </PageWrapper>
  );
}
