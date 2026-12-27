import React from 'react';

export interface ToastItem {
  id: number;
  message: string;
  variant: 'success' | 'error' | 'info';
}

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: number) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="toast-container" aria-live="polite" aria-atomic="true">
      {toasts.map((toast) => (
        <div key={toast.id} className={`glass-toast toast-${toast.variant}`} role="status">
          <i
            className={
              toast.variant === 'success'
                ? 'fas fa-check-circle'
                : toast.variant === 'error'
                  ? 'fas fa-exclamation-circle'
                  : 'fas fa-info-circle'
            }
            aria-hidden="true"
          />
          <span>{toast.message}</span>
          <button
            type="button"
            className="toast-dismiss"
            aria-label="Dismiss notification"
            onClick={() => onDismiss(toast.id)}
          >
            &times;
          </button>
        </div>
      ))}
    </div>
  );
};
