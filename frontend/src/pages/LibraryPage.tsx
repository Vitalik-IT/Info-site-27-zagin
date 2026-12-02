import Header from '../components/layout/Header';
import PageWrapper from '../components/layout/PageWrapper';

export default function LibraryPage() {
  return (
    <PageWrapper>
      <Header />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-text-primary mb-2">
            <span className="text-6xl font-bold text-text-secondary/10 mr-3">04</span>
            Бібліотека
          </h2>
          <p className="text-text-secondary">Керівні документи та нормативна база</p>
        </div>
        <div className="bg-bg-card border border-border-card rounded-xl p-8 text-center text-text-secondary">
          Бібліотека документів буде реалізована на наступному етапі
        </div>
      </main>
    </PageWrapper>
  );
}
