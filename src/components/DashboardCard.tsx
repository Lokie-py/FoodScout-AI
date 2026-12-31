import type { ReactNode } from "react";

interface DashboardCardProps {
  label: string;
  value: string | number;
  helper?: string;
  icon?: ReactNode;
}

export function DashboardCard({ label, value, helper, icon }: DashboardCardProps) {
  return (
    <div className="rounded-lg border border-sage/25 bg-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold tracking-wider text-sage uppercase">
          {label}
        </p>
        {icon && (
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-pale-sage text-forest">
            {icon}
          </span>
        )}
      </div>

      <p className="mt-3 text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">
        {value}
      </p>

      {helper && (
        <p className="mt-1.5 text-xs text-charcoal/65">{helper}</p>
      )}
    </div>
  );
}
