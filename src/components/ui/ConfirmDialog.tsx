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
            className="fixed inset-0 bg-[#05080F]/75"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.18 }}
            className="relative z-10 w-full max-w-md bg-[#111A2A] border border-[#243249] rounded-xl p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${
                    destructive
                      ? "bg-[#F06464]/10 border-[#F06464]/30 text-[#F06464]"
                      : "bg-[#35C8F4]/10 border-[#35C8F4]/30 text-[#35C8F4]"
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
                className="text-[#94A3B8] hover:text-[#F1F5FA] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-[#94A3B8] mt-3 leading-relaxed">
              {description}
            </p>

            <div className="flex items-center justify-end gap-2.5 mt-6">
              <button
                onClick={onCancel}
                className="px-4 py-2 rounded-lg text-xs font-medium bg-[#172235] hover:bg-[#1F2D45] text-[#F1F5FA] border border-[#243249] transition-colors cursor-pointer"
              >
                {cancelLabel}
              </button>
              <button
                onClick={onConfirm}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  destructive
                    ? "bg-[#F06464] hover:bg-[#DC5151] text-white"
                    : "bg-[#35C8F4] hover:bg-[#5AD3F7] text-[#090E18]"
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
