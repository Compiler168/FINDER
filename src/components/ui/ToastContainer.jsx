import React from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';

export function ToastContainer() {
  const { toasts, dismissToast } = usePortal();
  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((toast) => {
        const iconMap = {
          success: <CheckCircle2 className="h-4 w-4 text-[#5EEAD4] shrink-0" />,
          warning: <AlertTriangle className="h-4 w-4 text-[#FCD34D] shrink-0" />,
          info: <Info className="h-4 w-4 text-[#7DD3FC] shrink-0" />,
        };
        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center justify-between gap-3 rounded-xl bg-[#0F1E36] border border-[#2A4570] px-4 py-3 text-sm text-[#F8FAFC] shadow-[0_12px_30px_-6px_rgba(15,30,54,0.45)] animate-fade-in"
          >
            <div className="flex items-center gap-2.5">
              {iconMap[toast.type] || iconMap.success}
              <span className="font-medium leading-snug">{toast.message}</span>
            </div>
            <button
              onClick={() => dismissToast(toast.id)}
              className="text-[#CBD5E1] hover:text-[#F8FAFC] p-0.5 rounded-lg"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
