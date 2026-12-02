import type { ReactNode } from 'react';

interface PageWrapperProps {
  children: ReactNode;
  backgroundImage?: string;
}

export default function PageWrapper({ children, backgroundImage }: PageWrapperProps) {
  return (
    <div className="relative min-h-screen bg-bg-primary">
      {backgroundImage && (
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${backgroundImage})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/80" />
        </div>
      )}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
