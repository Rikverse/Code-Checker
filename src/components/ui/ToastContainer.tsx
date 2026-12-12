import React from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  CheckCircle2,
  AlertCircle,
  Info,
  AlertTriangle,
  X,
} from "lucide-react";
import { ToastMessage } from "../../types";

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

const ICON_COLORS = {
  success: "text-[#35D399]",
  error: "text-[#F06464]",
  warning: "text-[#F5A742]",
  info: "text-[#35C8F4]",
};

export const ToastContainer: React.FC<ToastContainerProps> = ({
  toasts,
  onDismiss,
}) => {
  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-full max-w-sm pointer-events-none px-4 sm:px-0"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const Icon = ICONS[toast.type];
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              className="pointer-events-auto bg-[#0F1728]/92 backdrop-blur-xl border border-[var(--border-strong)] rounded-2xl p-4 shadow-[0_18px_40px_-14px_rgba(2,6,18,0.92)] flex items-start gap-3"
            >
              <Icon
                className={`w-4 h-4 shrink-0 mt-0.5 ${ICON_COLORS[toast.type]}`}
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-[#F1F5FA]">
                  {toast.title}
                </p>
                {toast.description && (
                  <p className="text-xs text-[#A6B7CE] mt-0.5 leading-relaxed">
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                onClick={() => onDismiss(toast.id)}
                aria-label="Dismiss notification"
                className="text-[#94A3B8] hover:text-[#F1F5FA] transition-colors cursor-pointer shrink-0 p-0.5 rounded-md"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
