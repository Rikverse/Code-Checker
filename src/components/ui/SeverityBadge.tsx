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
  {
    label: string;
    classes: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  critical: {
    label: "Critical",
    classes: "text-[#F06464] bg-[#F06464]/10 border-[#F06464]/30",
    icon: AlertOctagon,
  },
  high: {
    label: "High",
    classes: "text-[#FB923C] bg-[#FB923C]/10 border-[#FB923C]/30",
    icon: ShieldAlert,
  },
  warning: {
    label: "Warning",
    classes: "text-[#F5A742] bg-[#F5A742]/10 border-[#F5A742]/30",
    icon: AlertTriangle,
  },
  info: {
    label: "Suggestion",
    classes: "text-[#35C8F4] bg-[#35C8F4]/10 border-[#35C8F4]/30",
    icon: Info,
  },
  clean: {
    label: "Passed",
    classes: "text-[#35D399] bg-[#35D399]/10 border-[#35D399]/30",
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
      className={`inline-flex items-center gap-1.5 rounded-lg border font-mono uppercase tracking-[0.05em] font-medium whitespace-nowrap shrink-0 ${
        compact ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-[11px]"
      } ${item.classes}`}
    >
      <Icon className={compact ? "w-3 h-3" : "w-3.5 h-3.5"} />
      <span>{item.label}</span>
    </span>
  );
};
