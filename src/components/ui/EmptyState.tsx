import React from "react";
import { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondaryAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondaryAction,
}) => {
  return (
    <div className="panel-surface rounded-2xl p-8 flex flex-col items-center justify-center min-h-[280px] text-center flex-1">
      <div className="relative mb-5 animate-float">
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#35C8F4]/35 to-[#9875F5]/35 blur-xl"
        />
        <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-[#35C8F4]/20 to-[#9875F5]/20 border border-[#35C8F4]/40 flex items-center justify-center text-[#35C8F4] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]">
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <h3 className="font-display text-base sm:text-lg font-semibold text-[var(--text-primary)] mb-1.5">
        {title}
      </h3>
      <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-md leading-relaxed">
        {description}
      </p>

      {(actionLabel || secondaryLabel) && (
        <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="btn-brand px-4 py-2 rounded-xl text-xs cursor-pointer whitespace-nowrap shrink-0"
            >
              {actionLabel}
            </button>
          )}
          {secondaryLabel && onSecondaryAction && (
            <button
              type="button"
              onClick={onSecondaryAction}
              className="btn-ghost px-4 py-2 rounded-xl text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
            >
              {secondaryLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
};
