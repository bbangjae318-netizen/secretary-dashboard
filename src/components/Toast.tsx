import { useEffect } from 'react';
import { CloseIcon } from './icons';

export interface ToastState {
  id: number;
  text: string;
  action?: { label: string; run: () => void };
}

interface Props {
  toast: ToastState | null;
  onClose: () => void;
}

export function Toast({ toast, onClose }: Props) {
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(onClose, toast.action ? 5200 : 3000);
    return () => window.clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[max(18px,env(safe-area-inset-bottom))] z-[60] flex justify-center px-4">
      <div className="anim-toast pointer-events-auto flex max-w-[92vw] items-center gap-2 rounded-full bg-[#4a3826] px-4 py-2.5 text-[12.5px] text-[#fff7e6] shadow-[0_16px_28px_-16px_rgba(50,32,10,0.9)]">
        <span className="line-clamp-2">{toast.text}</span>
        {toast.action && (
          <button
            type="button"
            onClick={() => {
              toast.action?.run();
              onClose();
            }}
            className="shrink-0 rounded-full bg-white/15 px-2.5 py-1 text-[11.5px] font-semibold text-[#ffe1a8] hover:bg-white/25"
          >
            {toast.action.label}
          </button>
        )}
        <button
          type="button"
          aria-label="알림 닫기"
          onClick={onClose}
          className="ml-0.5 shrink-0 rounded-full p-1 text-white/60 hover:text-white"
        >
          <CloseIcon className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}
