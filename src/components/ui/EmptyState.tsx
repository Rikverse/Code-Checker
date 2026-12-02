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
    <div className="panel-surface rounded-xl p-8 flex flex-col items-center justify-center min-h-[280px] text-center">
      <div className="w-11 h-11 rounded-lg bg-[#172235] border border-[#243249] flex items-center justify-center text-[#35C8F4] mb-4">
        <Icon className="w-5 h-5" />
      </div>
      <h3 className="font-display text-base font-semibold text-[#F1F5FA] mb-1.5">
        {title}
      </h3>
      <p className="text-xs sm:text-sm text-[#94A3B8] max-w-md leading-relaxed">
        {description}
      </p>

      {(actionLabel || secondaryLabel) && (
        <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#35C8F4] hover:bg-[#5AD3F7] text-[#090E18] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {actionLabel}
            </button>
          )}
          {secondaryLabel && onSecondaryAction && (
            <button
              type="button"
              onClick={onSecondaryAction}
              className="px-4 py-2 rounded-lg text-xs font-medium bg-[#172235] hover:bg-[#1F2D45] text-[#F1F5FA] border border-[#243249] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {secondaryLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
};
