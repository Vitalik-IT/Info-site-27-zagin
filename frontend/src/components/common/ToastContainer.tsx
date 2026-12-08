import { useToastStore } from '../../store/toastStore';
import type { ToastType } from '../../store/toastStore';

const typeStyles: Record<ToastType, string> = {
  success: 'bg-accent-green/10 border-accent-green/30 text-accent-green',
  error: 'bg-accent-red/10 border-accent-red/30 text-accent-red',
  info: 'bg-blue-500/10 border-blue-500/30 text-blue-400',
};

export default function ToastContainer() {
  const toasts = useToastStore((s) => s.toasts);
  const removeToast = useToastStore((s) => s.removeToast);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 max-w-sm">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`px-4 py-3 border rounded-lg text-sm font-medium shadow-lg animate-fade-in-up ${typeStyles[toast.type]}`}
        >
          <div className="flex items-center justify-between gap-3">
            <span>{toast.message}</span>
            <button
              onClick={() => removeToast(toast.id)}
              className="opacity-70 hover:opacity-100 text-lg leading-none"
            >
              &times;
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
