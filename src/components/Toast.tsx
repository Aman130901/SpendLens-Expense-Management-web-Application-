import React from 'react';
import { Check } from 'lucide-react';

export interface ToastMessage {
  id: string;
  msg: string;
}

interface ToastProps {
  toasts: ToastMessage[];
}

export const ToastContainer: React.FC<ToastProps> = ({ toasts }) => {
  return (
    <div className="toast-wrap" id="toastWrap">
      {toasts.map(t => (
        <div key={t.id} className="toast">
          <Check className="w-4 h-4 text-amber-400" />
          <span>{t.msg}</span>
        </div>
      ))}
    </div>
  );
};
