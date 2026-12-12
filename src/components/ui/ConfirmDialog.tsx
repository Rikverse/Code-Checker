import React, { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, X } from "lucide-react";

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onCancel]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={onCancel}
            className="fixed inset-0 bg-[#04070E]/80 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.18 }}
            className="relative z-10 w-full max-w-md panel-surface rounded-2xl p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${
                    destructive
                      ? "bg-[#F06464]/12 border-[#F06464]/35 text-[#F06464]"
                      : "bg-[#35C8F4]/12 border-[#35C8F4]/35 text-[#35C8F4]"
                  }`}
                >
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <h2
                  id="confirm-dialog-title"
                  className="font-display text-base font-semibold text-[#F1F5FA]"
                >
                  {title}
                </h2>
              </div>

              <button
                onClick={onCancel}
                aria-label="Close dialog"
                className="text-[#94A3B8] hover:text-[#F1F5FA] transition-colors cursor-pointer p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-[#A6B7CE] mt-3 leading-relaxed">
              {description}
            </p>

            <div className="flex items-center justify-end gap-2.5 mt-6">
              <button
                onClick={onCancel}
                className="btn-ghost px-4 py-2 rounded-xl text-xs font-medium cursor-pointer"
              >
                {cancelLabel}
              </button>
              <button
                onClick={onConfirm}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  destructive
                    ? "bg-[#F06464] hover:bg-[#DC5151] text-white shadow-[0_8px_20px_-6px_rgba(240,100,100,0.55)]"
                    : "btn-brand"
                }`}
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
