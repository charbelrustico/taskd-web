import styles from "./StarRating.module.css";

type StarRatingProps = {
  value: number;
  max?: number;
  size?: number;
};

export function StarRating({ value, max = 5, size = 12 }: StarRatingProps) {
  const rounded = Math.round(value);

  return (
    <span className={styles.stars} role="img" aria-label={`Note : ${value} sur ${max}`}>
      {Array.from({ length: max }, (_, index) => (
        <svg key={index} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <polygon
            points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
            fill={index < rounded ? "#fbc02d" : "none"}
            stroke={index < rounded ? "#fbc02d" : "#c9c9c9"}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </span>
  );
}
