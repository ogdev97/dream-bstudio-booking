import { CLOSE_HOUR, OPEN_HOUR, STUDIO_NAME } from "@/lib/config";
import { hourLabel } from "@/lib/slots";

export function VisitSummary({ children }: { children?: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-brand-600">{STUDIO_NAME}</p>
      <h1 className="text-2xl font-semibold tracking-tight">Studio visit</h1>
      <ul className="space-y-2 text-sm text-muted">
        <li className="flex items-center gap-2">
          <ClockIcon /> 1 hour
        </li>
        <li className="flex items-center gap-2">
          <CalendarIcon /> Open daily {hourLabel(OPEN_HOUR)} to {hourLabel(CLOSE_HOUR)}
        </li>
        <li className="flex items-center gap-2">
          <GlobeIcon /> Malaysia time (GMT+8)
        </li>
      </ul>
      {children}
    </div>
  );
}

const iconProps = {
  className: "size-4 shrink-0 text-brand-500",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  viewBox: "0 0 24 24",
  "aria-hidden": true,
} as const;

function ClockIcon() {
  return (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}
function CalendarIcon() {
  return (
    <svg {...iconProps}>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </svg>
  );
}
function GlobeIcon() {
  return (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </svg>
  );
}
