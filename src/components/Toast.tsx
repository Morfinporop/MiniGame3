import { useState, useEffect, useCallback } from 'react';
import { IconCheck, IconX, IconWifi } from './Icons';

interface ToastItem {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

let addToastFn: ((msg: string, type: ToastItem['type']) => void) | null = null;

export const toast = {
  success: (msg: string) => addToastFn?.(msg, 'success'),
  error:   (msg: string) => addToastFn?.(msg, 'error'),
  info:    (msg: string) => addToastFn?.(msg, 'info'),
};

let counter = 0;

export function Toaster() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = useCallback((message: string, type: ToastItem['type']) => {
    const id = ++counter;
    setToasts(prev => [...prev.slice(-4), { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3800);
  }, []);

  useEffect(() => {
    addToastFn = addToast;
    return () => { addToastFn = null; };
  }, [addToast]);

  return (
    <div className="fixed top-14 right-4 z-[100] flex flex-col gap-2.5 w-72 pointer-events-none">
      {toasts.map(t => {
        const iconEl = t.type === 'success'
          ? <IconCheck size={15} />
          : t.type === 'error'
          ? <IconX size={15} />
          : <IconWifi size={15} />;

        const styles = t.type === 'success'
          ? { bg: 'rgba(5,60,30,0.9)', border: 'rgba(16,185,129,0.4)', bar: '#10b981', color: '#6ee7b7' }
          : t.type === 'error'
          ? { bg: 'rgba(80,0,20,0.9)', border: 'rgba(194,24,91,0.5)', bar: '#c2185b', color: '#f48fb1' }
          : { bg: 'rgba(40,0,40,0.9)', border: 'rgba(123,31,162,0.5)', bar: '#7b1fa2', color: '#ce93d8' };

        return (
          <div
            key={t.id}
            className="relative flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium text-white shadow-2xl animate-slide-in overflow-hidden pointer-events-auto"
            style={{
              background: styles.bg,
              border: `1px solid ${styles.border}`,
              backdropFilter: 'blur(24px)',
            }}
          >
            {/* Bottom progress bar */}
            <div className="absolute bottom-0 left-0 h-[2px] w-full opacity-60"
              style={{
                backgroundColor: styles.bar,
                animation: 'progress-shrink 3.8s linear forwards',
                boxShadow: `0 0 6px ${styles.bar}`,
              }}
            />
            {/* Left accent line */}
            <div className="absolute left-0 top-0 bottom-0 w-[3px] rounded-l-2xl"
              style={{ backgroundColor: styles.bar }} />

            <div className="flex-shrink-0 pl-1" style={{ color: styles.color }}>
              {iconEl}
            </div>
            <span className="leading-snug">{t.message}</span>
          </div>
        );
      })}
    </div>
  );
}
