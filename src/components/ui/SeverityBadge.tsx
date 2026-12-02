import React from "react";
import {
  AlertOctagon,
  AlertTriangle,
  Info,
  ShieldAlert,
  CheckCircle2,
} from "lucide-react";
import { SeverityLevel } from "../../types";

interface SeverityBadgeProps {
  severity: SeverityLevel | "clean";
  compact?: boolean;
}

const CONFIG: Record<
  SeverityLevel | "clean",
  { label: string; classes: string; icon: React.ComponentType<{ className?: string }> }
> = {
  critical: {
    label: "Critical",
    classes: "text-red-400 bg-red-500/10 border-red-500/25",
    icon: AlertOctagon,
  },
  high: {
    label: "High",
    classes: "text-orange-400 bg-orange-500/10 border-orange-500/25",
    icon: ShieldAlert,
  },
  warning: {
    label: "Warning",
    classes: "text-amber-400 bg-amber-500/10 border-amber-500/25",
    icon: AlertTriangle,
  },
  info: {
    label: "Info",
    classes: "text-sky-400 bg-sky-500/10 border-sky-500/25",
    icon: Info,
  },
  clean: {
    label: "Passed",
    classes: "text-emerald-400 bg-emerald-500/10 border-emerald-500/25",
    icon: CheckCircle2,
  },
};

export const SeverityBadge: React.FC<SeverityBadgeProps> = ({
  severity,
  compact = false,
}) => {
  const item = CONFIG[severity];
  const Icon = item.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border font-medium whitespace-nowrap shrink-0 ${
        compact ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs"
      } ${item.classes}`}
    >
      <Icon className={compact ? "w-3 h-3" : "w-3.5 h-3.5"} />
      <span>{item.label}</span>
    </span>
  );
};
