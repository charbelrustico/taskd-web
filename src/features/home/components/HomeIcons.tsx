import type { BenefitKind } from "../content";

export function CheckIcon({ size = 20, color = "#4caf50" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const BENEFIT_STYLES: Record<BenefitKind, { background: string }> = {
  quality: { background: "#ef4f43" },
  speed: { background: "#fbc02d" },
  security: { background: "#4caf50" },
};

export function BenefitIcon({ kind }: { kind: BenefitKind }) {
  return (
    <span
      aria-hidden="true"
      style={{
        ...BENEFIT_STYLES[kind],
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: 28,
        height: 28,
        borderRadius: 6,
        flex: "none",
      }}
    >
      {kind === "quality" && <CheckIcon size={16} color="#ffffff" />}
      {kind === "speed" && (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="#ffffff">
          <path d="M13 2L4 14h7l-1 8 9-12h-7z" />
        </svg>
      )}
      {kind === "security" && (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round">
          <circle cx="8" cy="12" r="4" />
          <path d="M12 12h9M18 12v4" />
        </svg>
      )}
    </span>
  );
}

export function ChevronIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d={direction === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"}
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
