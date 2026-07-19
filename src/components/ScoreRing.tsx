interface ScoreRingProps {
  score: number;
  size?: 'small' | 'large';
}

export function ScoreRing({ score, size = 'small' }: ScoreRingProps) {
  const radius = size === 'large' ? 54 : 35;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (score / 100) * circumference;

  return (
    <div className={`score-ring score-ring--${size}`} aria-label={`${score} out of 100`}>
      <svg viewBox="0 0 128 128" aria-hidden="true">
        <circle className="score-ring__track" cx="64" cy="64" r={radius} />
        <circle
          className="score-ring__value"
          cx="64"
          cy="64"
          r={radius}
          style={{ strokeDasharray: circumference, strokeDashoffset: dashOffset }}
        />
      </svg>
      <span>{score}</span>
    </div>
  );
}
