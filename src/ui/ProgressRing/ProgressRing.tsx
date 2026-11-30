import styles from "./ProgressRing.module.css";

type ProgressRingProps = {
  value: number;
  size?: number;
  thickness?: number;
  tone?: "auto" | "brand";
  children?: React.ReactNode;
  label?: string;
};

function getColor(value: number, tone: "auto" | "brand"): string {
  if (tone === "brand") return "#008fe3";
  if (value >= 60) return "#2e9e44";
  if (value >= 30) return "#fbc02d";
  return "#e5493a";
}

export function ProgressRing({ value, size = 40, thickness = 4, tone = "auto", children, label }: ProgressRingProps) {
  const clamped = Math.min(100, Math.max(0, value));
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped / 100);
  const color = getColor(clamped, tone);

  return (
    <span className={styles.ring} style={{ width: size, height: size }} role="img" aria-label={label ?? `${clamped} %`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#eeeeee" strokeWidth={thickness} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={thickness}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <span className={styles.content}>{children}</span>
    </span>
  );
}
