import { type ReactNode, useState, useEffect } from 'react';
import apiClient from '../../api/client';

interface PageWrapperProps {
  children: ReactNode;
  pageName?: string;
  backgroundImage?: string;
}

export default function PageWrapper({ children, pageName, backgroundImage }: PageWrapperProps) {
  const [dynamicBg, setDynamicBg] = useState<string | null>(null);

  useEffect(() => {
    if (!pageName) return;
    let cancelled = false;
    apiClient
      .get<{ imagePath: string }>(`/pagebackgrounds/active/${pageName}`)
      .then((res) => {
        if (!cancelled) {
          setDynamicBg(`/api/uploads/${res.data.imagePath}`);
        }
      })
      .catch(() => {
        // No active background for this page
      });
    return () => { cancelled = true; };
  }, [pageName]);

  const bgUrl = dynamicBg || backgroundImage;

  return (
    <div className="relative min-h-screen bg-bg-primary">
      {bgUrl && (
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat animate-fade-in"
          style={{ backgroundImage: `url(${bgUrl})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/80" />
        </div>
      )}
      <div className="relative z-10 animate-fade-in">{children}</div>
    </div>
  );
}
